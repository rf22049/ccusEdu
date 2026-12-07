
import materialData from "@/data/materials.json";


/* =========================================================
   MATERIAL STATUS
========================================================= */

export type MaterialStatus =
    | "draft"
    | "published";


/* =========================================================
   INTERACTION TYPES
========================================================= */
export const INTERACTION_KINDS = [
    "click-explore",
    "image-hotspot",
    "slider-simulation",
    "drag-and-drop",
    "sequence-builder",
    "multiple-choice",
    "decision-path",
    "scenario-compare",
    "quiz-feedback",
    "process-animation",

    // MATERI 01 — CUSTOM INTERACTIONS
    "co2-bubble-discover",
    "greenhouse-effect-slider",
    "ccs-process-diagram",

    // MATERI 02 — CARBON CAPTURE
    "m2-emission-source",
    "m2-co2-capture",
    "m2-co2-conditioning",
    "m2-capture-matching",

    // MATERI 03 — CARBON UTILIZATION
    "m3-co2-feedstock",
    "m3-carbon-fate",
    "m3-mineralization",
    "m3-utilization-impact",
] as const;

export type InteractionKind =
    typeof INTERACTION_KINDS[number];


/* =========================================================
   INTERACTION SETTINGS
========================================================= */
export type InteractionSettingValue =
    | string
    | number
    | boolean
    | null;

export type InteractionSettings = Record<
    string,
    InteractionSettingValue
>;

/* =========================================================
   SLIDE TOOLS
========================================================= */
export type SlideTextAlignment =
    | "left"
    | "center"
    | "right"
    | "justify";

export type SlideTextTool = {
    id: string;
    type: "text";

    content: string;

    align?: SlideTextAlignment;

    bold?: boolean;
    italic?: boolean;
    underline?: boolean;

    fontSize?: number;
};

type SlideMediaToolBase = {
    id: string;
    fileSlug?: string;
    alt: string;
    caption: string;
};


export type SlideImageTool = SlideMediaToolBase & {
    type: "image";
};


export type SlideVideoTool = SlideMediaToolBase & {
    type: "video";
};



export type SlideCocoDialogueTool = {
    id: string;
    type: "coco_dialogue";

    dialogue: string;

    trigger?: "on-slide-enter" | "manual";
};


export type SlideInteractionTool = {
    id: string;
    type: "interaction";

    interactionType: InteractionKind;

    title: string;
    instructions: string;

    settings?: InteractionSettings;
};

export type SlideTool =
    | SlideTextTool
    | SlideImageTool
    | SlideVideoTool
    | SlideCocoDialogueTool
    | SlideInteractionTool;


export const MAX_SLIDE_TOOLS = 20;


/* =========================================================
   SLIDE DATA
========================================================= */

/*
 * id dan tools bersifat opsional hanya untuk membaca
 * struktur slide lama sebelum dilakukan normalisasi.
 *
 * Slide baru harus memiliki:
 * id, title, dan tools.
 */

export type LessonSlide = {
    id?: string;
    title: string;

    tools?: SlideTool[];

    /* Legacy fields — migration only. */
    body?: string;
    takeaway?: string;
    imageFileSlug?: string;
    videoFileSlug?: string;
};


export type EditableLessonSlide = {
    id: string;
    title: string;
    tools: SlideTool[];
};


/* =========================================================
   LEGACY CONTENT BLOCK
========================================================= */

/*
 * Struktur ini berasal dari percobaan Content Builder
 * sebelumnya. Tetap dipertahankan agar data tersimpan
 * tidak ditolak atau hilang saat dibaca.
 */

export type TextContentBlock = {
    id: string;
    type: "text";

    heading: string;
    body: string;
    takeaway?: string;

    imageFileSlug?: string;
    videoFileSlug?: string;
    legacyCocoMessage?: boolean;
};


export type ImageContentBlock = {
    id: string;
    type: "image";

    mediaKind: "image" | "video";
    fileSlug?: string;

    alt: string;
    caption: string;
};


