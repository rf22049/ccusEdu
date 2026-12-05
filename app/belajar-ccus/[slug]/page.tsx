import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import LessonPlayer from "@/components/lesson-player";

import {
    ensureDatabase,
    getDatabasePool,
    parseDatabaseJson,
} from "@/lib/server/database";

import {
    normalizeSiteContent,
} from "@/lib/site-content";


async function getMaterialBySlug(slug: string)
{
    await ensureDatabase();

    const result = await getDatabasePool().query<{
        content: unknown;
    }>(
        "SELECT content FROM site_content WHERE id = 1"
    );

    const row = result.rows[0];

    if (!row)
    {
        return undefined;
    }

    const content = normalizeSiteContent(
        parseDatabaseJson(row.content)
    );

    const material = content?.lessons.find(
        (item) => item.slug === slug
    );

    if (!material || material.status === "draft")
    {
        return undefined;
    }

    return material;
}


// ==========================================
// DYNAMIC METADATA
// ==========================================

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata>
{
    const { slug } = await params;

    const material = await getMaterialBySlug(slug);

    return {
        title: material
            ? `${material.title} — CCS Edu`
            : "Materi Belajar CCS — CCS Edu",

        description:
            material?.description ??
            "Pelajari materi CCS secara interaktif.",
    };
}


// ==========================================
// LESSON CONTENT
// ==========================================

async function LessonContent({
    params,
}: {
    params: Promise<{ slug: string }>;
})
{
    const { slug } = await params;

    const material = await getMaterialBySlug(slug);

    if (!material)
    {
        notFound();
    }

    return (
        <LessonPlayer material={material} />
    );
}


// ==========================================
// PAGE
// ==========================================

export default function LessonPage({
    params,
}: {
    params: Promise<{ slug: string }>;
})
{
    return (
        <Suspense
            fallback={
                <main className="learn-page">
                    <div className="container">
                        <p role="status">
                            Loading materi...
                        </p>
                    </div>
                </main>
            }
        >
            <LessonContent params={params} />
        </Suspense>
    );
}
