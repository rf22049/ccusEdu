
"use client";

import Link from "next/link";

import {
    useEffect,
    useState,
    type SetStateAction,
} from "react";

import SiteSelect from "@/components/site-select";

import ModulList from "./modul-list";
import ModulSampul from "./modul-sampul";

import {
    deleteResourceFile,
    getResourceFile,
    saveResourceFile,
    type ResourceFile,
} from "@/lib/resource-files";

import {
    type DownloadableMaterial,
    type ResourceCategory,
    type ResourceFormat,
    type SiteContent,
} from "@/lib/site-content";

import {
    saveSiteContent,
    useSiteContent,
    useSiteContentLoaded,
} from "@/lib/use-site-content";

function getModuleCoverSlug(slug: string)
{
    return `cover-${slug}`.slice(0, 120);
}

const MAX_FILE_SIZE = 100 * 1024 * 1024;

const MAX_COVER_FILE_SIZE = 15 * 1024 * 1024;

function formatFileSize(bytes: number)
{
    if (bytes < 1024)
    {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024)
    {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}


export default function ModulUpload()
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


    const resources = content.resources;

    const [selectedResourceSlug, setSelectedResourceSlug] =
        useState("");

    const [storedFiles, setStoredFiles] =
        useState<Record<string, ResourceFile | null>>({});

    const [status, setStatusValue] = useState("");

    const [statusTone, setStatusTone] =
        useState<"info" | "success" | "error">("info");

    function setStatus(
        message: string,
        tone: "info" | "success" | "error" = "info"
    )
    {
        setStatusValue(message);
        setStatusTone(tone);
    }

    const [isUploading, setIsUploading] = useState(false);
    const [isUploadingCover, setIsUploadingCover] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteTargets, setDeleteTargets] = useState<string[]>([]);


    // ==========================================
    // SELECTED RESOURCE
    // ==========================================

    useEffect(() =>
    {
        if (resources.length === 0)
        {
            setSelectedResourceSlug("");
            return;
        }

        const selectedExists = resources.some(
            (resource) => resource.slug === selectedResourceSlug
        );

        if (!selectedExists)
        {
            setSelectedResourceSlug(resources[0].slug);
        }
    }, [resources, selectedResourceSlug]);


    const resourceIndex = resources.findIndex(
        (resource) => resource.slug === selectedResourceSlug
    );

    const activeResource = resources[resourceIndex];

    const activeResourceSlug = activeResource?.slug;

    const activeStoredFile = activeResourceSlug
        ? storedFiles[activeResourceSlug]
        : undefined;

    const activeFileName =
        activeStoredFile?.name
        ?? activeResource?.filename
        ?? "";

    const hasActiveFile = Boolean(activeFileName);

    const hasPendingChanges = draftContent !== null;


    // ==========================================
    // STATISTICS
    // ==========================================

    const pdfCount = resources.filter(
        (resource) => resource.format === "pdf"
    ).length;

    const pptCount = resources.filter(
        (resource) => resource.format === "ppt"
    ).length;

    const videoCount = resources.filter(
        (resource) => resource.format === "mp4"
    ).length;


    // ==========================================
    // LOAD STORED FILE INFORMATION
    // ==========================================
    useEffect(() =>
    {
        let cancelled = false;

        if (!isContentLoaded || !activeResourceSlug)
        {
            return;
        }

        getResourceFile(activeResourceSlug)
            .then((file) =>
            {
                if (!cancelled)
                {
                    setStoredFiles((current) => ({
                        ...current,
                        [activeResourceSlug]: file ?? null,
                    }));
                }
            })
            .catch((error: unknown) =>
            {
                if (!cancelled)
                {
                    setStatus(
                        error instanceof Error
                            ? error.message
                            : "Berkas tidak dapat dibaca.",
                        "error"
                    );
                }
            });

        return () =>
        {
            cancelled = true;
        };
    }, [activeResourceSlug, isContentLoaded]);

    // ==========================================
    // SAVE MODULE METADATA
    // ==========================================

    async function save()
    {
        if (!hasPendingChanges || isSaving)
        {
            return;
        }

        setIsSaving(true);

        try
        {
            await saveSiteContent(content);

            setDraftContent(null);

            setStatus(
                "Perubahan modul berhasil disimpan."
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Perubahan modul gagal disimpan."
            );
        }
        finally
        {
            setIsSaving(false);
        }
    }


    // ==========================================
    // ADD MODULE
    // ==========================================

    function addResource()
    {
        const slug = `resource-${window.crypto.randomUUID()}`;

        const resource: DownloadableMaterial = {
            slug,
            title: "Modul Baru",
            description: "",
            category: "modul",
            format: "pdf",
            topics: "",
            filename: "",
        };

        setContent((current) => ({
            ...current,
            resources: [
                ...current.resources,
                resource,
            ],
        }));

        setSelectedResourceSlug(slug);

        setStatus(
            "Modul baru ditambahkan. Lengkapi informasi dan unggah berkasnya."
        );
    }


    // ==========================================
    // UPDATE MODULE METADATA
    // ==========================================

    function updateActiveResource(
        patch: Partial<DownloadableMaterial>
    )
    {
        if (!activeResource)
        {
            return;
        }

        setContent((current) => ({
            ...current,
            resources: current.resources.map(
                (resource, index) =>
                    index === resourceIndex
                        ? {
                            ...resource,
                            ...patch,
                        }
                        : resource
            ),
        }));
    }


    // ==========================================
    // UPLOAD MODULE FILE
    // ==========================================
    async function uploadResource(file: File)
    {
        if (!activeResource || isUploading)
        {
            return;
        }

        const expectedExtensions =
            activeResource.format === "ppt"
                ? [".ppt", ".pptx"]
                : [`.${activeResource.format}`];

        const isValidExtension = expectedExtensions.some(
            (extension) =>
                file.name.toLowerCase().endsWith(extension)
        );

        if (!isValidExtension)
        {
            setStatus(
                `Format berkas harus ${activeResource.format.toUpperCase()}.`,
                "error"
            );

            return;
        }

        if (file.size < 1)
        {
            setStatus(
                "Berkas tidak boleh kosong.",
                "error"
            );

            return;
        }

        if (file.size > MAX_FILE_SIZE)
        {
            setStatus(
                "Ukuran berkas melebihi batas. Maksimal 100 MB.",
                "error"
            );

            return;
        }

        setIsUploading(true);

        try
        {
            await saveResourceFile(
                activeResource.slug,
                file
            );

            const uploadedFile: ResourceFile = {
                slug: activeResource.slug,
                name: file.name,
                type: file.type || "application/octet-stream",
                size: file.size,
                updatedAt: Date.now(),
                url: `/api/resources/${encodeURIComponent(activeResource.slug)}`,
            };

            setStoredFiles((current) => ({
                ...current,
                [activeResource.slug]: uploadedFile,
            }));

            setContent((current) => ({
                ...current,
                resources: current.resources.map(
                    (resource, index) =>
                        index === resourceIndex
                            ? {
                                ...resource,
                                filename: file.name,
                            }
                            : resource
                ),
            }));

            setStatus(
                `Berkas ${file.name} berhasil diunggah. Simpan Modul untuk memperbarui katalog.`,
                "success"
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Berkas tidak dapat disimpan.",
                "error"
            );
        }
        finally
        {
            setIsUploading(false);
        }
    }

    async function uploadCover(file: File)
    {
        if (!activeResource || isUploadingCover)
        {
            return;
        }

        const allowedExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
        ];

        const isValidExtension = allowedExtensions.some(
            (extension) => file.name.toLowerCase().endsWith(extension)
        );

        if (!isValidExtension)
        {
            setStatus("Sampul harus berupa JPG, PNG, atau WEBP.");
            return;
        }

        if (file.size < 1)
        {
            setStatus(
                "Sampul tidak boleh kosong.",
                "error"
            );

            return;
        }

        if (file.size > MAX_COVER_FILE_SIZE)
        {
            setStatus(
                "Ukuran sampul melebihi batas. Maksimal 15 MB.",
                "error"
            );

            return;
        }

        setIsUploadingCover(true);

        try
        {
            const coverSlug = getModuleCoverSlug(activeResource.slug);

            await saveResourceFile(coverSlug, file);

            const coverImage = `/api/resources/${encodeURIComponent(coverSlug)}?inline=1`;

            updateActiveResource({
                coverImage,
            });

            setStatus(
                "Sampul berhasil diunggah. Simpan Modul untuk menerapkannya.",
                "success"
            );
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Sampul tidak dapat diunggah."
            );
        }
        finally
        {
            setIsUploadingCover(false);
        }
    }

    // ==========================================
    // DELETE MODULE
    // ==========================================

    function requestDeleteResources(slugs: string[])
    {
        const validSlugs = slugs.filter((slug) =>
            resources.some((resource) => resource.slug === slug)
        );

        if (validSlugs.length === 0)
        {
            return;
        }

        setDeleteTargets(Array.from(new Set(validSlugs)));
    }


    async function confirmDeleteResources()
    {
        if (isDeleting || deleteTargets.length === 0)
        {
            return;
        }

        const targets = resources.filter((resource) =>
            deleteTargets.includes(resource.slug)
        );

        if (targets.length === 0)
        {
            setDeleteTargets([]);
            return;
        }

        setIsDeleting(true);

        const deletedSlugs = new Set(
            targets.map((resource) => resource.slug)
        );

        const nextResources = resources.filter(
            (resource) => !deletedSlugs.has(resource.slug)
        );

        const nextContent = {
            ...content,
            resources: nextResources,
        };

        try
        {
            await saveSiteContent(nextContent);

            setDraftContent(null);

            const currentIndex = resources.findIndex(
                (resource) => resource.slug === selectedResourceSlug
            );

            const nextIndex = Math.max(0, currentIndex - 1);

            setSelectedResourceSlug(
                nextResources[nextIndex]?.slug
                ?? nextResources[0]?.slug
                ?? ""
            );

            setStoredFiles((current) =>
            {
                const next = { ...current };

                deletedSlugs.forEach((slug) =>
                {
                    delete next[slug];
                });

                return next;
            });
        }
        catch (error)
        {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Modul tidak dapat dihapus."
            );

            setIsDeleting(false);
            return;
        }

        const fileDeletionResults = await Promise.allSettled(
            targets.flatMap((resource) => [
                deleteResourceFile(resource.slug),
                deleteResourceFile(getModuleCoverSlug(resource.slug)),
            ])
        );

        const hasFailedFileDeletion = fileDeletionResults.some(
            (result) => result.status === "rejected"
        );

        setDeleteTargets([]);

        setStatus(
            hasFailedFileDeletion
                ? "Metadata modul sudah dihapus, tetapi sebagian file gagal dibersihkan dari penyimpanan."
                : `${targets.length} modul dan berkasnya berhasil dihapus.`
        );

        setIsDeleting(false);
    }


    // ==========================================
    // LOADING
    // ==========================================

    if (!isContentLoaded)
    {
        return (
            <main className="admin-page admin-modul-page">
                <div className="container admin-shell admin-modul-shell">
                    <div className="admin-modul-loading">
                        <span className="admin-modul-loading-spinner" />

                        <p>
                            Loading library...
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
        <main className="admin-page admin-modul-page">

            <div className="container admin-shell admin-modul-shell">


                {/* ======================================
                    HEADER
                ====================================== */}
                <section className="admin-modul-hero">

                    <div className="admin-modul-hero-top">

                        <div className="admin-modul-intro">

                            <span className="admin-modul-eyebrow">
                                CCS EDU / CONTENT MANAGEMENT
                            </span>

                            <h1>
                                Library & Modul
                            </h1>

                            <p>
                                Pusat pengelolaan modul pembelajaran,
                                infografik, dan media edukasi CCS Edu.
                            </p>
                        </div>


                        <div className="admin-modul-header-actions">
                            <button
                                type="button"
                                className="admin-modul-add-button"
                                onClick={addResource}
                            >
                                <span>+</span>
                                Tambah Modul
                            </button>

                        </div>

                    </div>


                    <div className="admin-modul-stats">

                        <div className="admin-modul-stat">
                            <span className="admin-modul-stat-icon">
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
                            </span>

                            <span>
                                <small>Total Berkas</small>
                                <strong>{resources.length}</strong>
                            </span>
                        </div>


                        <div className="admin-modul-stat">
                            <span className="admin-modul-stat-icon is-pdf">
                                PDF
                            </span>

                            <span>
                                <small>Dokumen PDF</small>
                                <strong>{pdfCount}</strong>
                            </span>
                        </div>


                        <div className="admin-modul-stat">
                            <span className="admin-modul-stat-icon is-ppt">
                                PPT
                            </span>

                            <span>
                                <small>Presentasi</small>
                                <strong>{pptCount}</strong>
                            </span>
                        </div>


                        <div className="admin-modul-stat">
                            <span className="admin-modul-stat-icon is-mp4">
                                MP4
                            </span>

                            <span>
                                <small>Video Edukasi</small>
                                <strong>{videoCount}</strong>
                            </span>
                        </div>

                    </div>

                </section>


                {/* ======================================
                    WORKSPACE
                ====================================== */}

                <section className="admin-modul-workspace">

                    <ModulList
                        resources={resources}
                        selectedSlug={selectedResourceSlug}
                        onSelect={setSelectedResourceSlug}
                        onRequestDelete={requestDeleteResources}
                    />


                    <div className="admin-modul-main">

                        {activeResource ? (
                            <>

                                {/* EDITOR HEADER */}

                                <div className="admin-modul-editor-heading">

                                    <div>
                                        <span className="admin-modul-eyebrow">
                                            RESOURCE MANAGEMENT
                                        </span>

                                        <h2>
                                            Detail Modul
                                        </h2>

                                        <p>
                                            Kelola informasi dan publikasi berkas.
                                        </p>
                                    </div>
                                </div>


                                <div className="admin-modul-editor-grid">

                                    {/* ======================================
                                        MAIN FORM
                                    ====================================== */}

                                    <div className="admin-modul-form-column">


                                        <section className="admin-modul-panel">

                                            <div className="admin-modul-panel-heading">
                                                <span className="admin-modul-panel-number">
                                                    01
                                                </span>

                                                <div>
                                                    <h3>Informasi Publikasi</h3>

                                                    <p>
                                                        Informasi yang akan ditampilkan
                                                        pada katalog modul.
                                                    </p>
                                                </div>
                                            </div>


                                            <div className="admin-modul-form-grid">

                                                <label className="admin-modul-field admin-modul-field-full">
                                                    <span>Judul Modul</span>

                                                    <input
                                                        type="text"
                                                        placeholder="Contoh: Modul Dasar CCS 2026"
                                                        value={activeResource.title}
                                                        onChange={(event) =>
                                                            updateActiveResource({
                                                                title: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </label>


                                                <label className="admin-modul-field admin-modul-field-full">
                                                    <span>Nama Berkas</span>

                                                    <input
                                                        type="text"
                                                        placeholder="Contoh: modul-dasar-ccs.pdf"
                                                        value={activeResource.filename}
                                                        onChange={(event) =>
                                                            updateActiveResource({
                                                                filename: event.target.value,
                                                            })
                                                        }
                                                    />

                                                    <small>
                                                        Nama berkas yang digunakan
                                                        pada katalog unduhan.
                                                    </small>
                                                </label>


                                                <div className="admin-modul-field">
                                                    <span>Kategori</span>

                                                    <SiteSelect
                                                        ariaLabel="Kategori modul"
                                                        className="admin-modul-select"
                                                        value={activeResource.category}
                                                        options={[
                                                            {
                                                                value: "modul",
                                                                label: "Modul",
                                                            },
                                                            {
                                                                value: "infografik",
                                                                label: "Infografik",
                                                            },
                                                            {
                                                                value: "video",
                                                                label: "Video",
                                                            },
                                                        ]}
                                                        onChange={(category) =>
                                                            updateActiveResource({
                                                                category: category as ResourceCategory,
                                                            })
                                                        }
                                                    />
                                                </div>


                                                <div className="admin-modul-field">
                                                    <span>Format Berkas</span>

                                                    <SiteSelect
                                                        ariaLabel="Format file"
                                                        className="admin-modul-select"
                                                        value={activeResource.format}
                                                        options={[
                                                            {
                                                                value: "pdf",
                                                                label: "PDF Document",
                                                            },
                                                            {
                                                                value: "ppt",
                                                                label: "PowerPoint",
                                                            },
                                                            {
                                                                value: "mp4",
                                                                label: "Video MP4",
                                                            },
                                                        ]}
                                                        onChange={(format) =>
                                                            updateActiveResource({
                                                                format: format as ResourceFormat,
                                                            })
                                                        }
                                                    />
                                                </div>


                                                <label className="admin-modul-field admin-modul-field-full">
                                                    <span>Deskripsi Modul</span>

                                                    <textarea
                                                        rows={5}
                                                        placeholder="Tuliskan deskripsi singkat mengenai isi dan tujuan modul..."
                                                        value={activeResource.description}
                                                        onChange={(event) =>
                                                            updateActiveResource({
                                                                description: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </label>


                                                <label className="admin-modul-field admin-modul-field-full">
                                                    <span>Kata Kunci / Topik</span>

                                                    <input
                                                        type="text"
                                                        placeholder="CCS, carbon capture, storage..."
                                                        value={activeResource.topics}
                                                        onChange={(event) =>
                                                            updateActiveResource({
                                                                topics: event.target.value,
                                                            })
                                                        }
                                                    />

                                                    <small>
                                                        Pisahkan setiap topik
                                                        dengan tanda koma.
                                                    </small>
                                                </label>

                                            </div>

                                        </section>


                                        {/* ======================================
                                            UPLOAD PANEL
                                        ====================================== */}

                                        <section className="admin-modul-panel">

                                            <div className="admin-modul-panel-heading">
                                                <span className="admin-modul-panel-number">
                                                    02
                                                </span>

                                                <div>
                                                    <h3>Upload Berkas</h3>

                                                    <p>
                                                        Unggah file yang akan
                                                        tersedia bagi pengunjung.
                                                    </p>
                                                </div>
                                            </div>
                                         
                                            {hasActiveFile ? (
                                                <div className="admin-modul-uploaded-file">

                                                    <span
                                                        className={`admin-modul-uploaded-file-icon is-${activeResource.format}`}
                                                    >
                                                        {activeResource.format.toUpperCase()}
                                                    </span>


                                                    <div className="admin-modul-uploaded-file-copy">

                                                        <strong>
                                                            {activeFileName}
                                                        </strong>

                                                        <small>
                                                            {activeStoredFile
                                                                ? formatFileSize(activeStoredFile.size)
                                                                : "File terdaftar pada katalog"}
                                                        </small>

                                                        <span>
                                                            File tersedia
                                                        </span>

                                                    </div>


                                                    <label className="admin-modul-replace-file">

                                                        <input
                                                            type="file"
                                                            accept={
                                                                activeResource.format === "ppt"
                                                                    ? ".ppt,.pptx"
                                                                    : `.${activeResource.format}`
                                                            }
                                                            disabled={isUploading}
                                                            onChange={(event) =>
                                                            {
                                                                const file =
                                                                    event.currentTarget.files?.[0];

                                                                if (file)
                                                                {
                                                                    void uploadResource(file);
                                                                }

                                                                event.currentTarget.value = "";
                                                            }}
                                                        />

                                                        <span>
                                                            {isUploading
                                                                ? "Mengunggah..."
                                                                : "Ganti File"}
                                                        </span>

                                                    </label>

                                                </div>
                                            ) : (
                                                <label className="admin-modul-upload-zone">

                                                    <input
                                                        type="file"
                                                        className="admin-modul-file-input"
                                                        accept={
                                                            activeResource.format === "ppt"
                                                                ? ".ppt,.pptx"
                                                                : `.${activeResource.format}`
                                                        }
                                                        disabled={isUploading}
                                                        onChange={(event) =>
                                                        {
                                                            const file =
                                                                event.currentTarget.files?.[0];

                                                            if (file)
                                                            {
                                                                void uploadResource(file);
                                                            }

                                                            event.currentTarget.value = "";
                                                        }}
                                                    />


                                                    <span className="admin-modul-upload-icon">
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            aria-hidden="true"
                                                        >
                                                            <path
                                                                d="M12 16V4m0 0L7 9m5-5 5 5"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            />

                                                            <path
                                                                d="M5 14.5v3A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-3"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                    </span>

                                                    <strong>
                                                        {isUploading
                                                            ? "Mengunggah berkas..."
                                                            : "Pilih Berkas dari Perangkat"}
                                                    </strong>


                                                    <span className="admin-modul-upload-description">
                                                        {activeResource.format === "ppt"
                                                            ? "Format .PPT dan .PPTX"
                                                            : `Format .${activeResource.format.toUpperCase()}`}
                                                        {" · Maksimal 100 MB"}
                                                    </span>


                                                    <span className="admin-modul-upload-action">
                                                        {isUploading
                                                            ? "Please wait..."
                                                            : "Browse File"}
                                                    </span>

                                                </label>
                                            )}



                                            <div className="admin-modul-upload-note">
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <circle
                                                        cx="12"
                                                        cy="12"
                                                        r="9"
                                                        stroke="currentColor"
                                                        strokeWidth="1.6"
                                                    />

                                                    <path
                                                        d="M12 11v5m0-8v.1"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>

                                                <span>
                                                    File yang diunggah disimpan
                                                    di penyimpanan server dan dapat
                                                    diakses oleh pengunjung setelah
                                                    metadata modul disimpan.
                                                </span>
                                            </div>

                                        </section>


                                        {/* SAVE FOOTER */}

                                        <div className="admin-modul-savebar">

                                            <div>
                                                <span className={
                                                    hasPendingChanges
                                                        ? "admin-modul-save-indicator is-pending"
                                                        : "admin-modul-save-indicator"
                                                } />

                                                <span>
                                                    {hasPendingChanges
                                                        ? "Ada perubahan yang belum disimpan."
                                                        : "Semua perubahan tersimpan."}
                                                </span>
                                            </div>


                                            <button
                                                type="button"
                                                className="admin-modul-save-button"
                                                onClick={() => void save()}
                                                disabled={
                                                    !hasPendingChanges ||
                                                    isSaving ||
                                                    isUploading ||
                                                    isUploadingCover
                                                }
                                            >
                                                {isSaving
                                                    ? "Menyimpan..."
                                                    : "Simpan Modul"}
                                            </button>

                                        </div>

                                    </div>


                                    {/* ======================================
                                        SIDE PREVIEW
                                    ====================================== */}

                                    <aside className="admin-modul-side-column">

                                        <ModulSampul
                                            resource={activeResource}
                                            isUploadingCover={isUploadingCover}
                                            onUploadCover={(file) => void uploadCover(file)}
                                        />


                                        <div className="admin-modul-guideline">

                                            <span className="admin-modul-guideline-icon">
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <path
                                                        d="M12 3 4 6v5c0 5 3.2 8 8 10 4.8-2 8-5 8-10V6l-8-3Z"
                                                        stroke="currentColor"
                                                        strokeWidth="1.7"
                                                        strokeLinejoin="round"
                                                    />

                                                    <path
                                                        d="m8.5 12 2.3 2.3 4.7-4.8"
                                                        stroke="currentColor"
                                                        strokeWidth="1.7"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </span>

                                            <strong>
                                                Panduan Publikasi
                                            </strong>

                                            <p>
                                                Gunakan judul yang jelas,
                                                deskripsi singkat, kategori
                                                yang sesuai, dan topik yang
                                                relevan agar pengunjung mudah
                                                menemukan berkas.
                                            </p>

                                        </div>

                                    </aside>

                                </div>

                            </>
                        ) : (
                            <div className="admin-modul-empty-state">

                                <span className="admin-modul-empty-icon">
                                    <svg viewBox="0 0 24 24" fill="none">
                                        <path
                                            d="M7 3.75h7l5 5V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.75a2 2 0 0 1 2-2Z"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinejoin="round"
                                        />

                                        <path
                                            d="M14 3.75v5h5M8 14h8m-8 3h5"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </span>


                                <span className="admin-modul-eyebrow">
                                    RESOURCE LIBRARY
                                </span>

                                <h2>
                                    Belum Ada Modul Dipilih
                                </h2>

                                <p>
                                    Pilih berkas dari Pustaka File
                                    atau tambahkan modul baru untuk
                                    memulai pengelolaan.
                                </p>

                                <button
                                    type="button"
                                    className="admin-modul-add-button"
                                    onClick={addResource}
                                >
                                    + Tambah Modul
                                </button>

                            </div>
                        )}

                    </div>

                </section>

                {deleteTargets.length > 0 && (
                    <div className="admin-modul-modal-backdrop">

                        <section
                            className="admin-modul-delete-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="admin-modul-delete-title"
                        >

                            <div className="admin-modul-delete-modal-icon">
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
                            </div>


                            <span className="admin-modul-delete-modal-eyebrow">
                                KONFIRMASI PENGHAPUSAN
                            </span>


                            <h2 id="admin-modul-delete-title">
                                Hapus Modul?
                            </h2>


                            <p>
                                Kamu akan menghapus{" "}
                                <strong>
                                    {deleteTargets.length} modul
                                </strong>{" "}
                                beserta file utama dan sampulnya dari pustaka.
                                Tindakan ini tidak dapat dibatalkan.
                            </p>


                            <div className="admin-modul-delete-modal-list">
                                {resources
                                    .filter((resource) =>
                                        deleteTargets.includes(resource.slug)
                                    )
                                    .map((resource) => (
                                        <div key={resource.slug}>
                                            <span>
                                                {resource.title || "Tanpa Judul"}
                                            </span>

                                            <small>
                                                {resource.filename || "File belum tersedia"}
                                            </small>
                                        </div>
                                    ))}
                            </div>


                            <div className="admin-modul-delete-modal-actions">

                                <button
                                    type="button"
                                    className="admin-modul-modal-cancel"
                                    onClick={() => setDeleteTargets([])}
                                    disabled={isDeleting}
                                >
                                    Batal
                                </button>


                                <button
                                    type="button"
                                    className="admin-modul-modal-confirm"
                                    onClick={() => void confirmDeleteResources()}
                                    disabled={isDeleting}
                                >
                                    {isDeleting
                                        ? "Menghapus..."
                                        : "Ya, Hapus Modul"}
                                </button>

                            </div>

                        </section>

                    </div>
                )}


                {/* ======================================
                    STATUS
                ====================================== */}

                {status && (
                    <div
                        className={`admin-modul-toast is-${statusTone}`}
                        role={statusTone === "error" ? "alert" : "status"}
                    >
                        <span className="admin-modul-toast-dot" />
                        {status}
                    </div>
                )}

            </div>

        </main>
    );
}
