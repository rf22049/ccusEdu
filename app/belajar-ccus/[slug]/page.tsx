import type { Metadata } from "next";
import { notFound } from "next/navigation";

import LessonPlayer from "@/components/lesson-player";

import {
    learningMaterials,
    type LearningMaterial,
} from "@/lib/materials";


/* =================================================
   STATIC MATERIAL ROUTES
================================================= */
function getMaterialBySlug(
    slug: string
): LearningMaterial | undefined
{
    return learningMaterials.find(
        (material) =>
            material.slug === slug
            && material.status !== "draft"
    );
}


/* =================================================
   GENERATE ALL MATERIAL ROUTES AT BUILD TIME
================================================= */

export function generateStaticParams()
{
    return learningMaterials
        .filter(
            (material) =>
                material.status !== "draft"
        )
        .map((material) => ({
            slug: material.slug,
        }));
}


/* =================================================
   MATERIAL METADATA
================================================= */

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata>
{
    const { slug } = await params;

    const material = getMaterialBySlug(slug);

    if (!material)
    {
        return {
            title: "Materi Belajar CCS — CCS Edu",
            description:
                "Pelajari materi CCS secara interaktif.",
        };
    }

    return {
        title: `${material.title} — CCS Edu`,
        description: material.description,
    };
}


/* =================================================
   MATERIAL PAGE
================================================= */

export default async function LessonPage({
    params,
}: {
    params: Promise<{ slug: string }>;
})
{
    const { slug } = await params;

    const material = getMaterialBySlug(slug);

    if (!material)
    {
        notFound();
    }

    return (
        <LessonPlayer material={material} />
    );
}