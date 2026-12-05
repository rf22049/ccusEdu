
"use client";

import {
    useEffect,
    useState,
    type DragEvent,
} from "react";

import type {
    EditableLessonSlide,
    SlideTextAlignment,
    SlideTool,
} from "@/lib/materials";

import SiteSelect from "@/components/site-select";

import {
    getInteractionDefinition,
    getInteractionDefaults,
} from "@/lib/interactions/registry";

import InteractionEditor from "@/components/interactions/interaction-editor";


type ToolKind = SlideTool["type"];


type ContentBlockEditorProps = {
    slides: EditableLessonSlide[];

    onChange: (slides: EditableLessonSlide[]) => void;

    onUploadMedia: (
        slideId: string,
        toolId: string,
        kind: "image" | "video",
        file: File
    ) => Promise<void>;

    onRemoveMedia: (
        slideId: string,
        toolId: string
    ) => void;
};


const MAX_TOOLS = 20;

const INTERACTION_OPTIONS = [
    { value: "click-explore", label: "Click to Explore" },
] as const;

const TEACHER_COCO_IMAGE =
    "/assets/coco_game_education/Teacher_Coco.png";


function SlideToolButtonIcon({
    type,
}: {
    type: ToolKind;
})
{
    return (
        <span
            className="admin-materi-tool-button-icon"
            aria-hidden="true"
        >

            {type === "coco_dialogue" ? (
                <img
                    src={TEACHER_COCO_IMAGE}
                    alt=""
                />
            ) : (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >

                    {type === "text" && (
                        <>
                            <rect
                                x="4"
                                y="3.5"
                                width="16"
                                height="17"
                                rx="2.5"
                            />

                            <path
                                d="M8 8h8M8 12h8M8 16h5"
                            />
                        </>
                    )}


                    {type === "image" && (
                        <>
                            <rect
                                x="3.5"
                                y="4.5"
                                width="17"
                                height="15"
                                rx="2.2"
                            />

                            <circle
                                cx="9"
                                cy="9"
                                r="1.8"
                            />

                            <path
                                d="m4.5 17 5-5 3.2 3 3.2-4 3.6 6"
                            />
                        </>
                    )}


                    {type === "video" && (
                        <>
                            <rect
                                x="3.5"
                                y="5"
                                width="17"
                                height="14"
                                rx="2.5"
                            />

                            <path
                                d="m10 9 5 3-5 3z"
                                fill="currentColor"
                                stroke="none"
                            />
                        </>
                    )}


                    {type === "interaction" && (
                        <>
                            <path
                                d="M7 3.5v12.2l3.3-3.1 2.1 5.1 2.4-1-2.1-5.1H18L7 3.5Z"
                            />

                            <path
                                d="M18.5 4v3M17 5.5h3"
                            />
                        </>
                    )}

                </svg>
            )}

        </span>
    );
}

function createId()
{
    return crypto.randomUUID();
}


function getToolLabel(tool: SlideTool)
{
    switch (tool.type)
    {
        case "text":
            return "Text";

        case "image":
            return "Image";

        case "video":
            return "Video";

        case "interaction":
            return "Interaction";

        case "coco_dialogue":
            return "Teacher Coco";
    }
}


function getToolDescription(tool: SlideTool)
{
    switch (tool.type)
    {
        case "text":
            return tool.content.trim().slice(0, 65)
                || "Belum ada teks";

        case "image":
            return tool.caption || "Gambar pendukung";

        case "video":
            return tool.caption || "Video pembelajaran";

        case "interaction":
            return tool.title || "Aktivitas interaktif";

        case "coco_dialogue":
            return tool.dialogue.trim().slice(0, 65)
                || "Dialog belum diisi";
    }
}


