"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useSiteContent } from "@/lib/use-site-content";
import {
    getProgressSnapshot,
    getServerProgressSnapshot,
    subscribeProgress,
} from "@/lib/progress";

const materialIllustrations: Record<string, string> = {
    "pengantar-ccus": "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_01.png",
    "carbon-capture": "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_02.png",
    "carbon-utilization": "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_03.png",
    "carbon-storage": "/images/ccus_edu_asset_library/industrial_nature_education/industrial_nature_education_03.png",
    "integrasi-ccus": "/images/ccus_edu_asset_library/industrial_nature_education/industrial_nature_education_01.png",
    "ccus-indonesia": "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_05.png",
};

const DEFAULT_MATERIAL_IMAGE =
    "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_01.png";

function toCcsLabel(value: string) {
    return value.replace(/\bCCUS\b/g, "CCS");
}

export default function LearningIndexPage()
{
    const { lessons } = useSiteContent();

    const progressSnapshot = useSyncExternalStore(
        subscribeProgress,
        getProgressSnapshot,
        getServerProgressSnapshot,
    );

    const storedProgress = progressSnapshot
        .split(",")
        .map((value) => Number(value));

    const progress = Object.fromEntries(
        lessons.map((material, index) => [
            material.slug,
            Number.isInteger(storedProgress[index]) && storedProgress[index] >= 0
                ? storedProgress[index]
                : 0,
        ]),
    );

    return (
        <main className="learn-page">
            <section className="learn-hero">
                <div className="container learn-hero-inner">
                    <div className="learn-hero-copy">
                        <span className="section-kicker green-kicker">
                            BELAJAR CCS
                        </span>

                        <h1>
                            Pahami CCS
                            <br />
                            Langkah demi Langkah
                        </h1>

                        <p>
                            Pelajari konsep, proses, teknologi, dan penerapan CCS melalui
                            materi yang tersusun sistematis dan interaktif.
                        </p>

                        <div className="learn-hero-meta">
                            <span>📚 {lessons.length} Materi</span>
                            <span>⏱️ Belajar sesuai ritmemu</span>
                        </div>
                    </div>

                    <div className="learn-hero-mascot">
                        <div className="learn-decoration decoration-one">✦</div>
                        <div className="learn-decoration decoration-two">✦</div>

                        <Image
                            src="/images/ccus_edu_asset_library/coco_game_education/coco_game_education_01.png"
                            alt="Coco sedang belajar CCS"
                            width={210}
                            height={210}
                            loading="eager"
                        />

                        <div className="mascot-caption">
                            <span>👋</span>
                            Yuk, belajar bersama Coco!
                        </div>
                    </div>
                </div>
            </section>

            <section className="container learn-content">
                <div className="learn-layout">
                    <aside className="learn-sidebar">
                        <h3>Daftar Materi</h3>

                        <a
                            href="#semua-materi"
                            className="sidebar-link active"
                        >
                            <span>⌂</span>
                            Semua Materi
                        </a>

                        {lessons.map((material) => {
                            const isCompleted =
                                (progress[material.slug] ?? 0) >= material.slides.length;

                            return (
                                <a
                                    className="sidebar-link"
                                    href={`#material-${material.number}`}
                                    key={material.slug}
                                >
                                    <span>
                                        {isCompleted ? "✓" : "◉"}
                                    </span>

                                    {toCcsLabel(material.short_title)}
                                </a>
                            );
                        })}
                    </aside>

                    <div className="learn-main" id="semua-materi">
                        <div className="material-heading">
                            <div>
                                <span className="section-kicker green-kicker">
                                    DAFTAR MATERI
                                </span>

                                <h2>Materi Belajar CCS</h2>

                                <p>
                                    Pilih materi yang ingin kamu pelajari. Seluruh materi tersedia
                                    dan progress pembelajaran tetap tersimpan secara otomatis.
                                </p>
                            </div>

                            <span className="material-count">
                                {String(lessons.length).padStart(2, "0")} MATERI
                            </span>
                        </div>

                        <div className="material-grid">
                            {lessons.map((material, index) => {
                                const completedSlides = Math.min(
                                    progress[material.slug] ?? 0,
                                    material.slides.length,
                                );

                                const isCompleted =
                                    completedSlides >= material.slides.length;

                                const percentage = material.slides.length > 0
                                    ? Math.round(
                                        (completedSlides / material.slides.length) * 100,
                                    )
                                    : 0;

                                return (
                                    <article
                                        className={`material-card${isCompleted ? " is-completed" : ""}`}
                                        id={`material-${material.number}`}
                                        key={material.slug}
                                    >
                                        <Image
                                            src={
                                                materialIllustrations[material.slug] ??
                                                DEFAULT_MATERIAL_IMAGE
                                            }
                                            alt={`Ilustrasi ${toCcsLabel(material.title)}`}
                                            width={640}
                                            height={360}
                                        />

                                        <div className="material-card-content">
                                            <span className="material-status">
                                                {isCompleted ? (
                                                    <span className="status-complete">
                                                        ✓ Selesai
                                                    </span>
                                                ) : (
                                                    <span className="status-open">
                                                        ● Tersedia
                                                    </span>
                                                )}
                                            </span>

                                            <h3>{toCcsLabel(material.title)}</h3>
                                            <p>{toCcsLabel(material.description)}</p>

                                            <Link
                                                href={`/belajar-ccus/${material.slug}`}
                                                className="material-button"
                                            >
                                                {isCompleted
                                                    ? "Pelajari Kembali"
                                                    : percentage > 0
                                                        ? "Lanjutkan Belajar"
                                                        : "Mulai Belajar"}

                                                <span>→</span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
