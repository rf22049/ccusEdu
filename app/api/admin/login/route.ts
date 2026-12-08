import {
  adminSessionCookie,
  clearAdminLoginAttempts,
  consumeAdminLoginAttempt,
  createAdminSession,
  isAdminConfigured,
  MAX_ADMIN_ACCOUNT_ATTEMPTS,
  verifyAdminCredentials,
} from "@/lib/server/admin/auth";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import { isSameOriginRequest } from "@/lib/server/http";

const MAX_FORM_BYTES = 2_048;

function failureResponse(
  request: Request,
  wantsJson: boolean,
  error: string,
  status: number,
  errorCode: string,
) {
  if (wantsJson) {
    return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
  }
  const location = new URL(`/admin/login?error=${errorCode}`, request.url);
  return new Response(null, {
    status: 303,
    headers: {
      "Cache-Control": "no-store",
      Location: location.toString(),
    },
  });
}

async function readFormCredentials(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_FORM_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new URLSearchParams(new TextDecoder().decode(body));
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const wantsJson = contentType.toLowerCase().startsWith("application/json");
  if (!isSameOriginRequest(request)) {
    return failureResponse(request, wantsJson, "Permintaan tidak diizinkan.", 403, "unavailable");
  }
  if (!isAdminConfigured()) {
    return failureResponse(
      request,
      wantsJson,
      "Admin belum siap. Konfigurasikan DATABASE_URL dan jalankan npm run admin:setup.",
      503,
      "unavailable",
    );
  }

  let credentials: unknown;
  if (wantsJson) {
    const parsed = await readJsonBody(request, MAX_FORM_BYTES);
    if (!parsed.ok) {
      return failureResponse(request, true, "Nama pengguna atau kata sandi tidak valid.", 400, "invalid");
    }
    credentials = parsed.value;
  } else if (contentType.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
    const form = await readFormCredentials(request);
    credentials = form && {
      username: form.get("username"),
      password: form.get("password"),
    };
  }

  if (!isRecord(credentials)
    || typeof credentials.username !== "string"
    || typeof credentials.password !== "string"
    || credentials.username.length > 128
    || credentials.password.length < 1
    || credentials.password.length > 256) {
    return failureResponse(
      request,
      wantsJson,
      "Nama pengguna atau kata sandi tidak valid.",
      400,
      "invalid",
    );
  }

  try {
    const { username, password } = credentials;
    const configuredUsername = process.env.ADMIN_USERNAME!.trim();
    const canTry = await consumeAdminLoginAttempt(
      configuredUsername,
      null,
      MAX_ADMIN_ACCOUNT_ATTEMPTS,
    );
    if (!canTry) {
      return failureResponse(
        request,
        wantsJson,
        "Terlalu banyak percobaan. Coba lagi setelah 15 menit.",
        429,
        "limited",
      );
    }

    if (!await verifyAdminCredentials(username, password)) {
      return failureResponse(
        request,
        wantsJson,
        "Nama pengguna atau kata sandi salah.",
        401,
        "invalid",
      );
    }

    await clearAdminLoginAttempts(configuredUsername, null);
    const token = await createAdminSession(configuredUsername);
    if (!wantsJson) {
      return new Response(null, {
        status: 303,
        headers: {
          "Cache-Control": "no-store",
          Location: new URL("/admin", request.url).toString(),
          "Set-Cookie": adminSessionCookie(token),
        },
      });
    }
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
    if (wantsJson) return serviceUnavailable("Admin login", error);
    console.error("Admin login failed.", error);
    return failureResponse(
      request,
      false,
      "Layanan login belum tersedia. Coba lagi nanti.",
      503,
      "unavailable",
    );
  }
}
