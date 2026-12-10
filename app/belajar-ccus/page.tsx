
"use client";

import Image from "next/image";
import Link from "next/link";
import {
    useCallback,
    useEffect,
    useSyncExternalStore,
} from "react";
import { useSiteContent } from "@/lib/use-site-content";
import {
    getLessonSlides,
} from "@/lib/materials";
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


function CarbonMolecule()
{
    return (
        <svg
            viewBox="0 0 128 64"
            fill="none"
            aria-hidden="true"
        >
            {/* Double bonds */}
            <path
                d="M35 27H93M35 37H93"
                stroke="#B9C5D1"
                strokeWidth="7"
                strokeLinecap="round"
            />

            {/* Oxygen — left */}
            <circle
                cx="25"
                cy="32"
                r="23"
                fill="#C8373D"
                stroke="#EF7474"
                strokeWidth="2"
            />

            <ellipse
                cx="18"
                cy="24"
                rx="8"
                ry="5"
                fill="#FFB0A7"
                opacity=".7"
            />

            {/* Carbon — center */}
            <circle
                cx="64"
                cy="32"
                r="20"
                fill="#202936"
                stroke="#687482"
                strokeWidth="2"
            />

            <ellipse
                cx="57"
                cy="24"
                rx="8"
                ry="4"
                fill="#A4AFBB"
                opacity=".55"
            />

            {/* Oxygen — right */}
            <circle
                cx="103"
                cy="32"
                r="23"
                fill="#C8373D"
                stroke="#EF7474"
                strokeWidth="2"
            />

            <ellipse
                cx="96"
                cy="24"
                rx="8"
                ry="5"
                fill="#FFB0A7"
                opacity=".7"
            />
        </svg>
    );
}

function toCcsLabel(value: string)
{
    return value.replace(/\bCCUS\b/g, "CCS");
}

