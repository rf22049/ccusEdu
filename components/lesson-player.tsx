
"use client";

import Image from "next/image";
import Link from "next/link";
import {
    getLessonSlides,
    type LearningMaterial,
} from "@/lib/materials";

import LessonContentBlock from "@/components/lesson-content-block";
import { useSiteContent } from "@/lib/use-site-content";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import {
    getProgressSnapshot,
    getServerProgressSnapshot,
    saveProgress,
    subscribeProgress,
} from "@/lib/progress";

export default function LessonPlayer(
    { material }: { material: LearningMaterial },
)
{ 
    const { lessons: allLessons } = useSiteContent();

    const lessons = allLessons.filter(
        (lesson) => lesson.status !== "draft"
    );

    const currentMaterial =
        lessons.find((item) => item.slug === material.slug) ?? material;

    const slides = getLessonSlides(currentMaterial);

    const getProgressSnapshotForLessons = useCallback(
        () => getProgressSnapshot(lessons),
        [lessons],
    );

    const getServerProgressSnapshotForLessons = useCallback(
        () => getServerProgressSnapshot(lessons),
        [lessons],
    );

    const progressSnapshot = useSyncExternalStore(
        subscribeProgress,
        getProgressSnapshotForLessons,
        getServerProgressSnapshotForLessons,
    );

    const progressValues = progressSnapshot
        .split(",")
        .map((value) => Number(value));

    const materialIndex = lessons.findIndex(
        (item) => item.slug === currentMaterial.slug,
    );

    const nextMaterial = materialIndex >= 0
        ? lessons[materialIndex + 1]
        : undefined;

    const storedProgress = materialIndex >= 0
        ? progressValues[materialIndex] ?? 0
        : 0;

    const completedSlides =
        Number.isInteger(storedProgress) && storedProgress >= 0
            ? Math.min(storedProgress, slides.length)
            : 0;

    const [selectedSlide, setSelectedSlide] = useState<number | null>(null);
    const [saveStatus, setSaveStatus] = useState(
        "Progress tersimpan otomatis",
    );

    const totalSlides = slides.length;

    const percentage = totalSlides > 0
        ? Math.round((completedSlides / totalSlides) * 100)
        : 0;

    const isCompleted =
        totalSlides > 0 && completedSlides >= totalSlides;

    const currentSlide = selectedSlide ??
        (isCompleted ? Math.max(0, totalSlides - 1) : completedSlides);

    function showSlide(index: number)
    {
        if (
            index < 0 ||
            index >= totalSlides ||
            index > completedSlides
        )
        {
            return;
        }

        setSelectedSlide(index);
    }

    function completeCurrentSlide()
    {
        if (totalSlides === 0)
        {
            return;
        }

        setSaveStatus("Menyimpan progress...");

        try
        {
            const nextCompleted = Math.min(
                totalSlides,
                Math.max(completedSlides, currentSlide + 1),
            );

            saveProgress(
                currentMaterial.slug,
                nextCompleted,
                totalSlides,
            );

            if (nextCompleted >= totalSlides)
            {
                setSaveStatus("🎉 Materi berhasil diselesaikan!");
            }
            else
            {
                setSelectedSlide(
                    Math.min(currentSlide + 1, nextCompleted),
                );

                setSaveStatus("✓ Progress tersimpan");
            }
        }
        catch (error)
        {
            setSaveStatus("Gagal menyimpan progress");

            window.alert(
                error instanceof Error
                    ? `Progress tidak dapat disimpan: ${error.message}`
                    : "Progress tidak dapat disimpan.",
            );
        }
    }

    function restartLesson()
    {
        setSaveStatus("Mengatur ulang progress...");

        try
        {
            saveProgress(currentMaterial.slug, 0, totalSlides);
            setSelectedSlide(0);
            setSaveStatus("Materi siap dimulai kembali");
        }
        catch (error)
        {
            setSaveStatus("Gagal mengatur ulang progress");

            window.alert(
                error instanceof Error
                    ? `Progress tidak dapat diatur ulang: ${error.message}`
                    : "Progress tidak dapat diatur ulang.",
            );
        }
    }

    useEffect(() =>
    {
        const root = document.querySelector(".lesson-page");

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
        <main className="lesson-page" data-learn-player>
            <section className="container lesson-hero reveal">
                <div className="lesson-hero-copy">

                    {/* BACK TO LEARNING HUB */}
                    <Link
                        href="/belajar-ccus"
                        className="lesson-back-button"
                        aria-label="Kembali ke halaman utama Belajar CCS"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M19 12H5M12 19L5 12L12 5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>

                        <span>
                            Halaman Belajar CCS
                        </span>

                    </Link>

                    <div className="learn-eyebrow">
                        <span className="learn-eyebrow-line" />
                        <span>
                            MODULE{" "}
                            {String(currentMaterial.number).padStart(2, "0")}
                        </span>
                        <span className="learn-eyebrow-number">
                            {currentMaterial.category}
                        </span>
                    </div>

                    <h1>{currentMaterial.title}</h1>

                    <p>{currentMaterial.description}</p>

                    
                    <div className="lesson-meta">
                        <span className="lesson-meta-item">
                            <span className="lesson-meta-icon" aria-hidden="true">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <rect
                                        x="5"
                                        y="3.5"
                                        width="14"
                                        height="17"
                                        rx="2"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    />

                                    <path
                                        d="M8.5 8H15.5M8.5 12H15.5M8.5 16H13"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>

                            <span>{totalSlides} Slide</span>
                        </span>

                        <span className="lesson-meta-item">
                            <span className="lesson-meta-icon" aria-hidden="true">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="8.5"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    />

                                    <path
                                        d="M12 7V12L15.5 14"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>

                            <span>{currentMaterial.duration}</span>
                        </span>
                    </div>

                </div>

                {currentMaterial.coverFileSlug ? (
                    <img
                        className="lesson-hero-image"
                        src={`/api/resources/${encodeURIComponent(currentMaterial.coverFileSlug)}?inline=1`}
                        alt={`Cover ${currentMaterial.title}`}
                    />
                ) : (
                    <Image
                        className="lesson-hero-image"
                        src="/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_01.png"
                        alt="Ilustrasi fasilitas CCS"
                        width={640}
                        height={400}
                        loading="eager"
                    />
                )}
            </section>

            <section className="container lesson-workspace">
                <aside
                    className="lesson-sidebar reveal"
                    style={{ transitionDelay: "100ms" }}
                >
                    <div className="lesson-sidebar-heading">
                        <div>
                            <span>MODULE NAVIGATION</span>
                            <h2>Daftar Isi</h2>
                        </div>
                    </div>

                    <div className="lesson-toc">
                        {slides.map((slide, index) => (
                            <button
                                type="button"
                                className={`toc-item${
                                    index === currentSlide && !isCompleted
                                        ? " active"
                                        : ""
                                }${
                                    index < completedSlides
                                        ? " completed"
                                        : ""
                                }`}
                                data-toc-index={index}
                                disabled={
                                    index > completedSlides || isCompleted
                                }
                                key={slide.id}
                                onClick={() => showSlide(index)}
                            >
                                <span className="toc-index">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className="toc-title">
                                    {slide.title}
                                </span>

                                <span className="toc-icon">
                                    {index < completedSlides
                                        ? "✓"
                                        : index === currentSlide
                                            ? "●"
                                            : "○"}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="lesson-sidebar-footer">
                        <div className="lesson-sidebar-progress-heading">
                            <span>YOUR PROGRESS</span>
                            <strong data-progress-label>
                                {percentage}%
                            </strong>
                        </div>

                        <div className="lesson-progress-track">
                            <div
                                className="lesson-progress-fill"
                                data-progress-fill
                                style={{ width: `${percentage}%` }}
                            />
                        </div>

                        <small data-slide-count>
                            {completedSlides} dari {totalSlides} slide selesai
                        </small>
                    </div>
                </aside>

                <div
                    className="lesson-content-card reveal"
                    style={{ transitionDelay: "180ms" }}
                >
                    {!isCompleted ? (
                        <>
                            <div className="lesson-content-top">
                                <div className="lesson-slide-indicator">

                                    <span data-current-number>
                                        {totalSlides > 0
                                            ? currentSlide + 1
                                            : 0}
                                    </span>

                                    <span className="lesson-slide-total">
                                        / {totalSlides}
                                    </span>
                                </div>
                            </div>

                            <div className="lesson-slides">
                                {slides.map((slide, index) => (
                                    <article
                                        className={`lesson-slide${
                                            index === currentSlide
                                                ? " active"
                                                : ""
                                        }`}
                                        data-slide={index}
                                        hidden={index !== currentSlide}
                                        key={slide.id}
                                    >
                                        <LessonContentBlock
                                            slide={slide}
                                        />
                                    </article>
                                ))}
                            </div>

                            {/* =====================================================
                                BOTTOM SLIDE NAVIGATION
                            ===================================================== */}
                            <div
                                className={[
                                    "lesson-navigation",
                                    "lesson-navigation-bottom",
                                    currentSlide === 0 ? "is-first-slide" : "",
                                ].join(" ")}
                            >

                                {/* PREVIOUS — ONLY FROM SLIDE 2 */}
                                {currentSlide > 0 && (
                                    <button
                                        type="button"
                                        className="lesson-nav-button previous"
                                        data-prev-slide
                                        onClick={() => showSlide(currentSlide - 1)}
                                    >

                                        <span
                                            className="lesson-nav-icon"
                                            aria-hidden="true"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                            >
                                                <path
                                                    d="M19 12H5M12 19L5 12L12 5"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </span>

                                        <span className="lesson-nav-label">
                                            Sebelumnya
                                        </span>
                                    </button>
                                )}


                                {/* NEXT */}
                                <button
                                    type="button"
                                    className="lesson-nav-button next"
                                    data-next-slide
                                    disabled={totalSlides === 0}
                                    onClick={completeCurrentSlide}
                                >

                                    <span className="lesson-nav-label">
                                        {currentSlide === totalSlides - 1
                                            ? "Selesaikan Materi"
                                            : "Selanjutnya"}
                                    </span>

                                    <span
                                        className="lesson-nav-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                        >
                                            <path
                                                d="M5 12H19M12 5L19 12L12 19"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div
                            className="lesson-completion"
                            data-completion
                        >
                            <div className="completion-icon">
                                <span>✓</span>
                            </div>

                            <span className="completion-eyebrow">
                                LEARNING COMPLETED
                            </span>

                            <h2>Materi Berhasil Diselesaikan!</h2>

                            <p>
                               Hebat! Kamu sudah menyelesaikan seluruh konten{" "}
                              {currentMaterial.title}.
                            </p>

                            <div className="completion-actions">
                                <button
                                    type="button"
                                    className="completion-button secondary"
                                    onClick={restartLesson}
                                >
                                    ↻ Mulai Ulang Materi
                                </button>

                                <Link
                                    href="/belajar-ccus"
                                    className="completion-button"
                                >
                                    Kembali ke Daftar Materi
                                    <span>→</span>
                                </Link>

                                {nextMaterial && (
                                    <Link
                                        href={`/belajar-ccus/${nextMaterial.slug}`}
                                        className="completion-button"
                                    >
                                        Materi Berikutnya
                                        <span>→</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="lesson-content-footer">
                        <div className="lesson-footer-brand">
                            <span>CCS EDU</span>
                            <span className="lesson-footer-dot" />
                            <span>Learning Space</span>
                        </div>

                        <span data-save-status>
                            {saveStatus}
                        </span>
                    </div>
                </div>
            </section>
        </main>
    );
}
