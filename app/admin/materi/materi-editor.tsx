"use client";
import {
    useEffect,
    useState,
    type SetStateAction,
} from "react";

import MateriList from "./materi-list";
import MateriForm from "./materi-form";
import MateriCoverEditor from "./materi-cover-editor";
import ContentBlockEditor from "./content-block-editor";

import {
    deleteResourceFile,
    saveResourceFile,
} from "@/lib/resource-files";

import {
    type SiteContent,
} from "@/lib/site-content";

import {
    getLessonSlides,
    type EditableLessonSlide,
    type LearningMaterial,
    type SlideTool,
} from "@/lib/materials";

import {
    saveSiteContent,
    useSiteContent,
    useSiteContentLoaded,
} from "@/lib/use-site-content";

function getManagedMediaSlugs(content: SiteContent)
{
    const slugs = new Set<string>();

    content.lessons.forEach((lesson) =>
    {
        if (lesson.coverFileSlug)
        {
            slugs.add(lesson.coverFileSlug);
        }

        getLessonSlides(lesson).forEach((slide) =>
        {
            slide.tools.forEach((tool) =>
            {
                if (
                    (tool.type === "image" || tool.type === "video")
                    && tool.fileSlug
                )
                {
                    slugs.add(tool.fileSlug);
                }
            });
        });
    });


    content.news.forEach((article) =>
    {
        const match = /^\/api\/resources\/([^/?]+)(?:\?|$)/.exec(
            article.image
        );

        if (match)
        {
            slugs.add(decodeURIComponent(match[1]));
        }
    });


    return slugs;
}


