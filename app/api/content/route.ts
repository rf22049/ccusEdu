import {
  ensureDatabase,
  getDatabasePool,
  parseDatabaseJson,
} from "@/lib/server/database";
import { serviceUnavailable } from "@/lib/server/api";
import { isSameOriginRequest } from "@/lib/server/http";
import {
    getDefaultSiteContent,
    normalizeSiteContent,
} from "@/lib/site-content";

export async function GET(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  if (!process.env.DATABASE_URL)
  {
      return Response.json(
          {
              content: getDefaultSiteContent(),
              updatedAt: null,
          },
          {
              headers: {
                  "Cache-Control": "no-store",
              },
          }
      );
  }

  try {
    await ensureDatabase();
    const result = await getDatabasePool().query(
      "SELECT content, updated_at FROM site_content WHERE id = 1",
    );
    const row = result.rows[0];
    if (!row) throw new Error("Shared site content has not been initialized.");
    const content = normalizeSiteContent(parseDatabaseJson(row.content));
    if (!content) throw new Error("Shared site content has an invalid structure.");
    return Response.json(
      {
        content,
        updatedAt: row.updated_at,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Shared content read", error);
  }
}