function SlideMediaPicker({
    kind,
    fileSlug,
    isUploading,
    onUpload,
    onRemove,
}: {
    kind: "image" | "video";
    fileSlug?: string;
    isUploading: boolean;
    onUpload: (file: File) => void;
    onRemove: () => void;
})
{
    const accept = kind === "image"
        ? ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        : ".mp4,video/mp4";


    return (
        <div className="admin-materi-slide-media">

            <label className="admin-materi-slide-media-upload">

                <input
                    type="file"
                    accept={accept}
                    disabled={isUploading}
                    onChange={(event) =>
                    {
                        const file =
                            event.currentTarget.files?.[0];

                        if (file)
                        {
                            onUpload(file);
                        }

                        event.currentTarget.value = "";
                    }}
                />

                <span>
                    {isUploading
                        ? "Mengunggah..."
                        : fileSlug
                            ? `Ganti ${kind === "image" ? "Gambar" : "Video"}`
                            : `Upload ${kind === "image" ? "Gambar" : "Video"}`}
                </span>

            </label>


            {fileSlug && (
                <div className="admin-materi-slide-media-preview">

                    {kind === "image" ? (
                        <img
                            src={`/api/resources/${encodeURIComponent(fileSlug)}?inline=1`}
                            alt="Preview gambar slide"
                        />
                    ) : (
                        <video
                            src={`/api/resources/${encodeURIComponent(fileSlug)}?inline=1`}
                            controls
                            preload="metadata"
                        >
                            Browser tidak mendukung video.
                        </video>
                    )}


                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={onRemove}
                    >
                        Hapus Media
                    </button>

                </div>
            )}

        </div>
    );
}


