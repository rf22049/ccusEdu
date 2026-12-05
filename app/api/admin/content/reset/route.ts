import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin/auth";
import { serviceUnavailable } from "@/lib/server/api";
import {
  ensureDatabase,
  getDatabasePool,
  parseDatabaseJson,
} from "@/lib/server/database";
import { isSameOriginRequest } from "@/lib/server/http";
import { getDefaultSiteContent } from "@/lib/site-content";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  try {
    const session = await getAdminSession(getAdminSessionToken(request));
    if (!session) return Response.json({ error: "Sesi admin tidak valid." }, { status: 401 });

    await ensureDatabase();
    const content = getDefaultSiteContent();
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
    return serviceUnavailable("Shared content reset", error);
  }
}
