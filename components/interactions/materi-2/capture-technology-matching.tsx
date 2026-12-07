
"use client";

import { useState, type DragEvent as ReactDragEvent } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    getStringSetting,
    parseJsonSetting,
    type M2SourceProfile,
    type M2TechnologyCard,
} from "@/lib/interactions/registry";

type Props = {
    tool: SlideInteractionTool;
};

type Placement = "left" | "right" | "top" | "bottom";

type TechnologyCard = M2TechnologyCard & {
    image: string;
};

type SourceProfile = M2SourceProfile;

const BACKGROUND =
    "/assets/Interaction/Materi%202/Bagian%204/Bagian%204_BG.png";

const TECHNOLOGY_IMAGES: Record<string, string> = {
    absorption:
        "/assets/Interaction/Materi%202/Bagian%204/Drag_1.png",

    membrane:
        "/assets/Interaction/Materi%202/Bagian%204/Drag_2.png",

    adsorption:
        "/assets/Interaction/Materi%202/Bagian%204/Drag_3.png",
};

function TechnologyDropPin({
    point,
    matched,
    rejected,
    active,
    dragOver,
    onDropCard,
    onSelect,
    onDragEnter,
    onDragLeave,
}: {
    point: SourceProfile;
    matched: boolean;
    rejected: boolean;
    active: boolean;
    dragOver: boolean;
    onDropCard: (event: ReactDragEvent<HTMLDivElement>) => void;
    onSelect: () => void;
    onDragEnter: () => void;
    onDragLeave: () => void;
})
{
    const popupPlacement =
        point.placement === "right"
            ? "m2-matching-popupRight"
            : point.placement === "left"
                ? "m2-matching-popupLeft"
                : point.placement === "top"
                    ? "m2-matching-popupTop"
                    : "m2-matching-popupBottom";


    return (
        <div
            className={[
                "m2-matching-pinAnchor",
                active ? "m2-matching-pinAnchorActive" : "",
                dragOver ? "m2-matching-pinAnchorHover" : "",
            ].filter(Boolean).join(" ")}
            style={{
                left: `${point.x}%`,
                top: `${point.y}%`,
            }}
            onDragOver={(event) =>
            {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
            }}
            onDragEnter={onDragEnter}
            onDragLeave={(event) =>
            {
                const nextTarget = event.relatedTarget;

                if (
                    !(nextTarget instanceof Node)
                    || !event.currentTarget.contains(nextTarget)
                )
                {
                    onDragLeave();
                }
            }}
            onDrop={onDropCard}
        >

            <button
                type="button"
                className={[
                    "m2-matching-pinButton",
                    active ? "m2-matching-pinButtonActive" : "",
                    matched ? "m2-matching-pinButtonMatched" : "",
                    dragOver ? "m2-matching-pinButtonHover" : "",
                ].filter(Boolean).join(" ")}
                aria-label={`${point.title}. Pin teknologi capture.`}
                aria-expanded={active}
                onClick={onSelect}
            >

                <svg
                    viewBox="0 0 90 90"
                    className={"m2-matching-pinArtwork"}
                    aria-hidden="true"
                >

                    <path
                        d="M57 8 L64 0 M69 13 L80 7 M75 22 L87 20"
                        fill="none"
                        stroke="#ffd84e"
                        strokeWidth="5"
                        strokeLinecap="round"
                    />


                    <circle
                        cx="42"
                        cy="43"
                        r="29"
                        fill="#ffffff"
                        stroke="#b6dce9"
                        strokeWidth="2.5"
                    />


                    <circle
                        cx="42"
                        cy="43"
                        r="23"
                        fill="#f3fbff"
                    />


                    <text
                        x="42"
                        y="54"
                        textAnchor="middle"
                        fill="#0876a9"
                        fontSize="33"
                        fontWeight="900"
                    >
                        !
                    </text>

                </svg>


                {matched && (
                    <span className={"m2-matching-pinCheck"}>✓</span>
                )}


                {rejected && (
                    <span className={"m2-matching-pinReject"}>×</span>
                )}

            </button>


            {active && matched && (
                <div
                    className={[
                        "m2-matching-informationBubble",
                        popupPlacement,
                    ].join(" ")}
                    role="status"
                    aria-live="polite"
                >

                    <div className={"m2-matching-bubbleHeader"}>

                        <span className={"m2-matching-bubbleIcon"}>
                            ✓
                        </span>


                        <span className={"m2-matching-bubbleEyebrow"}>
                            TECHNOLOGY MATCHED
                        </span>


                        <button
                            type="button"
                            className={"m2-matching-bubbleClose"}
                            aria-label="Tutup informasi"
                            onClick={onSelect}
                        >
                            ×
                        </button>

                    </div>


                    <strong className={"m2-matching-bubbleTitle"}>
                        {point.title}
                    </strong>


                    <p>
                        {point.description}
                    </p>

                </div>
            )}

        </div>
    );
}