export type InteractionContentBlock = {
    id: string;
    type: "interaction";

    interactionType: InteractionKind;

    title: string;
    instructions: string;

    settings?: InteractionSettings;
};


export type CocoDialogueBlock = {
    id: string;
    type: "coco_dialogue";

    dialogue: string;

    trigger:
        | "on-enter"
        | "on-view"
        | "manual";
};


export type ContentBlock =
    | TextContentBlock
    | ImageContentBlock
    | InteractionContentBlock
    | CocoDialogueBlock;


/* =========================================================
   LEARNING MATERIAL
========================================================= */

export type LearningMaterial = {
    slug: string;
    number: number;
    title: string;
    short_title: string;
    category: string;
    icon: string;
    description: string;
    duration: string;

    coverFileSlug?: string;
    status?: MaterialStatus;

    /*
     * slides is now the primary content structure.
     */
    slides: LessonSlide[];

    /*
     * Deprecated: old flat block data.
     * It is only kept temporarily for migration.
     */
    contentBlocks?: ContentBlock[];
};


/* =========================================================
   LEGACY SLIDE MIGRATION
========================================================= */

function legacySlideToEditable(
    slide: LessonSlide,
    index: number
): EditableLessonSlide
{
    const slideId =
        slide.id ?? `legacy-slide-${index + 1}`;

    const tools: SlideTool[] = [];


    /* TEXT */

    tools.push({
        id: `${slideId}-text`,
        type: "text",
        content: slide.body ?? "",
    });


    /* IMAGE */

    if (slide.imageFileSlug)
    {
        tools.push({
            id: `${slideId}-image`,
            type: "image",
            fileSlug: slide.imageFileSlug,
            alt: slide.title,
            caption: "",
        });
    }


    /* VIDEO */

    if (slide.videoFileSlug)
    {
        tools.push({
            id: `${slideId}-video`,
            type: "video",
            fileSlug: slide.videoFileSlug,
            alt: "",
            caption: "",
        });
    }


    /*
     * Old takeaway is transferred into Teacher Coco's
     * dialogue instead of rendering a separate Keypoint.
     */

    if (slide.takeaway?.trim())
    {
        tools.push({
            id: `${slideId}-coco`,
            type: "coco_dialogue",
            dialogue: slide.takeaway,
            trigger: "on-slide-enter",
        });
    }


    return {
        id: slideId,
        title: slide.title || `Slide ${index + 1}`,
        tools,
    };
}


/* =========================================================
   LEGACY FLAT BLOCK MIGRATION
========================================================= */

function legacyBlocksToSlides(
    blocks: ContentBlock[]
): EditableLessonSlide[]
{
    const slides: EditableLessonSlide[] = [];


    function ensureActiveSlide()
    {
        if (slides.length === 0)
        {
            slides.push({
                id: "migrated-slide-1",
                title: "Slide 1",
                tools: [],
            });
        }

        return slides[slides.length - 1];
    }


    blocks.forEach((block, index) =>
    {
        /*
         * In the previous editor, each Text Block
         * represented one old Slide.
         */
        if (block.type === "text")
        {
            const slideId =
                `migrated-slide-${slides.length + 1}`;

            const tools: SlideTool[] = [
                {
                    id: `migrated-tool-${index + 1}-text`,
                    type: "text",
                    content: block.body,
                },
            ];


            if (block.imageFileSlug)
            {
                tools.push({
                    id: `migrated-tool-${index + 1}-image`,
                    type: "image",
                    fileSlug: block.imageFileSlug,
                    alt: block.heading,
                    caption: "",
                });
            }


            if (block.videoFileSlug)
            {
                tools.push({
                    id: `migrated-tool-${index + 1}-video`,
                    type: "video",
                    fileSlug: block.videoFileSlug,
                    alt: "",
                    caption: "",
                });
            }


            if (block.takeaway?.trim())
            {
                tools.push({
                    id: `migrated-tool-${index + 1}-coco`,
                    type: "coco_dialogue",
                    dialogue: block.takeaway,
                    trigger: "on-slide-enter",
                });
            }


            slides.push({
                id: slideId,
                title: block.heading || `Slide ${slides.length + 1}`,
                tools,
            });

            return;
        }


        const activeSlide = ensureActiveSlide();
        
        if (block.type === "image")
        {
            const mediaTool: SlideTool = block.mediaKind === "image"
                ? {
                    id: `migrated-tool-${index + 1}`,
                    type: "image",
                    fileSlug: block.fileSlug,
                    alt: block.alt,
                    caption: block.caption,
                }
                : {
                    id: `migrated-tool-${index + 1}`,
                    type: "video",
                    fileSlug: block.fileSlug,
                    alt: block.alt,
                    caption: block.caption,
                };

            activeSlide.tools.push(mediaTool);

            return;
        }

        if (block.type === "interaction")
        {
            activeSlide.tools.push({
                id: `migrated-tool-${index + 1}`,
                type: "interaction",
                interactionType: block.interactionType,
                title: block.title,
                instructions: block.instructions,
                settings: block.settings,
            });

            return;
        }


        activeSlide.tools.push({
            id: `migrated-tool-${index + 1}`,
            type: "coco_dialogue",
            dialogue: block.dialogue,
            trigger: "on-slide-enter",
        });
    });


    return slides;
}


