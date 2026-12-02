import { getAdminSession, getAdminSessionToken } from "@/lib/server/admin-auth";
import { serviceUnavailable } from "@/lib/server/api";
import { ensureDatabase } from "@/lib/server/database";
import { getAdminAnalyticsSummary } from "@/lib/server/admin-analytics";

export async function GET(request: Request) {
  const token = getAdminSessionToken(request);
  try {
    const session = await getAdminSession(token);
    if (!session) return Response.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    await ensureDatabase();
    const summary = await getAdminAnalyticsSummary();
    return Response.json(summary, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serviceUnavailable("Admin analytics read", error);
  }
}
