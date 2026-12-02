import {
  clearAdminSessionCookie,
  deleteAdminSession,
  getAdminSessionToken,
} from "@/lib/server/admin-auth";
import { ensureDatabase } from "@/lib/server/database";
import { serviceUnavailable } from "@/lib/server/api";
import { isSameOriginRequest } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  try {
    const token = getAdminSessionToken(request);
    if (token) {
      await ensureDatabase();
      await deleteAdminSession(token);
    }
    return new Response(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": clearAdminSessionCookie(),
      },
    });
  } catch (error) {
    return serviceUnavailable("Admin logout", error);
  }
}