/* =========================================================
   GET NORMALIZED SLIDES
========================================================= */
function getBaseLessonSlides(
    material: LearningMaterial
): EditableLessonSlide[]
{
    const slides = material.slides ?? [];


    /*
     * NEW STRUCTURED SLIDES + LEGACY FALLBACK
     *
     * Preserve existing text, media, and Coco dialogue
     * when a slide already contains structured tools.
     */

    if (slides.some((slide) => Array.isArray(slide.tools)))
    {
        return slides.map((slide, index) =>
        {
            if (!Array.isArray(slide.tools))
            {
                return legacySlideToEditable(slide, index);
            }


            const slideId =
                slide.id ?? `slide-${index + 1}`;

            const tools: SlideTool[] = [
                ...slide.tools,
            ];


            /* PRESERVE LEGACY TEXT */

            if (
                typeof slide.body === "string"
                && slide.body.trim()
            )
            {
                const textIndex = tools.findIndex(
                    (tool) => tool.type === "text"
                );

                if (textIndex === -1)
                {
                    tools.unshift({
                        id: `${slideId}-legacy-text`,
                        type: "text",
                        content: slide.body,
                    });
                }
                else
                {
                    const textTool = tools[textIndex];

                    if (
                        textTool.type === "text"
                        && !textTool.content.trim()
                    )
                    {
                        tools[textIndex] = {
                            ...textTool,
                            content: slide.body,
                        };
                    }
                }
            }


            /* PRESERVE LEGACY IMAGE */

            if (
                slide.imageFileSlug
                && !tools.some(
                    (tool) =>
                        tool.type === "image"
                        && tool.fileSlug === slide.imageFileSlug
                )
            )
            {
                tools.push({
                    id: `${slideId}-legacy-image`,
                    type: "image",
                    fileSlug: slide.imageFileSlug,
                    alt: slide.title,
                    caption: "",
                });
            }


            /* PRESERVE LEGACY VIDEO */

            if (
                slide.videoFileSlug
                && !tools.some(
                    (tool) =>
                        tool.type === "video"
                        && tool.fileSlug === slide.videoFileSlug
                )
            )
            {
                tools.push({
                    id: `${slideId}-legacy-video`,
                    type: "video",
                    fileSlug: slide.videoFileSlug,
                    alt: "",
                    caption: "",
                });
            }


            /* PRESERVE LEGACY COCO MESSAGE */

            if (
                slide.takeaway?.trim()
                && !tools.some(
                    (tool) => tool.type === "coco_dialogue"
                )
            )
            {
                tools.push({
                    id: `${slideId}-legacy-coco`,
                    type: "coco_dialogue",
                    dialogue: slide.takeaway,
                    trigger: "on-slide-enter",
                });
            }


            return {
                id: slideId,
                title: slide.title || `Slide ${index + 1}`,
                tools,
            };
        });
    }


    /*
     * MIGRATE PREVIOUS FLAT CONTENT BLOCKS
     */

    if (
        Array.isArray(material.contentBlocks)
        && material.contentBlocks.length > 0
    )
    {
        return legacyBlocksToSlides(material.contentBlocks);
    }


    /*
     * MIGRATE ORIGINAL SLIDE STRUCTURE
     */

    return slides.map(legacySlideToEditable);
}


