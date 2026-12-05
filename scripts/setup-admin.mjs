import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const username = process.argv[2] ?? "admin";
if (!/^[A-Za-z0-9._-]{3,48}$/.test(username)) {
  console.error("Username must be 3-48 letters, numbers, dots, underscores, or hyphens.");
  process.exit(1);
}

const envPath = resolve(process.cwd(), ".env.local");
const existing = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
if (/^ADMIN_(USERNAME|PASSWORD_HASH|RECOVERY_KEY_HASH)\s*=/m.test(existing)) {
  console.error("Admin credentials already exist in .env.local; refusing to overwrite them.");
  process.exit(1);
}

const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16);
const digest = scryptSync(password, salt, 64);
const recoveryKey = randomBytes(32).toString("base64url");
const recoverySalt = randomBytes(16);
const recoveryDigest = scryptSync(recoveryKey, recoverySalt, 64);
const credentials = [
  `ADMIN_USERNAME=${username}`,
  `ADMIN_PASSWORD_HASH=scrypt:v1:${salt.toString("base64url")}:${digest.toString("base64url")}`,
  `ADMIN_RECOVERY_KEY_HASH=scrypt:v1:${recoverySalt.toString("base64url")}:${recoveryDigest.toString("base64url")}`,
].join("\n");
const separator = existing.length > 0 && !existing.endsWith("\n") ? "\n" : "";
writeFileSync(envPath, `${existing}${separator}${credentials}\n`, { flag: "w" });

console.log(`Admin username: ${username}`);
console.log(`Admin password (shown once; store it securely): ${password}`);
console.log(`Admin recovery key (shown once; store it separately and securely): ${recoveryKey}`);
