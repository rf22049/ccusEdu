export async function readJsonBody(request: Request, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false as const, response: Response.json({ error: "Request body is required." }, { status: 400 }) };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      return { ok: false as const, response: Response.json({ error: "Request body is too large." }, { status: 413 }) };
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true as const, value: JSON.parse(new TextDecoder().decode(body)) as unknown };
  } catch {
    return { ok: false as const, response: Response.json({ error: "Invalid JSON request body." }, { status: 400 }) };
  }
}

export function serviceUnavailable(label: string, error: unknown) {
  if (typeof error === "object" && error !== null && "digest" in error
    && error.digest === "NEXT_PRERENDER_INTERRUPTED") {
    throw error;
  }
  console.error(`${label} failed.`, error);
  return Response.json(
    { error: "Layanan belum tersedia. Periksa konfigurasi server dan coba lagi." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
