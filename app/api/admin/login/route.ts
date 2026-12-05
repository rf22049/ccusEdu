import {
  adminSessionCookie,
  clearAdminLoginAttempts,
  consumeAdminLoginAttempt,
  createAdminSession,
  isAdminConfigured,
  verifyAdminCredentials,
} from "@/lib/server/admin/auth";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import { isSameOriginRequest } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }
  if (!isAdminConfigured()) {
    return Response.json(
      { error: "Admin belum siap. Konfigurasikan DATABASE_URL dan jalankan npm run admin:setup." },
      { status: 503 },
    );
  }

  const parsed = await readJsonBody(request, 2_048);
  if (!parsed.ok) return parsed.response;
  if (!isRecord(parsed.value)
    || typeof parsed.value.username !== "string"
    || typeof parsed.value.password !== "string"
    || parsed.value.username.length > 128
    || parsed.value.password.length < 1
    || parsed.value.password.length > 256) {
    return Response.json({ error: "Nama pengguna atau kata sandi tidak valid." }, { status: 400 });
  }

  try {
    const { username, password } = parsed.value;
    const forwardedAddress = request.headers.get("x-forwarded-for")
      ?? request.headers.get("x-real-ip");
    const canTry = await consumeAdminLoginAttempt(username, forwardedAddress);
    if (!canTry) {
      return Response.json(
        { error: "Terlalu banyak percobaan. Coba lagi setelah 15 menit." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!await verifyAdminCredentials(username, password)) {
      return Response.json(
        { error: "Nama pengguna atau kata sandi salah." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    await clearAdminLoginAttempts(username, forwardedAddress);
    const token = await createAdminSession(process.env.ADMIN_USERNAME!.trim());
    return Response.json(
      { authenticated: true },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": adminSessionCookie(token),
        },
      },
    );
  } catch (error) {
    return serviceUnavailable("Admin login", error);
  }
}
