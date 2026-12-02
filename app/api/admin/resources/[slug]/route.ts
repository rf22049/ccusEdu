import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin-auth";
import { serviceUnavailable } from "@/lib/server/api";
import { ensureDatabase, getDatabasePool } from "@/lib/server/database";
import { isSameOriginRequest } from "@/lib/server/http";

type RouteContext = { params: Promise<{ slug: string }> };

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const allowedTypes: Record<string, string> = {
  ".pdf": "application/pdf",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".mp4": "video/mp4",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function validSlug(slug: string) {
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(slug);
}

async function authorize(request: Request, requireSameOrigin = true) {
  if (requireSameOrigin && !isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }
  try {
    const session = await getAdminSession(getAdminSessionToken(request));
    if (!session) return Response.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    return null;
  } catch (error) {
    return serviceUnavailable("Admin resource authorization", error);
  }
}

export async function GET(request: Request, { params }: RouteContext) {
  const denied = await authorize(request, false);
  if (denied) return denied;
  const { slug } = await params;
  if (!validSlug(slug)) return Response.json({ error: "Berkas tidak ditemukan." }, { status: 404 });

  try {
    await ensureDatabase();
    const result = await getDatabasePool().query<{
      original_name: string;
      media_type: string;
      size: number | string;
      updated_at: Date | string;
    }>(
      `SELECT original_name, media_type, octet_length(file_data) AS size, updated_at
       FROM resource_files WHERE slug = ?`,
      [slug],
    );
    const file = result.rows[0];
    if (!file) return Response.json({ file: null }, { headers: { "Cache-Control": "no-store" } });
    return Response.json(
      {
        file: {
          slug,
          name: file.original_name,
          type: file.media_type,
          size: Number(file.size),
          updatedAt: new Date(file.updated_at).getTime(),
          url: `/api/resources/${encodeURIComponent(slug)}`,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin resource metadata read", error);
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const { slug } = await params;
  if (!validSlug(slug)) return Response.json({ error: "Materi tidak valid." }, { status: 400 });

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_FILE_BYTES + 32_768) {
    return Response.json({ error: "Ukuran berkas maksimum 15 MB." }, { status: 413 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size < 1 || file.size > MAX_FILE_BYTES) {
      return Response.json({ error: "Pilih berkas dengan ukuran maksimum 15 MB." }, { status: 400 });
    }
    const filename = file.name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f]/g, "").trim() ?? "";
    const extension = filename.slice(filename.lastIndexOf(".")).toLowerCase();
    const mediaType = allowedTypes[extension];
    if (!mediaType || filename.length > 180) {
      return Response.json({ error: "Format file harus PDF, PPT, PPTX, MP4, JPG, PNG, atau WEBP." }, { status: 400 });
    }

    await ensureDatabase();
    await getDatabasePool().query(
      `INSERT INTO resource_files (slug, original_name, media_type, file_data, updated_at)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3))
       ON DUPLICATE KEY UPDATE
         original_name = VALUES(original_name),
         media_type = VALUES(media_type),
         file_data = VALUES(file_data),
         updated_at = UTC_TIMESTAMP(3)`,
      [slug, filename, mediaType, Buffer.from(await file.arrayBuffer())],
    );
    return Response.json(
      { name: filename, size: file.size },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Shared resource upload", error);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const denied = await authorize(request);
  if (denied) return denied;
  const { slug } = await params;
  if (!validSlug(slug)) return Response.json({ error: "Materi tidak valid." }, { status: 400 });

  try {
    await ensureDatabase();
    await getDatabasePool().query("DELETE FROM resource_files WHERE slug = ?", [slug]);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serviceUnavailable("Shared resource delete", error);
  }
}
