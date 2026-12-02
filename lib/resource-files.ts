export type ResourceFile = {
  slug: string;
  name: string;
  type: string;
  size: number;
  updatedAt: number;
  url: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function responseError(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null
      && "error" in body && typeof body.error === "string") {
      return body.error;
    }
  } catch {
    console.error("Respons kesalahan file tidak dapat dibaca.");
  }
  return fallback;
}

export async function saveResourceFile(slug: string, file: File) {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch(`/api/admin/resources/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body: form,
  });
  if (!response.ok) {
    throw new Error(await responseError(response, "Berkas tidak dapat disimpan."));
  }
}

export async function getResourceFile(slug: string): Promise<ResourceFile | undefined> {
  const response = await fetch(
    `/api/resources/${encodeURIComponent(slug)}?metadata=1`,
    { cache: "no-store" },
  );
  if (response.status === 404) return undefined;
  if (!response.ok) {
    throw new Error(await responseError(response, "Berkas tidak dapat dibaca."));
  }
  const result: unknown = await response.json();
  if (!isRecord(result)
    || typeof result.slug !== "string"
    || typeof result.name !== "string"
    || typeof result.url !== "string" || typeof result.type !== "string"
    || typeof result.size !== "number" || typeof result.updatedAt !== "number"
  ) {
    throw new Error("Informasi berkas tidak valid.");
  }
  return {
    slug: result.slug,
    name: result.name,
    type: result.type,
    size: result.size,
    updatedAt: result.updatedAt,
    url: result.url,
  };
}

export async function deleteResourceFile(slug: string) {
  const response = await fetch(`/api/admin/resources/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(await responseError(response, "Berkas tidak dapat dihapus."));
  }
}
