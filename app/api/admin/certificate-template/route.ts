import { PDFDocument } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin-auth";
import { isSameOriginRequest } from "@/lib/server/http";
import { serviceUnavailable } from "@/lib/server/api";
import { ensureDatabase, getDatabasePool } from "@/lib/server/database";
import { getCertificateTemplateBytes } from "@/lib/server/certificate-template";

const MAX_TEMPLATE_BYTES = 10 * 1024 * 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

async function authorize(request: Request, requireSameOrigin: boolean) {
  if (requireSameOrigin && !isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }
  try {
    const session = await getAdminSession(getAdminSessionToken(request));
    if (!session) return Response.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    return null;
  } catch (error) {
    return serviceUnavailable("Admin certificate template authorization", error);
  }
}

export async function GET(request: Request) {
  const denied = await authorize(request, false);
  if (denied) return denied;

  try {
    await ensureDatabase();
    const url = new URL(request.url);
    if (url.searchParams.get("preview") === "1") {
      const template = await getCertificateTemplateBytes();
      return new Response(new Uint8Array(template), {
        headers: {
          "Cache-Control": "private, no-store",
          "Content-Type": "image/png",
          "Content-Disposition": 'inline; filename="certificate-template.png"',
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const result = await getDatabasePool().query<{
      original_name: string;
      size: number | string;
      updated_at: Date | string;
    }>(
      `SELECT original_name, octet_length(file_data) AS size, updated_at
       FROM ccs_certificate_templates
       WHERE id = 1`,
    );
    const template = result.rows[0];
    return Response.json(
      {
        custom: Boolean(template),
        name: template?.original_name ?? "template.png",
        size: Number(template?.size ?? 0),
        updatedAt: template ? new Date(template.updated_at).toISOString() : null,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin certificate template read", error);
  }
}

export async function PUT(request: Request) {
  const denied = await authorize(request, true);
  if (denied) return denied;

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_TEMPLATE_BYTES + 32_768) {
    return Response.json({ error: "Ukuran template maksimum 10 MB." }, { status: 413 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size < 1 || file.size > MAX_TEMPLATE_BYTES) {
      return Response.json({ error: "Pilih PNG berukuran maksimum 10 MB." }, { status: 400 });
    }

    const filename = file.name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f]/g, "").trim() ?? "";
    if (!/\.png$/i.test(filename) || filename.length > 180) {
      return Response.json({ error: "Template sertifikat harus berupa file PNG." }, { status: 400 });
    }
    const imageBytes = Buffer.from(await file.arrayBuffer());
    if (imageBytes.length < 24
      || !imageBytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
      || imageBytes.toString("ascii", 12, 16) !== "IHDR") {
      return Response.json({ error: "File tidak berisi gambar PNG yang valid." }, { status: 400 });
    }

    const width = imageBytes.readUInt32BE(16);
    const height = imageBytes.readUInt32BE(20);
    const aspectRatio = width / height;
    if (width < 900 || width > 4000 || height < 600 || height > 3000
      || aspectRatio < 1.2 || aspectRatio > 1.7) {
      return Response.json(
        { error: "Gunakan PNG lanskap dengan ukuran minimal 900×600 dan rasio sekitar 1,4:1." },
        { status: 400 },
      );
    }

    try {
      const document = await PDFDocument.create();
      await document.embedPng(imageBytes);
    } catch {
      return Response.json({ error: "Gambar PNG tidak dapat dibaca." }, { status: 400 });
    }

    await ensureDatabase();
    await getDatabasePool().query(
      `INSERT INTO ccs_certificate_templates (id, original_name, file_data, updated_at)
       VALUES (1, ?, ?, UTC_TIMESTAMP(3))
       ON DUPLICATE KEY UPDATE
         original_name = VALUES(original_name),
         file_data = VALUES(file_data),
         updated_at = UTC_TIMESTAMP(3)`,
      [filename, imageBytes],
    );
    return Response.json(
      {
        custom: true,
        name: filename,
        size: imageBytes.length,
        updatedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin certificate template update", error);
  }
}

export async function DELETE(request: Request) {
  const denied = await authorize(request, true);
  if (denied) return denied;

  try {
    await ensureDatabase();
    await getDatabasePool().query("DELETE FROM ccs_certificate_templates WHERE id = 1");
    const template = await readFile(join(process.cwd(), "public", "certificates", "template.png"));
    return Response.json(
      {
        custom: false,
        name: "template.png",
        size: template.length,
        updatedAt: null,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin certificate template reset", error);
  }
}