export default function MateriEditor({
    username,
}: {
    username: string;
})
{
    const liveContent = useSiteContent();
    const isContentLoaded = useSiteContentLoaded();

    const [draftContent, setDraftContent] =
        useState<SiteContent | null>(null);

    const content = draftContent ?? liveContent;

    function setContent(update: SetStateAction<SiteContent>)
    {
        setDraftContent((current) =>
            typeof update === "function"
                ? update(current ?? liveContent)
                : update
        );
    }

    const lessons = content.lessons;

    const [selectedLessonSlug, setSelectedLessonSlug] =
        useState("");

    const [status, setStatus] = useState("");

    const [isDeleteModalOpen, setIsDeleteModalOpen] =
    useState(false);

    const [isUploadingCover, setIsUploadingCover] =
    useState(false);

    useEffect(() =>
    {
        if (!isDeleteModalOpen)
        {
            return;
        }

        function handleEscape(event: KeyboardEvent)
        {
            if (event.key === "Escape")
            {
                setIsDeleteModalOpen(false);
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () =>
        {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [isDeleteModalOpen]);

    useEffect(() =>
    {
        if (lessons.length === 0)
        {
            setSelectedLessonSlug("");
            return;
        }

        const selectedExists = lessons.some(
            (lesson) => lesson.slug === selectedLessonSlug
        );

        if (!selectedExists)
        {
            setSelectedLessonSlug(lessons[0].slug);
        }
    }, [lessons, selectedLessonSlug]);

    useEffect(() =>
    {
    }, [selectedLessonSlug]);

    const lessonIndex = lessons.findIndex(
        (lesson) => lesson.slug === selectedLessonSlug
    );

    const activeLesson = lessons[lessonIndex];

    // ==========================================
    // SAVE CONTENT
    // ==========================================

    async function save()
    {   
        const invalidLesson = content.lessons.find((lesson) =>
        {
            const slides = getLessonSlides(lesson);

            return slides.some((slide) =>
                !slide.title.trim()
                || slide.tools.length > 20
            );
        });

        if (invalidLesson)
        {
            setSelectedLessonSlug(invalidLesson.slug);

            setStatus(
                "Setiap slide wajib memiliki judul dan maksimal 20 tools."
            );

            return;
        }

        try
        {
            const previousMediaSlugs =
                getManagedMediaSlugs(liveContent);

            const retainedMediaSlugs =
                getManagedMediaSlugs(content);

            await saveSiteContent(content);

            setDraftContent(null);

            const removedMediaSlugs = Array.from(
                previousMediaSlugs
            ).filter(
                (slug) => !retainedMediaSlugs.has(slug)
            );

            const cleanupResults = await Promise.allSettled(
                removedMediaSlugs.map(
                    (slug) => deleteResourceFile(slug)
                )
            );

            const cleanupFailed = cleanupResults.some(
                (result) => result.status === "rejected"
            );

            setStatus(
                cleanupFailed
                    ? "Perubahan tersimpan, tetapi sebagian berkas media lama gagal dihapus."
                    : "Perubahan materi berhasil disimpan."
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Materi gagal disimpan."
            );
        }
    }

    // ==========================================
    // ADD MATERIAL
    // ==========================================
    function addLesson()
    {
        const nextNumber = Math.max(
            0,
            ...lessons.map((lesson) => lesson.number)
        ) + 1;

        const slug = `materi-${window.crypto.randomUUID()}`;

        const slideId = window.crypto.randomUUID();

        const newLesson: LearningMaterial = {
            slug,
            number: nextNumber,
            title: `Materi Baru ${nextNumber}`,
            short_title: `Materi ${nextNumber}`,
            category: "Pengenalan",
            icon: "📘",
            description: "",
            duration: "5 menit",

            status: "draft",

            slides: [
                {
                    id: slideId,
                    title: "Slide 1",
                    tools: [
                        {
                            id: window.crypto.randomUUID(),
                            type: "text",
                            content: "",
                        },
                    ],
                },
            ],
        };


        setContent((current) => ({
            ...current,
            lessons: [
                ...current.lessons,
                newLesson,
            ],
        }));

        setSelectedLessonSlug(slug);

        setStatus(
            "Materi baru dibuat sebagai Draft dengan Slide 1."
        );
    }

    // ==========================================
    // DELETE MATERIAL
    // ==========================================
    function requestDeleteLesson()
    {
        if (!activeLesson)
        {
            return;
        }

        if (lessons.length <= 1)
        {
            setStatus(
                "Situs harus memiliki setidaknya satu materi."
            );

            return;
        }

        setIsDeleteModalOpen(true);
    }


    function deleteLesson()
    {
        if (!activeLesson)
        {
            setIsDeleteModalOpen(false);
            return;
        }

        if (lessons.length <= 1)
        {
            setIsDeleteModalOpen(false);

            setStatus(
                "Situs harus memiliki setidaknya satu materi."
            );

            return;
        }

        const nextLessons = lessons.filter(
            (lesson) => lesson.slug !== activeLesson.slug
        );

        setContent((current) => ({
            ...current,
            lessons: nextLessons,
        }));

        const nextIndex = Math.max(0, lessonIndex - 1);

        setSelectedLessonSlug(
            nextLessons[nextIndex]?.slug ?? ""
        );

        setIsDeleteModalOpen(false);

        setStatus(
            "Materi dihapus dari draf. Simpan perubahan untuk menerapkannya."
        );
    }

    // ==========================================
    // UPDATE MATERIAL
    // ==========================================
    function updateLesson(
        patch: Partial<LearningMaterial>
    )
    {
        if (!activeLesson)
        {
            return;
        }

        setContent((current) => ({
            ...current,
            lessons: current.lessons.map((lesson) =>
                lesson.slug === activeLesson.slug
                    ? {
                        ...lesson,
                        ...patch,
                    }
                    : lesson
            ),
        }));
    }

    function updateLessonSlides(
        slides: EditableLessonSlide[]
    )
    {
        if (!activeLesson)
        {
            return;
        }

        const lessonSlug = activeLesson.slug;

        setContent((current) => ({
            ...current,

            lessons: current.lessons.map((lesson) =>
                lesson.slug === lessonSlug
                    ? {
                        ...lesson,
                        slides,
                        contentBlocks: undefined,
                    }
                    : lesson
            ),
        }));
    }


    async function uploadSlideToolMedia(
        slideId: string,
        toolId: string,
        kind: "image" | "video",
        file: File
    )
    {
        if (!activeLesson)
        {
            return;
        }

        const allowedTypes = kind === "image"
            ? [
                "image/jpeg",
                "image/png",
                "image/webp",
            ]
            : [
                "video/mp4",
            ];

        const maxSize = kind === "image"
            ? 15 * 1024 * 1024
            : 100 * 1024 * 1024;


        if (!allowedTypes.includes(file.type))
        {
            setStatus(
                kind === "image"
                    ? "Gambar harus JPG, PNG, atau WEBP."
                    : "Video harus MP4."
            );

            return;
        }


        if (file.size < 1 || file.size > maxSize)
        {
            setStatus(
                kind === "image"
                    ? "Ukuran gambar maksimal 15 MB."
                    : "Ukuran video maksimal 100 MB."
            );

            return;
        }


        const lessonSlug = activeLesson.slug;

        /*
        * Image uses cover- so the existing API applies
        * its 15 MB image limit.
        *
        * Video uses slide- and keeps the 100 MB limit.
        */

        const fileSlug = kind === "image"
            ? `cover-${slideId}-${toolId}`
            : `slide-${slideId}-${toolId}-video`;


        try
        {
            await saveResourceFile(fileSlug, file);

            setContent((current) => ({
                ...current,

                lessons: current.lessons.map((lesson) =>
                {
                    if (lesson.slug !== lessonSlug)
                    {
                        return lesson;
                    }

                    const slides = getLessonSlides(lesson).map((slide) =>
                    {
                        if (slide.id !== slideId)
                        {
                            return slide;
                        }

                        return {
                            ...slide,

                            tools: slide.tools.map((tool) =>
                            {
                                if (
                                    tool.id !== toolId
                                    || tool.type !== kind
                                )
                                {
                                    return tool;
                                }

                                return {
                                    ...tool,
                                    fileSlug,
                                };
                            }),
                        };
                    });


                    return {
                        ...lesson,
                        slides,
                        contentBlocks: undefined,
                    };
                }),
            }));


            setStatus(
                `${kind === "image" ? "Gambar" : "Video"} berhasil diunggah. Simpan perubahan untuk menerapkan konten.`
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Media gagal diunggah."
            );
        }
    }


    function removeSlideToolMedia(
        slideId: string,
        toolId: string
    )
    {
        if (!activeLesson)
        {
            return;
        }

        const lessonSlug = activeLesson.slug;

        setContent((current) => ({
            ...current,

            lessons: current.lessons.map((lesson) =>
            {
                if (lesson.slug !== lessonSlug)
                {
                    return lesson;
                }

                return {
                    ...lesson,

                    slides: getLessonSlides(lesson).map((slide) =>
                        slide.id === slideId
                            ? {
                                ...slide,

                                tools: slide.tools.map((tool) =>
                                    tool.id === toolId
                                        && (
                                            tool.type === "image"
                                            || tool.type === "video"
                                        )
                                        ? {
                                            ...tool,
                                            fileSlug: undefined,
                                        }
                                        : tool
                                ),
                            }
                            : slide
                    ),

                    contentBlocks: undefined,
                };
            }),
        }));

        setStatus(
            "Media dihapus dari draf. Simpan perubahan untuk membersihkan file lama."
        );
    }

    async function uploadLessonCover(file: File)
    {
        if (!activeLesson || isUploadingCover)
        {
            return;
        }

        const validTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!validTypes.includes(file.type))
        {
            setStatus("Cover harus berupa JPG, PNG, atau WEBP.");
            return;
        }

        if (file.size < 1 || file.size > 15 * 1024 * 1024)
        {
            setStatus("Ukuran cover maksimal 15 MB.");
            return;
        }

        const lessonSlug = activeLesson.slug;
        const coverSlug = `cover-${lessonSlug}`;

        setIsUploadingCover(true);

        try
        {
            await saveResourceFile(coverSlug, file);

            setContent((current) => ({
                ...current,
                lessons: current.lessons.map((lesson) =>
                    lesson.slug === lessonSlug
                        ? {
                            ...lesson,
                            coverFileSlug: coverSlug,
                        }
                        : lesson
                ),
            }));

            setStatus(
                "Cover berhasil diunggah. Simpan perubahan untuk menerapkan cover."
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Cover gagal diunggah."
            );
        }
        finally
        {
            setIsUploadingCover(false);
        }
    }


    function removeLessonCover()
    {
        if (!activeLesson)
        {
            return;
        }

        updateLesson({
            coverFileSlug: undefined,
        });

        setStatus(
            "Cover dihapus dari draf. Simpan perubahan untuk menerapkannya."
        );
    }

    // ==========================================
    // LOADING
    // ==========================================
    if (!isContentLoaded)
        {
            return (
                <main className="admin-page admin-materi-page">
                    <div className="container admin-shell admin-materi-shell">
                        <div className="admin-materi-loading">
                            <span className="admin-materi-loading-spinner" />

                            <p>
                                Loading materi...
                            </p>
                        </div>
                    </div>
                </main>
            );
        }

        // ==========================================
        // PAGE
        // ==========================================
    return (
        <main className="admin-page admin-materi-page">

            <div className="container admin-shell admin-materi-shell">


                {/* ======================================
                    MATERI HERO
                ====================================== */}

                <section className="admin-materi-hero">

                    <div className="admin-materi-hero-main">

                        <div className="admin-materi-hero-copy">

                            <span className="admin-materi-eyebrow">
                                CCS EDU / LEARNING CONTENT MANAGEMENT
                            </span>

                            <h1>
                                Kelola Materi Pembelajaran
                            </h1>

                            <p>
                                Kelola identitas, publikasi, Content Block,
                                interaksi, dan media pembelajaran CCS Edu.
                            </p>
                        </div>


                        <div className="admin-materi-hero-actions">

                            <button
                                type="button"
                                className="admin-materi-add-button"
                                onClick={addLesson}
                            >
                                <span>+</span>
                                Tambah Materi
                            </button>

                        </div>

                    </div>


                    <div className="admin-materi-hero-stats">

                        <div className="admin-materi-stat-icon">

                            <svg viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 18.5z"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                />

                                <path
                                    d="M5 17.5A1.5 1.5 0 0 1 6.5 16H19"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                />
                            </svg>

                        </div>


                        <div className="admin-materi-stat-copy">

                            <small>
                                Materi Tersedia
                            </small>

                            <strong>
                                {lessons.length}
                            </strong>

                        </div>

                    </div>

                </section>


                {/* ======================================
                    MATERIAL WORKSPACE
                ====================================== */}

                <section className="admin-materi-layout">


                    <MateriList
                        materials={lessons}
                        selectedSlug={selectedLessonSlug}
                        onSelect={setSelectedLessonSlug}
                    />


                    <div className="admin-materi-main">

                        {activeLesson ? (
                            <>

                                {/* ======================================
                                    ACTIVE MATERIAL HEADING
                                ====================================== */}

                                <div className="admin-materi-heading">

                                    <div className="admin-materi-heading-copy">

                                        <span>
                                            MATERI {String(
                                                activeLesson.number
                                            ).padStart(2, "0")}
                                            {" "}· {activeLesson.category}
                                        </span>

                                        <h2>
                                            {activeLesson.title}
                                        </h2>

                                        <p>
                                            Kelola informasi dan susunan
                                            pembelajaran untuk materi ini.
                                        </p>

                                    </div>


                                    <button
                                        type="button"
                                        className="admin-materi-delete-button"
                                        onClick={requestDeleteLesson}
                                        aria-haspopup="dialog"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>

                                        Hapus Materi
                                    </button>

                                </div>


                                {/* ======================================
                                    MAIN EDITOR
                                ====================================== */}

                                <div className="admin-materi-editor-card">


                                    {/* EDITOR TOPLINE */}

                                    <div className="admin-materi-editor-topline">

                                        <span className="admin-materi-editor-number">
                                            {String(
                                                activeLesson.number
                                            ).padStart(2, "0")}
                                        </span>

                                        <div>
                                            <strong>
                                                Material Content Builder
                                            </strong>

                                            <small>
                                                Informasi materi dan urutan Content Block
                                            </small>
                                        </div>

                                    </div>


                                    <div className="admin-materi-editor-body">


                                        {/* ======================================
                                            SECTION 01 — INFORMATION
                                        ====================================== */}

                                        <section className="admin-materi-section">

                                            <div className="admin-materi-section-heading">

                                                <div>
                                                    <h3>
                                                        Identitas Materi
                                                    </h3>

                                                    <p>
                                                        Informasi dasar yang
                                                        digunakan untuk mengenali
                                                        dan menampilkan materi.
                                                    </p>
                                                </div>

                                            </div>

                                            <MateriForm
                                                material={activeLesson}
                                                onChange={updateLesson}
                                            />

                                            <MateriCoverEditor
                                                coverFileSlug={activeLesson.coverFileSlug}
                                                isUploading={isUploadingCover}
                                                onUpload={(file) =>
                                                    void uploadLessonCover(file)
                                                }
                                                onRemove={removeLessonCover}
                                            />
                                        </section>
    
                                        {/* ======================================
                                            SECTION 02 — CONTENT BUILDER
                                        ====================================== */}

                                        <section className="admin-materi-section">

                                           <ContentBlockEditor
                                                key={activeLesson.slug}
                                                slides={getLessonSlides(activeLesson)}
                                                onChange={updateLessonSlides}
                                                onUploadMedia={uploadSlideToolMedia}
                                                onRemoveMedia={removeSlideToolMedia}
                                            />
                                        </section>

                                        {/* ======================================
                                            SAVE FOOTER
                                        ====================================== */}

                                        <div className="admin-materi-editor-footer">
                                            <div className="admin-materi-slide-progress">
                                                <small>
                                                    {getLessonSlides(activeLesson).length} Slide dalam Materi
                                                </small>
                                            </div>

                                            <button
                                                type="button"
                                                className="admin-materi-save-button"
                                                onClick={() => void save()}
                                            >
                                                {activeLesson.status === "draft"
                                                    ? "Simpan Draft"
                                                    : "Simpan Perubahan"
                                                }
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="admin-materi-empty-state">

                                <span className="admin-materi-empty-icon">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                    >
                                        <path
                                            d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 18.5z"
                                            stroke="currentColor"
                                            strokeWidth="1.6"
                                        />

                                        <path
                                            d="M9 9h7M9 13h7"
                                            stroke="currentColor"
                                            strokeWidth="1.6"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </span>

                                <span className="admin-materi-eyebrow">
                                    LEARNING CONTENT
                                </span>

                                <h2>
                                    Belum Ada Materi Dipilih
                                </h2>

                                <p>
                                    Pilih salah satu materi dari Daftar Materi
                                    untuk mulai mengelola kontennya.
                                </p>

                                <button
                                    type="button"
                                    className="admin-materi-add-button"
                                    onClick={addLesson}
                                >
                                    + Tambah Materi
                                </button>

                            </div>
                        )}

                    </div>

                </section>


                {/* STATUS */}
                {status && (
                    <div
                        className="admin-toast"
                        role="status"
                    >
                        {status}
                    </div>
                )}

                {/* ======================================
                    DELETE MATERIAL CONFIRMATION
                ====================================== */}

                {isDeleteModalOpen && activeLesson && (
                    <div
                        className="admin-materi-delete-modal-backdrop"
                        role="presentation"
                        onClick={(event) =>
                        {
                            if (event.target === event.currentTarget)
                            {
                                setIsDeleteModalOpen(false);
                            }
                        }}
                    >

                        <section
                            className="admin-materi-delete-modal"
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="admin-materi-delete-title"
                            aria-describedby="admin-materi-delete-description"
                        >

                            {/* MODAL HEADER */}

                            <div className="admin-materi-delete-modal-header">

                                <div className="admin-materi-delete-warning-icon">

                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M12 8v5m0 3.5h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>

                                </div>


                                <button
                                    type="button"
                                    className="admin-materi-delete-modal-close"
                                    aria-label="Tutup dialog"
                                    onClick={() =>
                                        setIsDeleteModalOpen(false)
                                    }
                                >
                                    ×
                                </button>

                            </div>


                            {/* MODAL CONTENT */}

                            <div className="admin-materi-delete-modal-content">

                                <span className="admin-materi-delete-modal-eyebrow">
                                    MATERIAL MANAGEMENT
                                </span>

                                <h2 id="admin-materi-delete-title">
                                    Hapus Materi?
                                </h2>

                                <p id="admin-materi-delete-description">
                                    Pastikan materi yang dipilih sudah benar.
                                </p>


                                {/* MATERIAL PREVIEW */}

                                <div className="admin-materi-delete-preview">

                                    <span className="admin-materi-delete-preview-number">
                                        {String(activeLesson.number).padStart(2, "0")}
                                    </span>


                                    <div className="admin-materi-delete-preview-copy">

                                        <strong>
                                            {activeLesson.title}
                                        </strong>

                                        <small>
                                            {activeLesson.category}
                                            {" · "}
                                            {activeLesson.duration}
                                        </small>

                                    </div>

                                </div>


                                {/* WARNING */}

                                <div className="admin-materi-delete-notice">

                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            cx="12"
                                            cy="12"
                                            r="9"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        />

                                        <path
                                            d="M12 11v5m0-8h.01"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                    </svg>


                                    <p>
                                        Seluruh Slide dan tools milik materi ini
                                        akan ikut dihapus dari draf. Perubahan
                                        permanen diterapkan setelah kamu menyimpan.
                                    </p>

                                </div>

                            </div>


                            {/* MODAL ACTIONS */}

                            <div className="admin-materi-delete-modal-footer">

                                <button
                                    type="button"
                                    className="admin-materi-delete-cancel"
                                    onClick={() =>
                                        setIsDeleteModalOpen(false)
                                    }
                                >
                                    Batal
                                </button>


                                <button
                                    type="button"
                                    className="admin-materi-delete-confirm"
                                    onClick={deleteLesson}
                                >

                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>

                                    Hapus Materi

                                </button>

                            </div>
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
}