/* =========================================================
   MATERI 01 — AUTOMATIC INTERACTION MIGRATION
========================================================= */

type Materi1InteractionPreset = {
    interactionType:
        | "co2-bubble-discover"
        | "greenhouse-effect-slider"
        | "ccs-process-diagram";

    title: string;
    instructions: string;
    fallbackBody: string;
    fallbackCoco: string;
};


const MATERI_1_INTERACTION_PRESETS: readonly Materi1InteractionPreset[] = [
    {
        interactionType: "co2-bubble-discover",

        title: "Kenalan dengan CO₂",

        instructions:
            "Pilih setiap gelembung CO₂ di sekitar bumi untuk menemukan informasi.",

        fallbackBody:
            "Karbon dioksida (CO₂) adalah gas yang terdapat secara alami di atmosfer. Setiap molekulnya tersusun dari satu atom karbon dan dua atom oksigen. CO₂ juga dihasilkan oleh proses alami dan aktivitas manusia.",

        fallbackCoco:
            "CO₂ terdiri dari satu atom karbon dan dua atom oksigen. Yuk, temukan fakta lainnya dengan mengeklik gelembung di sekitar bumi!",
    },

    {
        interactionType: "greenhouse-effect-slider",

        title: "Mengapa Emisi Perlu Dikurangi?",

        instructions:
            "Geser slider dari emisi lebih rendah menuju emisi lebih tinggi. Amati perubahan ilustrasi atmosfer dan pergerakan panas.",

        fallbackBody:
            "Gas rumah kaca seperti CO₂ membantu menjaga suhu bumi. Namun, peningkatan konsentrasinya akibat emisi manusia dapat memperkuat efek rumah kaca, sehingga lebih banyak panas tertahan dalam sistem bumi.",

        fallbackCoco:
            "Semakin banyak gas rumah kaca di atmosfer, semakin banyak panas yang dapat diserap dan dipancarkan kembali. Yuk, amati perubahan ilustrasinya!",
    },

    {
        interactionType: "ccs-process-diagram",

        title: "Apa Itu CCS?",

        instructions:
            "Pilih tahapan Capture, Transport, dan Storage untuk memahami perjalanan CO₂.",

        fallbackBody:
            "Carbon Capture and Storage (CCS) adalah rangkaian proses untuk menangkap CO₂ dari sumber emisi, mengangkutnya, lalu menyimpannya dalam formasi geologi bawah permukaan yang sesuai.",

        fallbackCoco:
            "Ingat, CCS memiliki tiga tahapan utama: menangkap CO₂, mengangkutnya, lalu menyimpannya di formasi geologi yang sesuai.",
    },
];


/**
 * Automatically connects the first three slides of Materi 01
 * to their dedicated interaction components.
 *
 * Existing admin-written text and Coco messages are preserved.
 * Legacy image tools are replaced by the interaction's own artwork.
 * Existing custom interaction settings are retained when matching.
 */

