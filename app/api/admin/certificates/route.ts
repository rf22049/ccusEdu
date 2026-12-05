import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin/auth";
import { serviceUnavailable } from "@/lib/server/api";
import { ensureDatabase, getDatabasePool } from "@/lib/server/database";

type CertificateRow = {
  id: string;
  certificate_number: string;
  recipient_name: string;
  score: number | string;
  issued_at: Date | string;
};

const PAGE_SIZE = 50;

export async function GET(request: Request) {
  try {
    const session = await getAdminSession(getAdminSessionToken(request));
    if (!session) {
      return Response.json(
        { error: "Sesi admin tidak valid." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    const url = new URL(request.url);
    const query = url.searchParams.get("q")?.trim() ?? "";
    const page = Number(url.searchParams.get("page") ?? "1");
    if (query.length > 120 || !Number.isInteger(page) || page < 1 || page > 10_000) {
      return Response.json({ error: "Filter sertifikat tidak valid." }, { status: 400 });
    }

    await ensureDatabase();
    const searchPattern = `%${query.replace(/[!%_\\]/g, "!$&")}%`;
    const where = query
      ? "WHERE certificate_number LIKE ? ESCAPE '!' OR recipient_name LIKE ? ESCAPE '!'"
      : "";
    const searchParameters = query ? [searchPattern, searchPattern] : [];
    const pool = getDatabasePool();
    const [countResult, certificateResult] = await Promise.all([
      pool.query<{ total: number | string }>(
        `SELECT COUNT(*) AS total FROM ccs_certificates ${where}`,
        searchParameters,
      ),
      pool.query<CertificateRow>(
        `SELECT id, certificate_number, recipient_name, score, issued_at
         FROM ccs_certificates
         ${where}
         ORDER BY issued_at DESC, certificate_number DESC
         LIMIT ? OFFSET ?`,
        [...searchParameters, PAGE_SIZE, (page - 1) * PAGE_SIZE],
      ),
    ]);

    const total = Number(countResult.rows[0]?.total ?? 0);
    return Response.json(
      {
        certificates: certificateResult.rows.map((certificate) => ({
          id: certificate.id,
          certificateNumber: certificate.certificate_number,
          recipientName: certificate.recipient_name,
          score: Number(certificate.score),
          issuedAt: new Date(certificate.issued_at).toISOString(),
        })),
        page,
        pageSize: PAGE_SIZE,
        total,
        pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin certificate list", error);
  }
}
