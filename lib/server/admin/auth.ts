import "server-only";
import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { ensureDatabase, getDatabasePool } from "@/lib/server/database";

const scrypt = promisify(scryptCallback);
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const LOGIN_WINDOW_MINUTES = 15;
const MAX_LOGIN_ATTEMPTS = 5;
export const MAX_ADMIN_ACCOUNT_ATTEMPTS = 20;
const DUMMY_PASSWORD_HASH = `scrypt:v1:${Buffer.from("ccus-admin-dummy").toString("base64url")}:${scryptSync("not-a-password", "ccus-admin-dummy", 64).toString("base64url")}`;

export const ADMIN_COOKIE_NAME = process.env.NODE_ENV === "production"
  ? "__Host-ccus-admin-session"
  : "ccus-admin-session";

type AdminSession = {
  username: string;
};

type ParsedPasswordHash = {
  salt: Buffer;
  digest: Buffer;
};

function parsePasswordHash(value: string | undefined): ParsedPasswordHash | null {
  const parts = value?.split(":");
  if (parts?.length !== 4 || parts[0] !== "scrypt" || parts[1] !== "v1") {
    return null;
  }
  const salt = Buffer.from(parts[2], "base64url");
  const digest = Buffer.from(parts[3], "base64url");
  if (salt.length < 16 || digest.length !== 64) return null;
  return { salt, digest };
}

export function isAdminConfigured() {
  return Boolean(
    process.env.DATABASE_URL
    && process.env.ADMIN_USERNAME?.trim()
    && parsePasswordHash(process.env.ADMIN_PASSWORD_HASH),
  );
}

export function isAdminRecoveryConfigured() {
  return isAdminConfigured() && Boolean(parsePasswordHash(process.env.ADMIN_RECOVERY_KEY_HASH));
}

async function passwordMatches(password: string, hash: ParsedPasswordHash) {
  const digest = await scrypt(password, hash.salt, 64) as Buffer;
  return timingSafeEqual(digest, hash.digest);
}

function fixedTimeTextMatch(first: string, second: string) {
  const firstHash = createHash("sha256").update(first).digest();
  const secondHash = createHash("sha256").update(second).digest();
  return timingSafeEqual(firstHash, secondHash);
}

export async function verifyAdminCredentials(username: string, password: string) {
  const configuredUsername = process.env.ADMIN_USERNAME?.trim();
  let configuredHash = parsePasswordHash(process.env.ADMIN_PASSWORD_HASH);
  if (configuredUsername) {
    await ensureDatabase();
    const result = await getDatabasePool().query<{ password_hash: string }>(
      "SELECT password_hash FROM admin_credentials WHERE username = ?",
      [configuredUsername],
    );
    if (result.rows[0]) {
      configuredHash = parsePasswordHash(result.rows[0].password_hash);
    }
  }
  const passwordValid = await passwordMatches(
    password,
    configuredHash ?? parsePasswordHash(DUMMY_PASSWORD_HASH)!,
  );
  const usernameValid = fixedTimeTextMatch(
    username.trim().toLocaleLowerCase("en-US"),
    configuredUsername?.toLocaleLowerCase("en-US") ?? "",
  );
  return Boolean(configuredHash && configuredUsername && usernameValid && passwordValid);
}

export async function verifyAdminRecoveryKey(recoveryKey: string) {
  const configuredUsername = process.env.ADMIN_USERNAME?.trim();
  const configuredHash = parsePasswordHash(process.env.ADMIN_RECOVERY_KEY_HASH);
  const keyValid = await passwordMatches(
    recoveryKey,
    configuredHash ?? parsePasswordHash(DUMMY_PASSWORD_HASH)!,
  );
  return Boolean(configuredHash && configuredUsername && keyValid);
}

export async function resetAdminPassword(password: string) {
  const username = process.env.ADMIN_USERNAME?.trim();
  if (!username) throw new Error("ADMIN_USERNAME is required to reset the Admin password.");

  const salt = randomBytes(16);
  const digest = await scrypt(password, salt, 64) as Buffer;
  const passwordHash = `scrypt:v1:${salt.toString("base64url")}:${digest.toString("base64url")}`;
  await ensureDatabase();
  await getDatabasePool().transaction(async (connection) => {
    await connection.execute(
      `INSERT INTO admin_credentials (username, password_hash, updated_at)
       VALUES (?, ?, UTC_TIMESTAMP(3))
       ON DUPLICATE KEY UPDATE
         password_hash = VALUES(password_hash),
         updated_at = UTC_TIMESTAMP(3)`,
      [username, passwordHash],
    );
    await connection.execute("DELETE FROM admin_sessions WHERE username = ?", [username]);
  });
}