export default function LearningIndexPage()
{
    const { lessons: allLessons } = useSiteContent();

    const lessons = allLessons.filter(
        (lesson) => lesson.status !== "draft"
    );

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
        (total, material) =>
            total + getLessonSlides(material).length,
        0,
    );

    const completedSlides = lessons.reduce(
        (total, material) =>
        {
            const slideCount =
                getLessonSlides(material).length;

            return total + Math.min(
                progress[material.slug] ?? 0,
                slideCount,
            );
        },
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


                        {/* FLOATING CO2 MOLECULES */}
                        <div
                            className="learn-co2-floaters"
                            aria-hidden="true"
                        >
                            <span className="learn-co2-floater learn-molecule-one">
                                <CarbonMolecule />
                            </span>

                            <span className="learn-co2-floater learn-molecule-two">
                                <CarbonMolecule />
                            </span>

                            <span className="learn-co2-floater learn-molecule-three">
                                <CarbonMolecule />
                            </span>

                            <span className="learn-co2-floater learn-molecule-four">
                                <CarbonMolecule />
                            </span>
                        </div>

                        <div className="learn-eyebrow">
                            <span className="learn-eyebrow-line" />
                            <span>LEARNING CENTER</span>
                        </div>

                        <div className="learn-title-stage">
                            <h1>
                                Pahami CCS.
                                <br />
                                <span>Mulai dari Dasar.</span>
                            </h1>
                        </div>

                        <p>
                            Jelajahi konsep, teknologi, dan penerapan Carbon
                            Capture and Storage melalui perjalanan belajar
                            yang terstruktur dan mudah dipahami.
                        </p>


                        <div
                            className="learn-hero-stats reveal"
                            style={{ transitionDelay: "180ms" }}
                        >
                            <div className="learn-stat-card">
                                <div className="learn-stat-icon">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M4 5.5C4 4.67 4.67 4 5.5 4H18.5C19.33 4 20 4.67 20 5.5V18.5C20 19.33 19.33 20 18.5 20H5.5C4.67 20 4 19.33 4 18.5V5.5Z"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        />

                                        <path
                                            d="M8 8H16M8 12H16M8 16H13"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </div>

                                <div className="learn-stat-content">
                                    <strong>
                                        {String(lessons.length).padStart(2, "0")}
                                    </strong>

                                    <span>Modul Pembelajaran</span>
                                    <small>Materi CCS tersedia</small>
                                </div>
                            </div>

                            <div className="learn-stat-card is-progress">
                                <div className="learn-stat-icon">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            cx="12"
                                            cy="12"
                                            r="8.5"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        />

                                        <path
                                            d="M8.5 12.2L10.8 14.5L15.8 9.5"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>

                                <div className="learn-stat-content">
                                    <div className="learn-stat-value">
                                        <strong>{overallProgress}%</strong>

                                        <span>Progress Belajarmu</span>
                                    </div>

                                    <div
                                        className="learn-stat-progress"
                                        role="progressbar"
                                        aria-label="Progress pembelajaran"
                                        aria-valuenow={overallProgress}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    >
                                        <span
                                            style={{
                                                width: `${overallProgress}%`,
                                            }}
                                        />
                                    </div>

                                    <small>
                                        {completedSlides} dari {totalSlides} slide selesai
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="learn-hero-visual reveal"
                        style={{ transitionDelay: "120ms" }}
                    >
                        <div className="learn-visual-orbit learn-orbit-one" />
                        <div className="learn-visual-orbit learn-orbit-two" />
        
                        <div className="learn-material-orbit">
                            <div className="learn-material-orbit-item orbit-a">
                                <Image
                                    src="/assets/Materi_Hero/A_1.png"
                                    alt="Ilustrasi Carbon Capture"
                                    width={180}
                                    height={180}
                                />
                            </div>

                            <div className="learn-material-orbit-item orbit-b">
                                <Image
                                    src="/assets/Materi_Hero/A_2.png"
                                    alt="Ilustrasi Carbon Transport"
                                    width={180}
                                    height={180}
                                />
                            </div>

                            <div className="learn-material-orbit-item orbit-c">
                                <Image
                                    src="/assets/Materi_Hero/A_3.png"
                                    alt="Ilustrasi Carbon Storage"
                                    width={180}
                                    height={180}
                                />
                            </div>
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
                    <div className="learn-section-heading-copy">
                        <span className="learn-section-accent" />

                        <div>
                            <h2>Materi Pembelajaran CCS</h2>

                            <p>
                                Pelajari setiap tahapan Carbon Capture and Storage,
                                mulai dari pengenalan dasar hingga penerapannya
                                dalam pengelolaan karbon.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="material-grid">
                    {lessons.map((material, index) => {
                        const totalSlides =
                            getLessonSlides(material).length;

                        const completed = Math.min(
                            progress[material.slug] ?? 0,
                            totalSlides,
                        );

                        const isCompleted =
                            totalSlides > 0 && completed >= totalSlides;

                        const percentage =
                            totalSlides > 0
                                ? Math.round((completed / totalSlides) * 100)
                                : 0;

                        return (
                            <Link
                                href={`/belajar-ccus/${material.slug}`}
                                className={`material-card reveal${
                                    isCompleted
                                        ? " is-completed"
                                        : ""
                                }`}
                                id={`material-${material.number}`}
                                key={material.slug}
                                aria-label={`${isCompleted ? "Pelajari kembali" : "Mulai belajar"} ${toCcsLabel(material.title)}`}
                                style={{
                                    transitionDelay: `${(index % 3) * 110}ms`,
                                }}
                            >
                                <div
                                    className={
                                        material.coverFileSlug
                                            ? "material-card-art is-cover-uploaded"
                                            : "material-card-art"
                                    }
                                >
                                    {!material.coverFileSlug && (
                                        <div className="material-art-grid" />
                                    )}
                                        {material.coverFileSlug ? (
                                            <img
                                                className="material-card-image is-cover-upload"
                                                src={`/api/resources/${encodeURIComponent(material.coverFileSlug)}?inline=1`}
                                                alt={`Cover ${toCcsLabel(material.title)}`}
                                            />
                                        ) : (
                                            <Image
                                                src={
                                                    materialIllustrations[material.slug]
                                                    ?? DEFAULT_MATERIAL_IMAGE
                                                }
                                                alt={`Ilustrasi ${toCcsLabel(material.title)}`}
                                                width={640}
                                                height={360}
                                                className="material-card-image is-cover-upload"
                                            />
                                        )}
                                </div>

                                <div className="material-card-content">
                                    <h3>
                                        {toCcsLabel(material.title)}
                                    </h3>

                                    <p className="material-description">
                                        {toCcsLabel(material.description)}
                                    </p>

                                    <div className="material-progress-area">
                                        <div className="material-progress-info">
                                            <span>Progress pembelajaran</span>

                                            <strong>{percentage}%</strong>
                                        </div>

                                        <div className="material-progress-track">
                                            <span
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <span className="material-button">
                                        <span>
                                            {isCompleted
                                                ? "Pelajari Kembali"
                                                : percentage > 0
                                                    ? "Lanjutkan Belajar"
                                                    : "Mulai Belajar"}
                                        </span>

                                        <span
                                            className="material-button-arrow"
                                            aria-hidden="true"
                                        >
                                            →
                                        </span>
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}
