import type {
    SiteContent,
} from "@/lib/site-content";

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

/* =========================================================
   MANAGED RESOURCE REFERENCES
========================================================= */

const SAFE_RESOURCE_SLUG_PATTERN =
    /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;


/**
 * Mengumpulkan semua uploaded resource yang masih digunakan
 * oleh shared site content.
 *
 * Hanya URL /api/resources/<slug> yang dianggap sebagai
 * file upload milik sistem.
 *
 * Public assets dan external URLs tidak ikut dihapus.
 */

export function getManagedResourceSlugs(
    content: SiteContent
): Set<string>
{
    const slugs = new Set<string>();


    function addSlug(
        value: string | null | undefined
    )
    {
        if (
            value
            && SAFE_RESOURCE_SLUG_PATTERN.test(value)
        )
        {
            slugs.add(value);
        }
    }


    function addResourcePath(
        value: string | null | undefined
    )
    {
        if (!value)
        {
            return;
        }


        const match =
            /^\/api\/resources\/([^/?]+)(?:\?|$)/.exec(value);


        if (!match)
        {
            return;
        }


        try
        {
            addSlug(
                decodeURIComponent(match[1])
            );
        }
        catch
        {
            // Abaikan URL encoding yang tidak valid.
        }
    }


    /* LESSONS */

    content.lessons.forEach((lesson) =>
    {
        addSlug(lesson.coverFileSlug);

        /* RAW SLIDE MEDIA REFERENCES */
        lesson.slides.forEach((slide) =>
        {
            addSlug(slide.imageFileSlug);
            addSlug(slide.videoFileSlug);


            slide.tools?.forEach((tool) =>
            {
                if (
                    tool.type === "image"
                    || tool.type === "video"
                )
                {
                    addSlug(tool.fileSlug);
                }
            });
        });


        /* LEGACY CONTENT BLOCK MEDIA REFERENCES */

        lesson.contentBlocks?.forEach((block) =>
        {
            if (block.type === "image")
            {
                addSlug(block.fileSlug);
            }

            if (block.type === "text")
            {
                addSlug(block.imageFileSlug);
                addSlug(block.videoFileSlug);
            }
        });
    });


    /* NEWS */

    content.news.forEach((article) =>
    {
        addResourcePath(article.image);
    });


    /* GAMES */

    content.games.forEach((game) =>
    {
        addResourcePath(game.image);
    });


    /* DOWNLOADABLE RESOURCE COVERS */

    content.resources.forEach((resource) =>
    {
        addResourcePath(resource.coverImage);
    });


    return slugs;
}
