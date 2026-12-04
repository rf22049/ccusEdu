import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
const existing = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
const recoveryKey = randomBytes(32).toString("base64url");
const salt = randomBytes(16);
const digest = scryptSync(recoveryKey, salt, 64);
const setting = `ADMIN_RECOVERY_KEY_HASH=scrypt:v1:${salt.toString("base64url")}:${digest.toString("base64url")}`;
const updated = /^ADMIN_RECOVERY_KEY_HASH\s*=.*$/m.test(existing)
  ? existing.replace(/^ADMIN_RECOVERY_KEY_HASH\s*=.*$/m, setting)
  : `${existing}${existing.length > 0 && !existing.endsWith("\n") ? "\n" : ""}${setting}\n`;

writeFileSync(envPath, updated, { flag: "w" });
console.log(`Recovery key (shown once; store it separately and securely): ${recoveryKey}`);
console.log("Copy ADMIN_RECOVERY_KEY_HASH from .env.local to the hosting provider, then redeploy.");
