import { createCertificatePdf } from "@/lib/server/certificate-pdf";
import { getCertificateTemplateBytes } from "@/lib/server/certificate-template";
import { serviceUnavailable } from "@/lib/server/api";
import { ensureDatabase, getDatabasePool } from "@/lib/server/database";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return Response.json({ error: "Sertifikat tidak ditemukan." }, { status: 404 });
  }

  try {
    await ensureDatabase();
    const result = await getDatabasePool().query<{
      certificate_number: string;
      recipient_name: string;
      score: number;
      issued_at: Date | string;
    }>(
      `SELECT certificate_number, recipient_name, score, issued_at
       FROM ccs_certificates
       WHERE id = ?`,
      [id],
    );
    const certificate = result.rows[0];
    if (!certificate) {
      return Response.json(
        { error: "Sertifikat tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    const pdf = await createCertificatePdf(
      certificate,
      await getCertificateTemplateBytes(),
    );
    const fileName = `Sertifikat-${certificate.certificate_number.replace(/[^A-Za-z0-9_-]/g, "_")}.pdf`;
    const body = new ArrayBuffer(pdf.byteLength);
    new Uint8Array(body).set(pdf);
    return new Response(body, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Type": "application/pdf",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return serviceUnavailable("Certificate PDF export", error);
  }
}
