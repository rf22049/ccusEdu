import {
  consumeAdminLoginAttempt,
  isAdminRecoveryConfigured,
  resetAdminPassword,
  verifyAdminRecoveryKey,
} from "@/lib/server/admin/auth";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import { isSameOriginRequest } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }
  if (!isAdminRecoveryConfigured()) {
    return Response.json(
      { error: "Pemulihan kata sandi belum dikonfigurasi oleh pengelola." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = await readJsonBody(request, 2_048);
  if (!parsed.ok) return parsed.response;
  if (!isRecord(parsed.value)
    || typeof parsed.value.recoveryKey !== "string"
    || parsed.value.recoveryKey.length < 1
    || parsed.value.recoveryKey.length > 128
    || typeof parsed.value.newPassword !== "string"
    || parsed.value.newPassword.length < 12
    || parsed.value.newPassword.length > 256) {
    return Response.json(
      { error: "Kode pemulihan atau kata sandi baru tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const username = process.env.ADMIN_USERNAME!.trim();
    const forwardedAddress = request.headers.get("x-forwarded-for")
      ?? request.headers.get("x-real-ip");
    const canTry = await consumeAdminLoginAttempt(
      `password-reset:${username}`,
      forwardedAddress,
    );
    if (!canTry) {
      return Response.json(
        { error: "Terlalu banyak percobaan. Coba lagi setelah 15 menit." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!await verifyAdminRecoveryKey(parsed.value.recoveryKey)) {
      return Response.json(
        { error: "Kode pemulihan tidak valid." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    await resetAdminPassword(parsed.value.newPassword);
    return Response.json(
      { reset: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("Admin password recovery", error);
  }
}
