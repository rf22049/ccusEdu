import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin-auth";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import {
  ensureDatabase,
  getDatabasePool,
  parseDatabaseJson,
} from "@/lib/server/database";
import { isSameOriginRequest } from "@/lib/server/http";
import { isSiteContent } from "@/lib/site-content";

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  try {
    const session = await getAdminSession(getAdminSessionToken(request));
    if (!session) return Response.json({ error: "Sesi admin tidak valid." }, { status: 401 });

    const parsed = await readJsonBody(request, 1_000_000);
    if (!parsed.ok) return parsed.response;
    const content = isRecord(parsed.value) ? parsed.value.content : null;
    if (!isSiteContent(content)) {
      return Response.json({ error: "Periksa kembali konten sebelum menyimpan." }, { status: 400 });
    }

    await ensureDatabase();
    await getDatabasePool().query(
      `UPDATE site_content
       SET content = ?, updated_at = UTC_TIMESTAMP(3)
       WHERE id = 1`,
      [JSON.stringify(content)],
    );
    const result = await getDatabasePool().query(
      "SELECT content, updated_at FROM site_content WHERE id = 1",
    );
    const row = result.rows[0];
    if (!row) throw new Error("Shared site content has not been initialized.");
    return Response.json(
      {
        content: parseDatabaseJson(row.content),
        updatedAt: row.updated_at,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Shared content update", error);
  }
}