export default function ContentBlockEditor({
    slides,
    onChange,
    onUploadMedia,
    onRemoveMedia,
}: ContentBlockEditorProps)
{
    const [activeSlideId, setActiveSlideId] =
        useState(slides[0]?.id ?? "");

    const [draggedToolId, setDraggedToolId] =
        useState<string | null>(null);

    const [uploadingToolId, setUploadingToolId] =
        useState<string | null>(null);

    const [isDeleteSlideModalOpen, setIsDeleteSlideModalOpen] =
        useState(false);


    const activeSlide = slides.find(
        (slide) => slide.id === activeSlideId
    );


    useEffect(() =>
    {
        if (!slides.some((slide) => slide.id === activeSlideId))
        {
            setActiveSlideId(slides[0]?.id ?? "");
        }
    }, [slides, activeSlideId]);

    useEffect(() =>
    {
        if (!isDeleteSlideModalOpen)
        {
            return;
        }

        function handleEscape(event: KeyboardEvent)
        {
            if (event.key === "Escape")
            {
                setIsDeleteSlideModalOpen(false);
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () =>
        {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [isDeleteSlideModalOpen]);


    /* =====================================================
       SLIDE MANAGEMENT
    ===================================================== */

    function addSlide()
    {
        const newSlide: EditableLessonSlide = {
            id: createId(),
            title: `Slide ${slides.length + 1}`,
            tools: [],
        };

        onChange([
            ...slides,
            newSlide,
        ]);

        setActiveSlideId(newSlide.id);
    }


    function deleteSlide()
    {
        if (!activeSlide || slides.length <= 1)
        {
            return;
        }

        const currentIndex = slides.findIndex(
            (slide) => slide.id === activeSlide.id
        );

        const nextSlides = slides.filter(
            (slide) => slide.id !== activeSlide.id
        );

        onChange(nextSlides);

        setActiveSlideId(
            nextSlides[Math.max(0, currentIndex - 1)]?.id ?? ""
        );

        setIsDeleteSlideModalOpen(false);
    }


    function updateSlideTitle(title: string)
    {
        if (!activeSlide)
        {
            return;
        }

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        title,
                    }
                    : slide
            )
        );
    }


    /* =====================================================
       TOOL MANAGEMENT
    ===================================================== */

    function addTool(type: ToolKind)
    {
        if (!activeSlide || activeSlide.tools.length >= MAX_TOOLS)
        {
            return;
        }

        let newTool: SlideTool;

        switch (type)
        {
            case "text":
                newTool = {
                    id: createId(),
                    type: "text",
                    content: "",
                };
                break;

            case "image":
                newTool = {
                    id: createId(),
                    type: "image",
                    alt: "",
                    caption: "",
                };
                break;

            case "video":
                newTool = {
                    id: createId(),
                    type: "video",
                    alt: "",
                    caption: "",
                };
                break;

            case "interaction":
            {
                const interactionType = "click-explore" as const;
                const definition = getInteractionDefinition(interactionType);

                newTool = {
                    id: createId(),
                    type: "interaction",
                    interactionType,
                    title: definition.defaultTitle,
                    instructions: definition.defaultInstructions,
                    settings: getInteractionDefaults(interactionType),
                };

                break;
            }

            case "coco_dialogue":
                newTool = {
                    id: createId(),
                    type: "coco_dialogue",
                    dialogue: "",
                    trigger: "on-slide-enter",
                };
                break;
        }

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        tools: [
                            ...slide.tools,
                            newTool,
                        ],
                    }
                    : slide
            )
        );
    }


    function updateTool(
        toolId: string,
        patch: Record<string, unknown>
    )
    {
        if (!activeSlide)
        {
            return;
        }

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        tools: slide.tools.map((tool) =>
                            tool.id === toolId
                                ? {
                                    ...tool,
                                    ...patch,
                                } as SlideTool
                                : tool
                        ),
                    }
                    : slide
            )
        );
    }


    function deleteTool(toolId: string)
    {
        if (!activeSlide)
        {
            return;
        }

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        tools: slide.tools.filter(
                            (tool) => tool.id !== toolId
                        ),
                    }
                    : slide
            )
        );
    }


    function duplicateTool(toolId: string)
    {
        if (
            !activeSlide
            || activeSlide.tools.length >= MAX_TOOLS
        )
        {
            return;
        }

        const index = activeSlide.tools.findIndex(
            (tool) => tool.id === toolId
        );

        if (index < 0)
        {
            return;
        }

        const source = activeSlide.tools[index];

        const duplicate = {
            ...source,
            id: createId(),
            ...(source.type === "interaction"
                ? {
                    settings: {
                        ...source.settings,
                    },
                }
                : {}),
        } as SlideTool;

        const nextTools = [...activeSlide.tools];

        nextTools.splice(index + 1, 0, duplicate);

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        tools: nextTools,
                    }
                    : slide
            )
        );
    }


    function moveTool(
        toolId: string,
        targetIndex: number
    )
    {
        if (!activeSlide)
        {
            return;
        }

        const currentIndex = activeSlide.tools.findIndex(
            (tool) => tool.id === toolId
        );

        if (
            currentIndex < 0
            || targetIndex < 0
            || targetIndex >= activeSlide.tools.length
            || currentIndex === targetIndex
        )
        {
            return;
        }

        const nextTools = [...activeSlide.tools];

        const [movedTool] = nextTools.splice(
            currentIndex,
            1
        );

        nextTools.splice(
            targetIndex,
            0,
            movedTool
        );

        onChange(
            slides.map((slide) =>
                slide.id === activeSlide.id
                    ? {
                        ...slide,
                        tools: nextTools,
                    }
                    : slide
            )
        );
    }


    /* =====================================================
       DRAG AND DROP — TOOLS ONLY
    ===================================================== */

    function handleDragStart(
        event: DragEvent<HTMLButtonElement>,
        toolId: string
    )
    {
        setDraggedToolId(toolId);

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", toolId);
    }


    function handleDrop(
        event: DragEvent<HTMLElement>,
        targetToolId: string
    )
    {
        event.preventDefault();

        const sourceId =
            draggedToolId
            ?? event.dataTransfer.getData("text/plain");

        if (!sourceId || sourceId === targetToolId)
        {
            setDraggedToolId(null);
            return;
        }

        const targetIndex = activeSlide?.tools.findIndex(
            (tool) => tool.id === targetToolId
        ) ?? -1;

        moveTool(sourceId, targetIndex);

        setDraggedToolId(null);
    }


    async function uploadToolMedia(
        toolId: string,
        kind: "image" | "video",
        file: File
    )
    {
        setUploadingToolId(toolId);

        try
        {
            await onUploadMedia(
                activeSlideId,
                toolId,
                kind,
                file
            );
        }
        finally
        {
            setUploadingToolId(null);
        }
    }


    /* =====================================================
       TOOL EDITOR
    ===================================================== */

    function renderToolEditor(tool: SlideTool)
    {
        if (tool.type === "text")
        {
            return (
                <div className="admin-materi-slide-tool-fields admin-materi-text-editor">

                    <label className="admin-materi-slide-tool-field">

                        <span>
                            Isi Teks
                        </span>

                        <textarea
                            rows={5}
                            value={tool.content ?? ""}
                            onChange={(event) =>
                                updateTool(tool.id, {
                                    content: event.target.value,
                                })
                            }
                            placeholder="Tuliskan penjelasan materi..."
                        />

                    </label>

                    <div className="admin-materi-text-format-toolbar">

                    {/* ALIGNMENT */}
                    <div className="admin-materi-text-format-field">

                        <span>
                            Alignment
                        </span>

                        <div className="admin-materi-select">

                            <SiteSelect
                                value={tool.align ?? "left"}
                                options={[
                                    { value: "left", label: "Kiri" },
                                    { value: "center", label: "Tengah" },
                                    { value: "right", label: "Kanan" },
                                    { value: "justify", label: "Rata kiri-kanan" },
                                ]}
                                onChange={(value) =>
                                    updateTool(tool.id, {
                                        align: value as SlideTextAlignment,
                                    })
                                }
                                ariaLabel="Alignment teks"
                            />

                        </div>

                    </div>


                    {/* FONT SIZE */}
                    <div className="admin-materi-text-format-field">

                        <span>
                            Ukuran Teks
                        </span>

                        <div className="admin-materi-font-size-control">

                            <input
                                type="number"
                                min={8}
                                max={72}
                                step={1}
                                inputMode="numeric"
                                value={tool.fontSize ?? ""}
                                placeholder="16"
                                aria-label="Ukuran teks dalam pixel"
                                onChange={(event) =>
                                {
                                    const value = event.currentTarget.value;

                                    updateTool(tool.id, {
                                        fontSize: value === ""
                                            ? undefined
                                            : Number(value),
                                    });
                                }}
                                onBlur={() =>
                                {
                                    if (tool.fontSize === undefined)
                                    {
                                        return;
                                    }

                                    updateTool(tool.id, {
                                        fontSize: Math.min(
                                            72,
                                            Math.max(
                                                8,
                                                Math.round(tool.fontSize)
                                            )
                                        ),
                                    });
                                }}
                            />

                            <span>px</span>

                        </div>

                    </div>

                    {/* TEXT FORMATTING */}
                    <div className="admin-materi-text-format-field admin-materi-text-format-style-field">

                        <span>
                            Gaya Teks
                        </span>

                        <div className="admin-materi-text-format-buttons">

                            <button
                                type="button"
                                className={tool.bold ? "is-active" : ""}
                                aria-pressed={Boolean(tool.bold)}
                                title="Bold"
                                onClick={() =>
                                    updateTool(tool.id, {
                                        bold: !tool.bold,
                                    })
                                }
                            >
                                <strong>B</strong>
                            </button>


                            <button
                                type="button"
                                className={tool.italic ? "is-active" : ""}
                                aria-pressed={Boolean(tool.italic)}
                                title="Italic"
                                onClick={() =>
                                    updateTool(tool.id, {
                                        italic: !tool.italic,
                                    })
                                }
                            >
                                <em>I</em>
                            </button>


                            <button
                                type="button"
                                className={tool.underline ? "is-active" : ""}
                                aria-pressed={Boolean(tool.underline)}
                                title="Underline"
                                onClick={() =>
                                    updateTool(tool.id, {
                                        underline: !tool.underline,
                                    })
                                }
                            >
                                <u>U</u>
                            </button>
                        </div>
                    </div>
                </div>
                    
                </div>
            );
        }

        if (
            tool.type === "image"
            || tool.type === "video"
        )
        {
            return (
                <div className="admin-materi-slide-tool-fields">

                    <SlideMediaPicker
                        kind={tool.type}
                        fileSlug={tool.fileSlug}
                        isUploading={uploadingToolId === tool.id}
                        onUpload={(file) =>
                            void uploadToolMedia(tool.id, tool.type, file)
                        }
                        onRemove={() =>
                            onRemoveMedia(activeSlideId, tool.id)
                        }
                    />

                    <label className="admin-materi-slide-tool-field">

                        <span>
                            Alt Text
                        </span>

                        <input
                            value={tool.alt}
                            onChange={(event) =>
                                updateTool(tool.id, {
                                    alt: event.target.value,
                                })
                            }
                            placeholder="Deskripsi singkat media..."
                        />

                    </label>


                    <label className="admin-materi-slide-tool-field">

                        <span>
                            Keterangan Media
                        </span>

                        <textarea
                            rows={2}
                            value={tool.caption}
                            onChange={(event) =>
                                updateTool(tool.id, {
                                    caption: event.target.value,
                                })
                            }
                            placeholder="Keterangan atau sumber media..."
                        />

                    </label>

                </div>
            );
        }


        if (tool.type === "coco_dialogue")
        {
            return (
                <div className="admin-materi-slide-tool-fields">

                    <label className="admin-materi-slide-tool-field">

                        <span>
                            Dialog Teacher Coco
                        </span>

                        <textarea
                            rows={4}
                            value={tool.dialogue}
                            onChange={(event) =>
                                updateTool(tool.id, {
                                    dialogue: event.target.value,
                                })
                            }
                            placeholder="Tuliskan kalimat yang akan disampaikan Teacher Coco..."
                        />

                    </label>


                    <div className="admin-materi-teacher-coco-preview">

                        <div className="admin-materi-teacher-coco-chat">

                            <span>
                                TEACHER COCO
                            </span>

                            <p>
                                {tool.dialogue
                                    || "Dialog Teacher Coco akan ditampilkan di sini."}
                            </p>

                        </div>


                        <img
                            src={TEACHER_COCO_IMAGE}
                            alt="Teacher Coco"
                        />

                    </div>

                </div>
            );
        }



        if (tool.type === "interaction")
        {
            return (
                <InteractionEditor
                    tool={tool}
                    onChange={(patch) =>
                        updateTool(
                            tool.id,
                            patch as Record<string, unknown>
                        )
                    }
                />
            );
        }
        return null;
    }


    return (
        <section className="admin-materi-slide-builder">


            {/* ==========================================
                BUILDER HEADER
            ========================================== */}

            <div className="admin-materi-slide-builder-heading">

                <div>
                    <span>
                        CONTENT BUILDER · SLIDE SYSTEM
                    </span>

                    <h3>
                        Struktur Pembelajaran
                    </h3>

                    <p>
                        Setiap slide memiliki judul tetap.
                        Tambahkan dan susun tools di dalamnya
                        sesuai alur pembelajaran.
                    </p>
                </div>


                <span className="admin-materi-slide-total">
                    {slides.length} Slide
                </span>

            </div>


            {/* ==========================================
                SLIDE NAVIGATION
            ========================================== */}

            <div
                className="admin-materi-slide-tabs"
                role="tablist"
                aria-label="Navigasi Slide"
            >

                {slides.map((slide, index) => (
                    <button
                        type="button"
                        role="tab"
                        key={slide.id}
                        className={
                            activeSlideId === slide.id
                                ? "admin-materi-slide-tab is-active"
                                : "admin-materi-slide-tab"
                        }
                        aria-selected={
                            activeSlideId === slide.id
                        }
                        onClick={() =>
                            setActiveSlideId(slide.id)
                        }
                    >

                        <span>
                            Slide {index + 1}
                        </span>

                        <small>
                            {slide.title || "Belum ada judul"}
                        </small>

                    </button>
                ))}


                <button
                    type="button"
                    className="admin-materi-add-slide-tab"
                    onClick={addSlide}
                >
                    <span>+</span>
                    Tambah Slide
                </button>

            </div>


            {/* ==========================================
                ACTIVE SLIDE
            ========================================== */}

            {activeSlide && (
                <div className="admin-materi-active-slide-panel">


                    {/* FIXED SLIDE TITLE */}

                    <div className="admin-materi-slide-title-panel">

                        <div className="admin-materi-slide-title-heading">

                            <div>
                                <span>
                                    SLIDE {String(
                                        slides.findIndex(
                                            (slide) => slide.id === activeSlide.id
                                        ) + 1
                                    ).padStart(2, "0")}
                                </span>

                                <h4>
                                    Identitas Slide
                                </h4>
                            </div>

                            <button
                                type="button"
                                className="admin-materi-delete-slide"
                                disabled={slides.length <= 1}
                                onClick={() =>
                                    setIsDeleteSlideModalOpen(true)
                                }
                            >
                                Hapus Slide
                            </button>

                        </div>


                        <label className="admin-materi-slide-title-field">

                            <span>
                                Judul Slide <strong>*</strong>
                            </span>

                            <input
                                required
                                maxLength={180}
                                value={activeSlide.title}
                                onChange={(event) =>
                                    updateSlideTitle(event.target.value)
                                }
                                placeholder="Contoh: Apa Itu CCUS?"
                            />

                            <small>
                                Judul selalu berada di bagian atas slide
                                dan tidak termasuk tools yang dapat dipindahkan.
                            </small>

                        </label>

                    </div>

                    {/* SLIDE CONTENT LAYOUT */}
                    <div className="admin-materi-slide-content-layout">


                        {/* TOOL SIDEBAR */}

                        <aside className="admin-materi-slide-tools-panel">

                            <div className="admin-materi-slide-tools-heading">

                                <div>
                                    <span>
                                        SLIDE CONTENT
                                    </span>

                                    <h4>
                                        Tambahkan Tools
                                    </h4>
                                </div>

                                <span>
                                    {activeSlide.tools.length} / {MAX_TOOLS}
                                </span>

                            </div>


                            <div className="admin-materi-slide-tools-actions">

                                <button
                                    type="button"
                                    disabled={activeSlide.tools.length >= MAX_TOOLS}
                                    onClick={() => addTool("text")}
                                >
                                    <SlideToolButtonIcon type="text" />
                                    Text
                                </button>


                                <button
                                    type="button"
                                    disabled={activeSlide.tools.length >= MAX_TOOLS}
                                    onClick={() => addTool("image")}
                                >
                                    <SlideToolButtonIcon type="image" />
                                    Gambar
                                </button>


                                <button
                                    type="button"
                                    disabled={activeSlide.tools.length >= MAX_TOOLS}
                                    onClick={() => addTool("video")}
                                >
                                    <SlideToolButtonIcon type="video" />
                                    Video
                                </button>


                                <button
                                    type="button"
                                    disabled={activeSlide.tools.length >= MAX_TOOLS}
                                    onClick={() => addTool("interaction")}
                                >
                                    <SlideToolButtonIcon type="interaction" />
                                    Interaction
                                </button>


                                <button
                                    type="button"
                                    disabled={activeSlide.tools.length >= MAX_TOOLS}
                                    onClick={() => addTool("coco_dialogue")}
                                >
                                    <SlideToolButtonIcon type="coco_dialogue" />
                                    Teacher Coco
                                </button>

                            </div>

                        </aside>

                        {/* TOOL LIST */}
                        <div className="admin-materi-slide-tool-list">

                            {activeSlide.tools.map((tool, index) => (
                                <article
                                    key={tool.id}
                                    className={[
                                        "admin-materi-slide-tool-card",
                                        draggedToolId === tool.id
                                            ? "is-dragging"
                                            : "",
                                    ].filter(Boolean).join(" ")}
                                    onDragOver={(event) =>
                                        event.preventDefault()
                                    }
                                    onDrop={(event) =>
                                        handleDrop(event, tool.id)
                                    }
                                >

                                    <div className="admin-materi-slide-tool-header">


                                        <div className="admin-materi-slide-tool-identity">

                                            <button
                                                type="button"
                                                draggable
                                                className="admin-materi-slide-tool-drag"
                                                aria-label={`Pindahkan tool ${index + 1}`}
                                                title="Drag untuk mengubah urutan"
                                                onDragStart={(event) =>
                                                    handleDragStart(
                                                        event,
                                                        tool.id
                                                    )
                                                }
                                                onDragEnd={() =>
                                                    setDraggedToolId(null)
                                                }
                                            >
                                                ⠿
                                            </button>


                                            <span className="admin-materi-slide-tool-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>


                                            <div>
                                                <strong>
                                                    {getToolLabel(tool)}
                                                </strong>

                                                <small>
                                                    {getToolDescription(tool)}
                                                </small>
                                            </div>

                                        </div>


                                        <div className="admin-materi-slide-tool-actions">

                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                title="Pindahkan ke atas"
                                                onClick={() =>
                                                    moveTool(tool.id, index - 1)
                                                }
                                            >
                                                ↑
                                            </button>


                                            <button
                                                type="button"
                                                disabled={
                                                    index === activeSlide.tools.length - 1
                                                }
                                                title="Pindahkan ke bawah"
                                                onClick={() =>
                                                    moveTool(tool.id, index + 1)
                                                }
                                            >
                                                ↓
                                            </button>


                                            <button
                                                type="button"
                                                disabled={
                                                    activeSlide.tools.length >= MAX_TOOLS
                                                }
                                                title="Duplikasi tool"
                                                onClick={() =>
                                                    duplicateTool(tool.id)
                                                }
                                            >
                                                ⧉
                                            </button>


                                            <button
                                                type="button"
                                                className="is-delete"
                                                title="Hapus tool"
                                                onClick={() =>
                                                    deleteTool(tool.id)
                                                }
                                            >
                                                ×
                                            </button>

                                        </div>

                                    </div>


                                    <div className="admin-materi-slide-tool-body">
                                        {renderToolEditor(tool)}
                                    </div>

                                </article>
                            ))}


                            {activeSlide.tools.length === 0 && (
                                <div className="admin-materi-slide-tools-empty">

                                    <strong>
                                        Slide ini belum memiliki tools.
                                    </strong>

                                    <p>
                                        Tambahkan Text, Gambar, Video,
                                        Interaction, atau dialog Teacher Coco.
                                    </p>

                                </div>
                            )}

                        </div>
                    </div>


                    <div className="admin-materi-slide-footer">
                        <span>
                            Slide {slides.findIndex(
                                (slide) => slide.id === activeSlide.id
                            ) + 1}
                            {" · "}
                            {activeSlide.tools.length} dari {MAX_TOOLS} tools
                        </span>

                        {activeSlide.tools.length >= MAX_TOOLS && (
                            <small>
                                Batas maksimal tools tercapai.
                            </small>
                        )}
                    </div>
                </div>
            )}


            {/* ==========================================
                DELETE SLIDE CONFIRMATION
            ========================================== */}

            {isDeleteSlideModalOpen && activeSlide && (

                <div
                    className="admin-materi-delete-modal-backdrop"
                    role="presentation"
                    onClick={(event) =>
                    {
                        if (event.target === event.currentTarget)
                        {
                            setIsDeleteSlideModalOpen(false);
                        }
                    }}
                >

                    <section
                        className="admin-materi-delete-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="admin-materi-delete-slide-title"
                        aria-describedby="admin-materi-delete-slide-description"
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
                                        d="M12 8v5m0 3.5h.01M10.3 3.9 2.8 17a2 2 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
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
                                    setIsDeleteSlideModalOpen(false)
                                }
                            >
                                ×
                            </button>

                        </div>


                        {/* MODAL CONTENT */}

                        <div className="admin-materi-delete-modal-content">

                            <span className="admin-materi-delete-modal-eyebrow">
                                SLIDE MANAGEMENT
                            </span>

                            <h2 id="admin-materi-delete-slide-title">
                                Hapus Slide?
                            </h2>

                            <p id="admin-materi-delete-slide-description">
                                Kamu akan menghapus slide berikut dari materi.
                            </p>


                            {/* SLIDE PREVIEW */}

                            <div className="admin-materi-delete-preview">

                                <span className="admin-materi-delete-preview-number">

                                    {String(
                                        slides.findIndex(
                                            (slide) => slide.id === activeSlide.id
                                        ) + 1
                                    ).padStart(2, "0")}

                                </span>


                                <div className="admin-materi-delete-preview-copy">

                                    <strong>
                                        {activeSlide.title || "Tanpa Judul"}
                                    </strong>

                                    <small>
                                        {activeSlide.tools.length} tools di dalam slide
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
                                    <path
                                        d="M12 8v5m0 3.5h.01M10.3 3.9 2.8 17a2 2 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>

                                <p>
                                    Semua Text, Gambar, Video, Interaction,
                                    dan dialog Teacher Coco dalam slide ini
                                    akan ikut dihapus. Perubahan permanen
                                    diterapkan setelah kamu menyimpan materi.
                                </p>

                            </div>

                        </div>


                        {/* MODAL FOOTER */}

                        <div className="admin-materi-delete-modal-footer">

                            <button
                                type="button"
                                className="admin-materi-delete-cancel"
                                onClick={() =>
                                    setIsDeleteSlideModalOpen(false)
                                }
                            >
                                Batal
                            </button>


                            <button
                                type="button"
                                className="admin-materi-delete-confirm"
                                onClick={deleteSlide}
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

                                Hapus Slide

                            </button>

                        </div>

                    </section>

                </div>

            )}
        </section>
    );
}