export default function CaptureTechnologyMatching({
    tool,
}: Props)
{

    const technologies: TechnologyCard[] =
        parseJsonSetting<M2TechnologyCard>(
            tool.settings,
            "technologies",
            getInteractionListDefaults<M2TechnologyCard>(
                tool.interactionType,
                "technologies"
            )
        ).map((card) => ({
            ...card,
            image: TECHNOLOGY_IMAGES[card.id] ?? "",
        }));


    const sourceProfiles = parseJsonSetting<M2SourceProfile>(
        tool.settings,
        "profiles",
        getInteractionListDefaults<M2SourceProfile>(
            tool.interactionType,
            "profiles"
        )
    );


    const successFeedback = getStringSetting(
        tool.settings,
        "successFeedback",
        "Teknologi berhasil dicocokkan dengan karakteristik sumber emisi."
    );


    const retryFeedback = getStringSetting(
        tool.settings,
        "retryFeedback",
        "Teknologi belum sesuai. Perhatikan karakteristik sumber emisi."
    );


    const selectedFeedback = getStringSetting(
        tool.settings,
        "selectedFeedback",
        "Pilih pin sumber emisi yang sesuai untuk teknologi ini."
    );


    const completionFeedback = getStringSetting(
        tool.settings,
        "completionFeedback",
        "Teknologi capture perlu disesuaikan dengan kondisi dan karakteristik sumber emisi."
    );

    const [matched, setMatched] =
        useState<Record<string, string>>({});

    const [selectedCard, setSelectedCard] =
        useState<string | null>(null);

    const [draggingCard, setDraggingCard] =
        useState<string | null>(null);

    const [activePin, setActivePin] =
        useState<string | null>(null);

    const [rejectedPin, setRejectedPin] =
        useState<string | null>(null);

    const [dragOverPin, setDragOverPin] =
        useState<string | null>(null);

    const [feedback, setFeedback] =
        useState("Seret kartu teknologi ke pin sumber emisi yang sesuai.");

    const matchedCount = Object.keys(matched).length;


    function attemptMatch(
        pointId: string,
        cardId: string
    )
    {
        const point = sourceProfiles.find(
            (item) => item.id === pointId
        );

        const card = technologies.find(
            (item) => item.id === cardId
        );


        if (!point || !card)
        {
            return;
        }


        if (matched[pointId])
        {
            setFeedback(
                "Pin ini sudah menerima teknologi yang sesuai. Coba sumber emisi lainnya."
            );

            setActivePin(pointId);

            return;
        }


        setRejectedPin(null);
        setDragOverPin(null);


        if (point.acceptedCard === cardId)
        {
            setMatched((current) => ({
                ...current,
                [pointId]: cardId,
            }));

            setActivePin(pointId);

            setFeedback(
                successFeedback
            );
        }
        else
        {
            setRejectedPin(pointId);
            setActivePin(null);

            setFeedback(
                retryFeedback
            );
        }


        setSelectedCard(null);
        setDraggingCard(null);
    }


    function handleCardDragStart(
        event: ReactDragEvent<HTMLButtonElement>,
        cardId: string
    )
    {
        event.dataTransfer.setData("text/plain", cardId);
        event.dataTransfer.effectAllowed = "copy";

        setDraggingCard(cardId);
        setSelectedCard(cardId);

        setFeedback(
            selectedFeedback
        );
    }


    function handleCardDragEnd()
    {
        setDraggingCard(null);
        setDragOverPin(null);
    }


    function handlePinDrop(
        pointId: string,
        event: ReactDragEvent<HTMLDivElement>
    )
    {
        event.preventDefault();
        event.stopPropagation();

        const cardId =
            event.dataTransfer.getData("text/plain");

        if (cardId)
        {
            attemptMatch(pointId, cardId);
        }
    }


    function selectPin(pointId: string)
    {
        if (matched[pointId])
        {
            setActivePin((current) =>
                current === pointId ? null : pointId
            );

            return;
        }

        if (selectedCard)
        {
            attemptMatch(pointId, selectedCard);
            return;
        }

        setFeedback(
            selectedFeedback
        );
    }


    return (
        <section className={"m2-matching-interactionShell"}>

            <header className={"m2-matching-activityHeading"}>
                <p>
                    {tool.instructions
                        || "Seret kartu teknologi ke pin sumber emisi yang sesuai."}
                </p>

            </header>
            
            <div
                className={"m2-matching-layoutViewport"}
                style={{
                    width: "100%",
                    minWidth: 0,
                    overflowX: "auto",
                    overflowY: "hidden",
                }}
            >
                <div
                    className={"m2-matching-matchLayout"}
                    style={{
                        display: "block",
                        width: "100%",
                        minWidth: 0,
                    }}
                >

                    {/* MAIN INDUSTRY IMAGE */}

                    <div
                        className={"m2-matching-mapScene"}
                        style={{
                            position: "relative",
                            display: "block",
                            width: "100%",
                            minWidth: "740px",
                            aspectRatio: "1672 / 941",
                            overflow: "hidden",
                            isolation: "isolate",
                        }}
                    >

                        {/* BACKGROUND */}

                        <div
                            className={"m2-matching-mapMedia"}
                            style={{
                                position: "absolute",
                                inset: 0,
                                zIndex: 0,
                                width: "100%",
                                height: "100%",
                                overflow: "hidden",
                                borderRadius: "18px",
                            }}
                        >

                            <Image
                                src={BACKGROUND}
                                alt="Ilustrasi kawasan industri untuk pencocokan teknologi capture"
                                width={1672}
                                height={941}
                                loading="eager"
                                sizes="(max-width: 900px) 740px, 1100px"
                                className={"m2-matching-mapImage"}
                                style={{
                                    display: "block",
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                }}
                            />

                        </div>


                        {/* INDUSTRY INFORMATION PINS */}

                        <div
                            className={"m2-matching-pinLayer"}
                            role="group"
                            aria-label="Pin profil sumber emisi"
                            style={{
                                position: "absolute",
                                inset: 0,
                                zIndex: 40,
                                pointerEvents: "none",
                            }}
                        >

                            {sourceProfiles.map((point) => (
                                <TechnologyDropPin
                                    key={point.id}
                                    point={point}
                                    matched={Boolean(matched[point.id])}
                                    rejected={rejectedPin === point.id}
                                    active={activePin === point.id}
                                    dragOver={dragOverPin === point.id}
                                    onSelect={() => selectPin(point.id)}
                                    onDropCard={(event) =>
                                        handlePinDrop(point.id, event)
                                    }
                                    onDragEnter={() =>
                                        setDragOverPin(point.id)
                                    }
                                    onDragLeave={() =>
                                        setDragOverPin((current) =>
                                            current === point.id
                                                ? null
                                                : current
                                        )
                                    }
                                />
                            ))}

                        </div>


                        {/* FLOATING TECHNOLOGY CARDS */}

                        <aside
                            className={"m2-matching-cardRail"}
                            aria-label="Pilihan teknologi capture"
                            style={{
                                position: "absolute",
                                top: "3.5%",
                                right: "2%",
                                bottom: "3.5%",
                                width: "21%",
                                zIndex: 20,
                                display: "grid",
                                gridTemplateRows:
                                    "repeat(3, minmax(0, 1fr))",
                                alignContent: "stretch",
                                gap: "9px",
                            }}
                        >

                            {technologies.map((card) => (
                                <button
                                    type="button"
                                    key={card.id}
                                    draggable
                                    className={[
                                        "m2-matching-technologyCard",
                                        draggingCard === card.id
                                            ? "m2-matching-technologyCardDragging"
                                            : "",
                                        selectedCard === card.id
                                            ? "m2-matching-technologyCardSelected"
                                            : "",
                                    ].filter(Boolean).join(" ")}
                                    onDragStart={(event) =>
                                        handleCardDragStart(event, card.id)
                                    }
                                    onDragEnd={handleCardDragEnd}
                                    onClick={() =>
                                    {
                                        setSelectedCard(card.id);

                                        setFeedback(
                                            `${card.title} dipilih. Sekarang tekan pin tujuan pada peta.`
                                        );
                                    }}
                                >

                                    <span
                                        className={"m2-matching-technologyArtwork"}
                                        style={{
                                            position: "relative",
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            minHeight: 0,
                                            overflow: "hidden",
                                            borderRadius: "9px",
                                        }}
                                    >

                                        <Image
                                            src={card.image}
                                            alt={card.title}
                                            width={1448}
                                            height={1086}
                                            sizes="190px"
                                            className={"m2-matching-technologyImage"}
                                            draggable={false}
                                            style={{
                                                display: "block",
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "contain",
                                                objectPosition: "center",
                                            }}
                                        />

                                    </span>
                                        <strong>
                                            {card.title}
                                        </strong>

                                        <small>
                                            {card.description}
                                        </small>
                                </button>
                            ))}

                        </aside>

                    </div>

                </div>

            </div>

            <div
                className={[
                    "m2-matching-feedback",
                    rejectedPin ? "m2-matching-feedbackError" : "",
                    matchedCount > 0 ? "m2-matching-feedbackSuccess" : "",
                ].filter(Boolean).join(" ")}
                role="status"
                aria-live="polite"
            >
                {feedback}
            </div>


            <div className={"m2-matching-matchProgress"}>

                <strong>
                    Profil cocok {matchedCount} / {sourceProfiles.length}
                </strong>

                <div className={"m2-matching-progressTrack"}>

                    <span
                        style={{
                            width: `${matchedCount / sourceProfiles.length * 100}%`,
                        }}
                    />

                </div>

            </div>


            {matchedCount === sourceProfiles.length && (
                <div className={"m2-matching-completion"} role="status">
                    {completionFeedback}
                </div>
            )}
        </section>
    );
}
