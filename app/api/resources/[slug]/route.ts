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

    if (!Buffer.isBuffer(file.file_data)) {
      throw new Error("Stored resource data is missing.");
    }
    const filename = String(file.original_name);
    const mediaType = String(file.media_type);
    const inlineRequested = new URL(request.url).searchParams.get("inline") === "1";
    const inline =
    new URL(request.url).searchParams.get("inline") === "1"
      && (
          mediaType.startsWith("image/")
          || mediaType === "video/mp4"
          || mediaType === "application/pdf"
      );
    const filenameFallback = filename.replace(/[^A-Za-z0-9._-]/g, "_");
    const filenameEncoded = encodeURIComponent(filename).replace(/['()*]/g, (character) => (
      `%${character.charCodeAt(0).toString(16).toUpperCase()}`
    ));
    const fileData = file.file_data;
    const fileSize = fileData.length;
    const range = inline && mediaType === "video/mp4"
      ? request.headers.get("range")
      : null;
    let responseBody = fileData;
    let status = 200;
    const responseHeaders: Record<string, string> = {
      "Content-Type": mediaType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filenameFallback}"; filename*=UTF-8''${filenameEncoded}`,
      "Content-Length": String(fileSize),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };

    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2]) || !fileSize) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${fileSize}`, "Cache-Control": "no-store" },
        });
      }

      const start = match[1]
        ? Number(match[1])
        : Math.max(0, fileSize - Number(match[2]));
      const end = match[1] && match[2]
        ? Math.min(Number(match[2]), fileSize - 1)
        : fileSize - 1;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)
        || start < 0 || start > end || start >= fileSize) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${fileSize}`, "Cache-Control": "no-store" },
        });
      }

      responseBody = fileData.subarray(start, end + 1);
      status = 206;
      responseHeaders["Content-Length"] = String(responseBody.length);
      responseHeaders["Content-Range"] = `bytes ${start}-${end}/${fileSize}`;
      responseHeaders["Accept-Ranges"] = "bytes";
    } else if (inline && mediaType === "video/mp4") {
      responseHeaders["Accept-Ranges"] = "bytes";
    }

    return new Response(new Uint8Array(responseBody), {
      status,
      headers: responseHeaders,
    });
  } catch (error) {
    return serviceUnavailable("Shared resource read", error);
  }
}