function applyMateri1InteractionDefaults(
    material: LearningMaterial,
    slides: EditableLessonSlide[],
): EditableLessonSlide[]
{
    const isMateri1 =
        material.slug === "pengantar-ccus"
        || (
            material.number === 1
            && /pengantar/i.test(material.title)
        );

    if (!isMateri1)
    {
        return slides;
    }


    const bundledMaterial = (
        materialData as LearningMaterial[]
    ).find((item) => item.slug === "pengantar-ccus")
        ?? (materialData as LearningMaterial[]).find(
            (item) => item.number === 1
        );


    return slides.map((slide, index) =>
    {
        const preset = MATERI_1_INTERACTION_PRESETS[index];

        if (!preset)
        {
            return slide;
        }


        const rawSlide = material.slides?.[index];

        const bundledSlide =
            bundledMaterial?.slides?.[index];


        /* ==========================================
           SEPARATE EXISTING TOOLS
        ========================================== */

        const textTools = slide.tools.filter(
            (tool): tool is SlideTextTool =>
                tool.type === "text"
        );


        const cocoTools = slide.tools.filter(
            (tool): tool is SlideCocoDialogueTool =>
                tool.type === "coco_dialogue"
        );


        /*
         * The original standalone images are no longer needed.
         * Their artwork is rendered inside each custom interaction.
         */

        const otherTools = slide.tools.filter(
            (tool) =>
                tool.type !== "text"
                && tool.type !== "image"
                && tool.type !== "interaction"
                && tool.type !== "coco_dialogue"
        );


        /* ==========================================
           RESTORE TEXT
        ========================================== */

        const storedBody =
            typeof rawSlide?.body === "string"
            && rawSlide.body.trim()
                ? rawSlide.body
                : undefined;


        const bundledBody = bundledSlide?.body;

        const normalizedTextTools = [...textTools];


        if (normalizedTextTools.length === 0)
        {
            normalizedTextTools.push({
                id: `${slide.id}-materi-text`,
                type: "text",
                content: storedBody ?? preset.fallbackBody,
            });
        }
        else if (
            !normalizedTextTools[0].content.trim()
            || (
                bundledBody
                && normalizedTextTools[0].content.trim() === bundledBody.trim()
            )
        )
        {
            normalizedTextTools[0] = {
                ...normalizedTextTools[0],
                content: storedBody ?? preset.fallbackBody,
            };
        }


        /* ==========================================
           RESTORE TEACHER COCO
        ========================================== */

        const storedTakeaway =
            typeof rawSlide?.takeaway === "string"
            && rawSlide.takeaway.trim()
                ? rawSlide.takeaway
                : undefined;


        const bundledTakeaway = bundledSlide?.takeaway;


        const normalizedCocoTools =
            cocoTools.length === 0
                ? [
                    {
                        id: `${slide.id}-materi-coco`,
                        type: "coco_dialogue" as const,
                        dialogue: storedTakeaway ?? preset.fallbackCoco,
                        trigger: "on-slide-enter" as const,
                    },
                ]
                : cocoTools.map((coco, cocoIndex) =>
                    cocoIndex === 0
                    && bundledTakeaway
                    && coco.dialogue.trim() === bundledTakeaway.trim()
                        ? {
                            ...coco,
                            dialogue:
                                storedTakeaway ?? preset.fallbackCoco,
                        }
                        : coco
                );


        /* ==========================================
           INTERACTION REPLACEMENT
        ========================================== */

        const matchingInteraction = slide.tools.find(
            (tool): tool is SlideInteractionTool =>
                tool.type === "interaction"
                && tool.interactionType === preset.interactionType
        );


        const previousInteraction = slide.tools.find(
            (tool): tool is SlideInteractionTool =>
                tool.type === "interaction"
        );


        const interaction: SlideInteractionTool =
            matchingInteraction
                ? {
                    ...matchingInteraction,

                    title:
                        matchingInteraction.title.trim()
                            ? matchingInteraction.title
                            : preset.title,

                    instructions:
                        matchingInteraction.instructions.trim()
                            ? matchingInteraction.instructions
                            : preset.instructions,
                }
                : {
                    id:
                        previousInteraction?.id
                        ?? `${slide.id}-materi1-interaction`,

                    type: "interaction",

                    interactionType: preset.interactionType,

                    title: preset.title,

                    instructions: preset.instructions,
                };


        /* ==========================================
           FINAL TOOL ORDER
        ========================================== */

        const reservedCount =
            normalizedTextTools.length
            + 1
            + normalizedCocoTools.length;

        const availableSlots = Math.max(
            0,
            MAX_SLIDE_TOOLS - reservedCount
        );


        return {
            ...slide,

            tools: [
                ...normalizedTextTools,

                ...otherTools.slice(0, availableSlots),

                interaction,

                ...normalizedCocoTools,
            ],
        };
    });
}


