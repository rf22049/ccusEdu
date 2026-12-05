import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getDatabasePool } from "@/lib/server/database";

export async function getCertificateTemplateBytes() {
  const result = await getDatabasePool().query<{ file_data: Buffer }>(
    "SELECT file_data FROM ccs_certificate_templates WHERE id = 1",
  );
  const storedTemplate = result.rows[0]?.file_data;
  if (storedTemplate !== undefined) {
    if (!Buffer.isBuffer(storedTemplate)) {
      throw new Error("Stored certificate template data is invalid.");
    }
    return Buffer.from(storedTemplate);
  }
  return readFile(join(process.cwd(), "public", "certificates", "template.png"));
}
