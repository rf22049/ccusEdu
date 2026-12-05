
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

export function getLessonSlides(
    material: LearningMaterial
): EditableLessonSlide[]
{
    const slides = material.slides ?? [];


    /*
     * New structured slides take priority.
     */

    if (slides.some((slide) => Array.isArray(slide.tools)))
    {
        return slides.map((slide, index) =>
        {
            if (Array.isArray(slide.tools))
            {
                return {
                    id: slide.id ?? `slide-${index + 1}`,
                    title: slide.title || `Slide ${index + 1}`,
                    tools: slide.tools,
                };
            }

            return legacySlideToEditable(slide, index);
        });
    }


    /*
     * Migrate the previous flat ContentBlock array.
     */

    if (
        Array.isArray(material.contentBlocks)
        && material.contentBlocks.length > 0
    )
    {
        return legacyBlocksToSlides(material.contentBlocks);
    }


    /*
     * Migrate the original slide structure.
     */

    return slides.map(legacySlideToEditable);
}


/* =========================================================
   DEFAULT MATERIAL DATA
========================================================= */

export const learningMaterials =
    materialData as LearningMaterial[];