/* =========================================================
   MATERI 02 — CARBON CAPTURE PRESETS
========================================================= */

type DedicatedInteractionPreset = {
    interactionType: InteractionKind;
    title: string;
    instructions: string;
    fallbackBody: string;
    fallbackCoco: string;
};


const MATERI_2_PRESETS: readonly DedicatedInteractionPreset[] = [
    {
        interactionType: "m2-emission-source",

        title: "Dari Mana CO₂ Berasal?",

        instructions:
            "Tekan penanda informasi pada setiap fasilitas untuk mengetahui sumber emisinya.",

        fallbackBody:
            "CO₂ dapat berasal dari berbagai aktivitas, termasuk pembangkit listrik, produksi semen, industri baja, industri kimia, dan transportasi. Setiap sumber memiliki karakteristik emisi yang berbeda.",

        fallbackCoco:
            "Setiap fasilitas menghasilkan emisi melalui proses yang berbeda. Yuk, cari tahu dari mana CO₂ berasal!",
    },

    {
        interactionType: "m2-co2-capture",

        title: "Bagaimana CO₂ Ditangkap?",

        instructions:
            "Seret gelembung merah yang mewakili CO₂ menuju area penangkap. Gelembung gas lainnya tidak boleh masuk.",

        fallbackBody:
            "Aliran gas dari fasilitas industri dapat mengandung CO₂ dan komponen gas lainnya. Teknologi capture memisahkan CO₂ dari campuran tersebut agar dapat ditangani lebih lanjut.",

        fallbackCoco:
            "Tidak semua gas yang melewati fasilitas capture merupakan CO₂. Kita harus memisahkan komponen yang tepat!",
    },

    {
        interactionType: "m2-co2-conditioning",

        title: "CO₂ Harus Dipersiapkan",

        instructions:
            "Seret ketiga kartu untuk menyusun tahapan pemurnian, pengeringan, dan kompresi.",

        fallbackBody:
            "Setelah ditangkap, CO₂ dapat menjalani proses pengondisian. Tahapannya disesuaikan dengan kualitas CO₂ serta persyaratan fasilitas dan sistem pengangkutan.",

        fallbackCoco:
            "CO₂ yang sudah ditangkap belum tentu langsung siap diangkut. Kondisinya harus dipersiapkan terlebih dahulu!",
    },

    {
        interactionType: "m2-capture-matching",

        title: "Apakah Semua CO₂ Bisa Ditangkap?",

        instructions:
            "Seret kartu teknologi capture ke penanda sumber emisi yang sesuai.",

        fallbackBody:
            "Sumber emisi dapat memiliki komposisi gas, konsentrasi CO₂, tekanan, temperatur, dan kondisi operasional yang berbeda. Karena itu, teknologi capture perlu dipilih berdasarkan karakteristik sumbernya.",

        fallbackCoco:
            "Satu teknologi belum tentu cocok untuk semua fasilitas. Mari cocokkan karakteristik sumber emisi dengan teknologi yang sesuai!",
    },
];


/* =========================================================
   MATERI 03 — CARBON UTILIZATION PRESETS
========================================================= */

