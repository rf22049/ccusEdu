
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useSiteContent } from "@/lib/use-site-content";
import {
    getProgressSnapshot,
    getServerProgressSnapshot,
    subscribeProgress,
} from "@/lib/progress";

const materialIllustrations: Record<string, string> = {
    "pengantar-ccus":
        "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_01.png",
    "carbon-capture":
        "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_02.png",
    "carbon-utilization":
        "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_03.png",
    "carbon-storage":
        "/images/ccus_edu_asset_library/industrial_nature_education/industrial_nature_education_03.png",
    "integrasi-ccus":
        "/images/ccus_edu_asset_library/industrial_nature_education/industrial_nature_education_01.png",
    "ccus-indonesia":
        "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_05.png",
};

const DEFAULT_MATERIAL_IMAGE =
    "/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_01.png";

const TEACHER_COCO_IMAGE =
    "/assets/coco_game_education/Teacher_Coco.png";

function toCcsLabel(value: string)
{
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
            Number.isInteger(storedProgress[index]) &&
            storedProgress[index] >= 0
                ? storedProgress[index]
                : 0,
        ]),
    );

    const totalSlides = lessons.reduce(
        (total, material) => total + material.slides.length,
        0,
    );

    const completedSlides = lessons.reduce(
        (total, material) =>
            total +
            Math.min(
                progress[material.slug] ?? 0,
                material.slides.length,
            ),
        0,
    );

    const overallProgress = totalSlides > 0
        ? Math.round((completedSlides / totalSlides) * 100)
        : 0;

        useEffect(() =>
    {
        const root = document.querySelector(".learn-page");

        if (!root)
        {
            return;
        }

        const elements = root.querySelectorAll<HTMLElement>(".reveal");

        if (!("IntersectionObserver" in window))
        {
            elements.forEach((element) =>
            {
                element.classList.add("is-visible");
            });

            return;
        }

        root.classList.add("has-scroll-reveal");

        const observer = new IntersectionObserver(
            (entries) =>
            {
                entries.forEach((entry) =>
                {
                    if (entry.isIntersecting)
                    {
                        entry.target.classList.add("is-visible");

                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px",
            },
        );

        elements.forEach((element) =>
        {
            observer.observe(element);
        });

        return () =>
        {
            observer.disconnect();
            root.classList.remove("has-scroll-reveal");
        };
    }, []);

    return (
        <main className="learn-page">
            <section className="learn-hero">
                <div className="container learn-hero-inner">
                    <div className="learn-hero-copy reveal">
                        <div className="learn-eyebrow">
                            <span className="learn-eyebrow-line" />
                            <span>LEARNING CENTER</span>
                        </div>

                        <h1>
                            Pahami CCS.
                            <br />
                            <span>Mulai dari Dasar.</span>
                        </h1>

                        <p>
                            Jelajahi konsep, teknologi, dan penerapan Carbon
                            Capture and Storage melalui perjalanan belajar
                            yang terstruktur dan mudah dipahami.
                        </p>

                        <div className="learn-hero-actions">
                            <Link
                                href="#semua-materi"
                                className="learn-primary-button"
                            >
                                <span className="learn-primary-button-label">
                                    Jelajahi Materi
                                </span>

                                <span
                                    className="learn-primary-button-arrow"
                                    aria-hidden="true"
                                >
                                    →
                                </span>
                            </Link>

                            <div className="learn-hero-note">
                                <span className="learn-note-icon">✦</span>
                                Belajar dengan ritmemu sendiri
                            </div>
                        </div>

                        <div className="learn-hero-stats">
                            <div className="learn-stat">
                                <strong>
                                    {String(lessons.length).padStart(2, "0")}
                                </strong>
                                <span>Modul Pembelajaran</span>
                            </div>

                            <div className="learn-stat-divider" />

                            <div className="learn-stat">
                                <strong>{overallProgress}%</strong>
                                <span>Progress Belajarmu</span>
                            </div>
                        </div>
                    </div>

                   <div
                        className="learn-hero-visual reveal"
                        style={{ transitionDelay: "120ms" }}
                    >
                        <div className="learn-visual-orbit learn-orbit-one" />
                        <div className="learn-visual-orbit learn-orbit-two" />

                        <div className="learn-visual-label learn-label-top">
                            <span className="learn-label-dot" />
                            CCS EXPLORATION
                        </div>

                        <div className="learn-coco-stage">
                            <Image
                                src={TEACHER_COCO_IMAGE}
                                alt="Professor Coco, pendamping belajar CCS"
                                width={1254}
                                height={1254}
                                className="learn-professor-coco"
                                priority
                            />
                        </div>

                        <div className="learn-visual-label learn-label-bottom">
                            <span className="learn-label-icon">✦</span>
                            <div>
                                <strong>Professor Coco</strong>
                                <span>Your learning companion</span>
                            </div>
                        </div>

                        <span className="learn-floating-star learn-star-one">
                            ✦
                        </span>

                        <span className="learn-floating-star learn-star-two">
                            ✦
                        </span>
                    </div>
                </div>
            </section>

            <section
                className="container learn-content"
                id="semua-materi"
            >
                <div className="learn-section-heading reveal">
                    <div>
                        <div className="learn-section-eyebrow">
                            <span>YOUR LEARNING PATH</span>
                            <span className="learn-section-line" />
                        </div>

                        <h2>Jelajahi Materi CCS</h2>

                        <p>
                            Mulai dari pengenalan hingga penerapan CCS.
                            Setiap modul membawamu selangkah lebih dekat
                            memahami teknologi pengelolaan karbon.
                        </p>
                    </div>

                    <div className="learn-heading-counter">
                        <span>AVAILABLE MODULES</span>
                        <strong>
                            {String(lessons.length).padStart(2, "0")}
                        </strong>
                    </div>
                </div>

                <div className="learn-layout">
                    <div className="learn-main">
                        <div className="learn-main-toolbar reveal">
                            <div className="learn-main-title">
                                <span className="learn-main-overline">
                                    THE KNOWLEDGE LIBRARY
                                </span>

                                <h3>Materi Pembelajaran</h3>
                            </div>

                            <div className="learn-main-view">
                                <span className="learn-view-indicator" />
                                <span>Semua modul tersedia</span>
                            </div>
                        </div>

                        <div className="material-grid">
                            {lessons.map((material, index) => {
                                const completed = Math.min(
                                    progress[material.slug] ?? 0,
                                    material.slides.length,
                                );

                                const isCompleted =
                                    completed >= material.slides.length;

                                const percentage =
                                    material.slides.length > 0
                                        ? Math.round(
                                            (completed /
                                                material.slides.length) *
                                                100,
                                        )
                                        : 0;

                                return (
                                    <article
                                        className={`material-card reveal${
                                            isCompleted
                                                ? " is-completed"
                                                : ""
                                        }`}
                                        id={`material-${material.number}`}
                                        key={material.slug}
                                        style={{
                                            transitionDelay: `${(index % 3) * 110}ms`,
                                        }}
                                    >
                                        <div className="material-card-art">
                                            <div className="material-art-grid" />

                                            <span className="material-card-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>

                                            <span className="material-card-art-tag">
                                                CCS MODULE
                                            </span>

                                            <Image
                                                src={
                                                    materialIllustrations[
                                                        material.slug
                                                    ] ?? DEFAULT_MATERIAL_IMAGE
                                                }
                                                alt={`Ilustrasi ${toCcsLabel(
                                                    material.title,
                                                )}`}
                                                width={640}
                                                height={360}
                                                className="material-card-image"
                                            />

                                            <div className="material-art-bottom">
                                                <span>
                                                    {String(
                                                        material.slides.length,
                                                    ).padStart(2, "0")}{" "}
                                                    SLIDES
                                                </span>
                                            </div>
                                        </div>

                                        <div className="material-card-content">
                                            <div className="material-card-meta">
                                                <span className="material-category">
                                                    MODULE{" "}
                                                    {String(
                                                        material.number,
                                                    ).padStart(2, "0")}
                                                </span>
                                            </div>

                                            <h3>
                                                {toCcsLabel(material.title)}
                                            </h3>

                                            <p className="material-description">
                                                {toCcsLabel(
                                                    material.description,
                                                )}
                                            </p>

                                            <div className="material-progress-area">
                                                <div className="material-progress-info">
                                                    <span>Progress modul</span>
                                                    <strong>
                                                        {percentage}%
                                                    </strong>
                                                </div>

                                                <div className="material-progress-track">
                                                    <span
                                                        style={{
                                                            width: `${percentage}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            <Link
                                                href={`/belajar-ccus/${material.slug}`}
                                                className="material-button"
                                            >
                                                <span>
                                                    {isCompleted
                                                        ? "Pelajari Kembali"
                                                        : percentage > 0
                                                            ? "Lanjutkan Belajar"
                                                            : "Mulai Belajar"}
                                                </span>

                                                <span className="material-button-arrow">
                                                    →
                                                </span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="learn-gallery-footer reveal">
                            <span className="learn-gallery-footer-mark">
                                CCUS EDU
                            </span>

                            <span>
                                Keep exploring. Keep learning.
                            </span>

                            <span className="learn-gallery-footer-line" />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
