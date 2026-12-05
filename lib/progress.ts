
import type { LearningMaterial } from "@/lib/materials";

import {
    recordLessonProgress,
} from "@/lib/analytics";


export function progressKey(slug: string)
{
    return `ccus-progress-${slug}`;
}


export function subscribeProgress(onChange: () => void)
{
    window.addEventListener("ccus-progress-change", onChange);
    window.addEventListener("storage", onChange);

    return () =>
    {
        window.removeEventListener("ccus-progress-change", onChange);
        window.removeEventListener("storage", onChange);
    };
}


export function getProgressSnapshot(
    lessons: LearningMaterial[]
)
{
    return lessons
        .map((material) =>
            window.localStorage.getItem(
                progressKey(material.slug)
            ) ?? "0"
        )
        .join(",");
}


export function getServerProgressSnapshot(
    lessons: LearningMaterial[]
)
{
    return lessons
        .map(() => "0")
        .join(",");
}


export function saveProgress(
    slug: string,
    completed: number,
    total: number
)
{
    if (
        !slug ||
        !Number.isInteger(completed) ||
        !Number.isInteger(total) ||
        completed < 0 ||
        total < 1 ||
        completed > total ||
        total > 100
    )
    {
        throw new Error("Progress materi tidak valid.");
    }

    window.localStorage.setItem(
        progressKey(slug),
        String(completed)
    );

    window.dispatchEvent(
        new Event("ccus-progress-change")
    );

    recordLessonProgress(
        slug,
        completed,
        total
    );
}
