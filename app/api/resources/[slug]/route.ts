import { ensureDatabase, getDatabasePool } from "@/lib/server/database";
import { serviceUnavailable } from "@/lib/server/api";

type RouteContext = { params: Promise<{ slug: string }> };

function validSlug(slug: string) {
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(slug);
}

export async function GET(request: Request, { params }: RouteContext) {
  const { slug } = await params;
  if (!validSlug(slug)) return Response.json({ error: "Materi tidak ditemukan." }, { status: 404 });

  try {
    await ensureDatabase();
    const metadataOnly = new URL(request.url).searchParams.get("metadata") === "1";
    const result = await getDatabasePool().query<{
      original_name: string;
      media_type: string;
      size: number | string;
      updated_at: Date | string;
      file_data: Buffer | undefined;
    }>(
      metadataOnly
        ? `SELECT original_name, media_type, octet_length(file_data) AS size, updated_at
           FROM resource_files WHERE slug = ?`
        : `SELECT original_name, media_type, octet_length(file_data) AS size, updated_at, file_data
           FROM resource_files WHERE slug = ?`,
      [slug],
    );
    const file = result.rows[0];
    if (!file) return Response.json({ error: "Materi tidak ditemukan." }, { status: 404 });

    if (metadataOnly) {
      return Response.json(
        {
          slug,
          name: file.original_name,
          type: file.media_type,
          size: Number(file.size),
          updatedAt: new Date(file.updated_at).getTime(),
          url: `/api/resources/${encodeURIComponent(slug)}`,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const filename = String(file.original_name);
    if (!Buffer.isBuffer(file.file_data)) {
      throw new Error("Stored resource data is missing.");
    }
    const filenameFallback = filename.replace(/[^A-Za-z0-9._-]/g, "_");
    const filenameEncoded = encodeURIComponent(filename).replace(/['()*]/g, (character) => (
      `%${character.charCodeAt(0).toString(16).toUpperCase()}`
    ));
    return new Response(new Uint8Array(file.file_data), {
      headers: {
        "Content-Type": String(file.media_type),
        "Content-Disposition": `attachment; filename="${filenameFallback}"; filename*=UTF-8''${filenameEncoded}`,
        "Content-Length": String(file.size),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return serviceUnavailable("Shared resource read", error);
  }
}