function loginAttemptKey(username: string, forwardedAddress: string | null) {
  const address = forwardedAddress?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256")
    .update(`${username.trim().toLocaleLowerCase("en-US")}\u0000${address}`)
    .digest("hex");
}

export async function consumeAdminLoginAttempt(
  username: string,
  forwardedAddress: string | null,
  maxAttempts = MAX_LOGIN_ATTEMPTS,
) {
  await ensureDatabase();
  await getDatabasePool().query(
    "DELETE FROM admin_login_attempts WHERE window_started_at < UTC_TIMESTAMP(3) - INTERVAL 24 HOUR",
  );
  const key = loginAttemptKey(username, forwardedAddress);
  await getDatabasePool().query(
    `INSERT INTO admin_login_attempts (subject_key, window_started_at, attempts)
     VALUES (?, UTC_TIMESTAMP(3), 1)
     ON DUPLICATE KEY UPDATE
       attempts = CASE
         WHEN admin_login_attempts.window_started_at
           <= UTC_TIMESTAMP(3) - INTERVAL ${LOGIN_WINDOW_MINUTES} MINUTE THEN 1
         ELSE admin_login_attempts.attempts + 1
       END,
       window_started_at = CASE
         WHEN admin_login_attempts.window_started_at
           <= UTC_TIMESTAMP(3) - INTERVAL ${LOGIN_WINDOW_MINUTES} MINUTE THEN UTC_TIMESTAMP(3)
         ELSE admin_login_attempts.window_started_at
       END`,
    [key],
  );
  const result = await getDatabasePool().query<{ attempts: number }>(
    "SELECT attempts FROM admin_login_attempts WHERE subject_key = ?",
    [key],
  );
  return Number(result.rows[0]?.attempts ?? maxAttempts + 1) <= maxAttempts;
}

export async function clearAdminLoginAttempts(
  username: string,
  forwardedAddress: string | null,
) {
  await getDatabasePool().query(
    "DELETE FROM admin_login_attempts WHERE subject_key = ?",
    [loginAttemptKey(username, forwardedAddress)],
  );
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAdminSession(username: string) {
  await ensureDatabase();
  await getDatabasePool().query(
    "DELETE FROM admin_sessions WHERE expires_at <= UTC_TIMESTAMP(3)",
  );
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await getDatabasePool().query(
    `INSERT INTO admin_sessions
       (token_hash, username, created_at, expires_at, last_seen_at)
     VALUES (?, ?, UTC_TIMESTAMP(3), ?, UTC_TIMESTAMP(3))`,
    [hashSessionToken(token), username, expiresAt],
  );
  return token;
}

export async function getAdminSession(token: string | undefined): Promise<AdminSession | null> {
  const username = process.env.ADMIN_USERNAME?.trim();
  if (!username || !token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  await ensureDatabase();
  const result = await getDatabasePool().query<AdminSession>(
    `SELECT username FROM admin_sessions
     WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP(3) AND username = ?`,
    [hashSessionToken(token), username],
  );
  const session = result.rows[0];
  if (!session) return null;
  await getDatabasePool().query(
    `UPDATE admin_sessions
     SET last_seen_at = UTC_TIMESTAMP(3)
     WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP(3)`,
    [hashSessionToken(token)],
  );
  return session;
}

export async function deleteAdminSession(token: string | undefined) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return;
  await getDatabasePool().query(
    "DELETE FROM admin_sessions WHERE token_hash = ?",
    [hashSessionToken(token)],
  );
}

export function getAdminSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const prefix = `${ADMIN_COOKIE_NAME}=`;
  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie?.slice(prefix.length);
}

export function adminSessionCookie(token: string) {
  const expires = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toUTCString();
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}; Expires=${expires}${secure}`;
}

export function clearAdminSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`;
}
