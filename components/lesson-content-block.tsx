
import type {
    EditableLessonSlide,
    SlideTool,
} from "@/lib/materials";

import InteractionRenderer from "@/components/interactions/interaction-renderer";

const TEACHER_COCO_IMAGE =
    "/assets/coco_game_education/Teacher_Coco.png";


function toCcsLabel(value: string)
{
    return value.replace(/\bCCUS\b/g, "CCS");
}


function getInteractionLabel(type: string)
{
    const labels: Record<string, string> = {
        "click-explore": "Click & Explore",
        "image-hotspot": "Image Hotspot",
        "slider-simulation": "Slider Simulation",
        "drag-and-drop": "Drag and Drop",
        "sequence-builder": "Sequence Builder",
        "multiple-choice": "Multiple Choice",
        "decision-path": "Decision Path",
        "scenario-compare": "Scenario & Compare",
        "quiz-feedback": "Quiz and Feedback",
        "process-animation": "Interactive Process Animation",
    };

    return labels[type] ?? type;
}


function SlideToolRenderer({
    tool,
}: {
    tool: SlideTool;
})
{
    if (tool.type === "text")
    {
        return (
            <div className="lesson-slide-tool lesson-slide-tool-text">

                <p
                    style={{
                        textAlign: tool.align ?? "left",
                        fontSize: `${tool.fontSize ?? 16}px`,
                        fontWeight: tool.bold ? 700 : 400,
                        fontStyle: tool.italic ? "italic" : "normal",
                        textDecoration: tool.underline
                            ? "underline"
                            : "none",
                        whiteSpace: "pre-wrap",
                    }}
                >
                    {toCcsLabel(tool.content)}
                </p>

            </div>
        );
    }

    if (
        tool.type === "image"
        || tool.type === "video"
    )
    {
        return (
            <figure className="lesson-slide-tool lesson-slide-tool-media">

                {tool.fileSlug ? (
                    tool.type === "image" ? (
                        <img
                            className="lesson-slide-tool-image"
                            src={`/api/resources/${encodeURIComponent(tool.fileSlug)}?inline=1`}
                            alt={tool.alt || "Gambar pembelajaran"}
                        />
                    ) : (
                        <video
                            className="lesson-slide-tool-video"
                            src={`/api/resources/${encodeURIComponent(tool.fileSlug)}?inline=1`}
                            controls
                            preload="metadata"
                        >
                            Browser tidak mendukung video.
                        </video>
                    )
                ) : (
                    <div className="lesson-slide-tool-media-empty">
                        Media pembelajaran belum tersedia.
                    </div>
                )}


                {tool.caption && (
                    <figcaption>
                        {toCcsLabel(tool.caption)}
                    </figcaption>
                )}

            </figure>
        );
    }

    if (tool.type === "interaction")
    {
        return (
            <InteractionRenderer
                key={`${tool.id}-${tool.interactionType}`}
                tool={tool}
            />
        );
    }

    /*
     * Teacher Coco layout:
     * dialogue on the left, character on the right.
     */

    return (
        <div className="lesson-slide-tool lesson-teacher-coco">

            <div className="lesson-teacher-coco-chat">

                <span>
                    TEACHER COCO
                </span>

                <p>
                    {toCcsLabel(tool.dialogue)}
                </p>

            </div>


            <img
                className="lesson-teacher-coco-image"
                src={TEACHER_COCO_IMAGE}
                alt="Teacher Coco, teman belajar CCUS Edu"
                loading="lazy"
            />

        </div>
    );
}


export default function LessonContentBlock({
    slide,
}: {
    slide: EditableLessonSlide;
})
{
    return (
        <div className="lesson-slide-content">

            {/* FIXED SLIDE TITLE */}

            <h2 className="lesson-slide-fixed-title">
                {toCcsLabel(slide.title)}
            </h2>


            {/* ORDERED TOOLS */}

            <div className="lesson-slide-tools">

                {slide.tools.map((tool) => (
                    <SlideToolRenderer
                        key={tool.id}
                        tool={tool}
                    />
                ))}


                {slide.tools.length === 0 && (
                    <div className="lesson-slide-tools-empty">
                        Konten slide ini belum tersedia.
                    </div>
                )}

            </div>

        </div>
    );
}