const MATERI_3_PRESETS: readonly DedicatedInteractionPreset[] = [
    {
        interactionType: "m3-co2-feedstock",

        title: "CO₂ sebagai Bahan Baku",

        instructions:
            "Tekan penanda pada setiap jalur untuk melihat contoh pemanfaatan CO₂.",

        fallbackBody:
            "CO₂ yang telah ditangkap dapat dimanfaatkan sebagai bahan baku atau komponen dalam proses industri tertentu. Pemanfaatannya memerlukan teknologi, energi, dan tahapan pengolahan yang sesuai.",

        fallbackCoco:
            "CO₂ tidak langsung berubah menjadi produk begitu saja. Ada fasilitas dan proses teknologi yang terlibat!",
    },

    {
        interactionType: "m3-carbon-fate",

        title: "CO₂ Menjadi Produk",

        instructions:
            "Pilih setiap penanda produk untuk mempelajari perjalanan karbon setelah digunakan.",

        fallbackBody:
            "Setelah dimanfaatkan, karbon dapat bertahan dalam produk untuk periode tertentu atau berpotensi dilepaskan kembali. Nasib karbon dipengaruhi oleh jenis produk, masa penggunaan, dan proses akhirnya.",

        fallbackCoco:
            "Produk yang menggunakan CO₂ belum tentu menyimpan karbon selamanya. Yuk, ikuti perjalanan karbonnya!",
    },

    {
        interactionType: "m3-mineralization",

        title: "Mineralisasi: CO₂ Menjadi Batuan?",

        instructions:
            "Pilih penanda pada setiap tahapan untuk mempelajari proses mineralisasi.",

        fallbackBody:
            "Mineralisasi merupakan proses ketika CO₂ bereaksi dengan mineral yang sesuai dan dapat membentuk senyawa karbonat. Proses ini melibatkan reaksi kimia serta kondisi material dan lingkungan tertentu.",

        fallbackCoco:
            "CO₂ dapat terlibat dalam reaksi pembentukan mineral karbonat. Mari lihat bagaimana prosesnya berlangsung!",
    },

    {
        interactionType: "m3-utilization-impact",

        title: "Apakah Pemanfaatan Selalu Mengurangi Emisi?",

        instructions:
            "Pilih kartu skenario untuk melihat informasi penggunaan CO₂ dan dampaknya terhadap lingkungan.",

        fallbackBody:
            "Pemanfaatan CO₂ tidak otomatis menghasilkan pengurangan emisi. Dampaknya perlu dinilai dengan mempertimbangkan kebutuhan energi, sumber energi, bahan pendukung, penggunaan produk, dan potensi pelepasan karbon kembali.",

        fallbackCoco:
            "Jangan hanya melihat jumlah CO₂ yang digunakan. Kita juga harus mempertimbangkan seluruh proses dan dampak emisinya!",
    },
];


/* =========================================================
   DEDICATED MATERIAL INTERACTION MIGRATION
========================================================= */

function applyDedicatedMaterialInteractions(
    material: LearningMaterial,
    slides: EditableLessonSlide[],
    expectedSlug: "carbon-capture" | "carbon-utilization",
    presets: readonly DedicatedInteractionPreset[],
    prefix: "m2" | "m3",
): EditableLessonSlide[]
{
    if (material.slug !== expectedSlug)
    {
        return slides;
    }


    const bundledMaterial = (
        materialData as LearningMaterial[]
    ).find(
        (item) => item.slug === expectedSlug
    );


    return slides.map((slide, index) =>
    {
        const preset = presets[index];

        /*
         * Do not modify slides outside this material's
         * dedicated interaction plan.
         */

        if (!preset)
        {
            return slide;
        }


        const rawSlide = material.slides?.[index];

        const bundledSlide =
            bundledMaterial?.slides?.[index];


        /* ==========================================
           PRESERVE TEXT
        ========================================== */

        const textTools = slide.tools.filter(
            (tool): tool is SlideTextTool =>
                tool.type === "text"
        );


        const normalizedTextTools = [...textTools];

        const storedBody =
            typeof rawSlide?.body === "string"
            && rawSlide.body.trim()
                ? rawSlide.body
                : undefined;


        const bundledBody = bundledSlide?.body;


        if (normalizedTextTools.length === 0)
        {
            normalizedTextTools.push({
                id: `${slide.id}-${prefix}-text`,
                type: "text",
                content: storedBody ?? preset.fallbackBody,
            });
        }
        else if (
            !normalizedTextTools[0].content.trim()
            || (
                bundledBody
                && normalizedTextTools[0].content.trim()
                    === bundledBody.trim()
            )
        )
        {
            normalizedTextTools[0] = {
                ...normalizedTextTools[0],
                content: storedBody ?? preset.fallbackBody,
            };
        }


        /* ==========================================
           PRESERVE TEACHER COCO
        ========================================== */

        const cocoTools = slide.tools.filter(
            (tool): tool is SlideCocoDialogueTool =>
                tool.type === "coco_dialogue"
        );


        const storedTakeaway =
            typeof rawSlide?.takeaway === "string"
            && rawSlide.takeaway.trim()
                ? rawSlide.takeaway
                : undefined;


        const bundledTakeaway =
            bundledSlide?.takeaway;


        const normalizedCocoTools =
            cocoTools.length === 0
                ? [
                    {
                        id: `${slide.id}-${prefix}-coco`,
                        type: "coco_dialogue" as const,
                        dialogue:
                            storedTakeaway ?? preset.fallbackCoco,
                        trigger: "on-slide-enter" as const,
                    },
                ]
                : cocoTools.map((coco, cocoIndex) =>
                    cocoIndex === 0
                    && bundledTakeaway
                    && coco.dialogue.trim()
                        === bundledTakeaway.trim()
                        ? {
                            ...coco,
                            dialogue:
                                storedTakeaway ?? preset.fallbackCoco,
                        }
                        : coco
                );


        /* ==========================================
           REMOVE STANDALONE IMAGE
        ========================================== */

        const otherTools = slide.tools.filter(
            (tool) =>
                tool.type !== "text"
                && tool.type !== "image"
                && tool.type !== "interaction"
                && tool.type !== "coco_dialogue"
        );


        /*
         * The scene artwork belongs to the dedicated
         * interaction component, not to an image tool.
         *
         * Video and other supported tools are retained.
         */


        /* ==========================================
           INSTALL DEDICATED INTERACTION
        ========================================== */

        const matchingInteraction = slide.tools.find(
            (tool): tool is SlideInteractionTool =>
                tool.type === "interaction"
                && tool.interactionType === preset.interactionType
        );


        const previousInteraction = slide.tools.find(
            (tool): tool is SlideInteractionTool =>
                tool.type === "interaction"
        );


        const interaction: SlideInteractionTool =
            matchingInteraction
                ? {
                    ...matchingInteraction,

                    title:
                        matchingInteraction.title.trim()
                            ? matchingInteraction.title
                            : preset.title,

                    instructions:
                        matchingInteraction.instructions.trim()
                            ? matchingInteraction.instructions
                            : preset.instructions,
                }
                : {
                    id:
                        previousInteraction?.id
                        ?? `${slide.id}-${prefix}-interaction`,

                    type: "interaction",

                    interactionType: preset.interactionType,

                    title: preset.title,

                    instructions: preset.instructions,
                };


        /* ==========================================
           FINAL TOOL ORDER
        ========================================== */

        const reservedCount =
            normalizedTextTools.length
            + 1
            + normalizedCocoTools.length;


        const availableSlots = Math.max(
            0,
            MAX_SLIDE_TOOLS - reservedCount
        );


        return {
            ...slide,

            tools: [
                ...normalizedTextTools,

                ...otherTools.slice(0, availableSlots),

                interaction,

                ...normalizedCocoTools,
            ],
        };
    });
}


/* =========================================================
   PUBLIC + ADMIN SLIDE ACCESS
========================================================= */


export function getLessonSlides(
    material: LearningMaterial
): EditableLessonSlide[]
{
    const baseSlides = getBaseLessonSlides(material);


    /* MATERI 02 — CARBON CAPTURE */

    const materi2Slides = applyDedicatedMaterialInteractions(
        material,
        baseSlides,
        "carbon-capture",
        MATERI_2_PRESETS,
        "m2"
    );


    /* MATERI 03 — CARBON UTILIZATION */

    const materi3Slides = applyDedicatedMaterialInteractions(
        material,
        materi2Slides,
        "carbon-utilization",
        MATERI_3_PRESETS,
        "m3"
    );


    /* MATERI 01 — CCUS INTRODUCTION */

    return applyMateri1InteractionDefaults(
        material,
        materi3Slides
    );
}

/* =========================================================
   DEFAULT MATERIAL DATA
========================================================= */

export const learningMaterials =
    materialData as LearningMaterial[];
