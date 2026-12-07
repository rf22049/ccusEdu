
"use client";

import {
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
} from "react";

import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    getStringSetting,
    parseJsonSetting,
    type M2GasLabel,
} from "@/lib/interactions/registry";

type Props = {
    tool: SlideInteractionTool;
};

type GasKind = "co2" | "nitrogen" | "oxygen";

type GasBubble = {
    id: string;
    kind: GasKind;
    label: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
};


const BACKGROUND =
    "/assets/Interaction/Materi%202/Bagian%202.png";


const INITIAL_GASES: GasBubble[] = [
    /* CO₂ — RED */

    {
        id: "co2-1",
        kind: "co2",
        label: "CO₂",
        x: 10,
        y: 48,
        startX: 10,
        startY: 48,
    },
    {
        id: "co2-2",
        kind: "co2",
        label: "CO₂",
        x: 22,
        y: 58,
        startX: 22,
        startY: 58,
    },
    {
        id: "co2-3",
        kind: "co2",
        label: "CO₂",
        x: 34,
        y: 48,
        startX: 34,
        startY: 48,
    },
    {
        id: "co2-4",
        kind: "co2",
        label: "CO₂",
        x: 38,
        y: 58,
        startX: 38,
        startY: 58,
    },
    {
        id: "co2-5",
        kind: "co2",
        label: "CO₂",
        x: 42,
        y: 48,
        startX: 42,
        startY: 48,
    },


    /* N₂ — BLUE */

    {
        id: "n2-1",
        kind: "nitrogen",
        label: "N₂",
        x: 18,
        y: 48,
        startX: 18,
        startY: 48,
    },
    {
        id: "n2-2",
        kind: "nitrogen",
        label: "N₂",
        x: 30,
        y: 58,
        startX: 30,
        startY: 58,
    },
    {
        id: "n2-3",
        kind: "nitrogen",
        label: "N₂",
        x: 50,
        y: 48,
        startX: 50,
        startY: 48,
    },


    /* O₂ — GREEN */

    {
        id: "o2-1",
        kind: "oxygen",
        label: "O₂",
        x: 14,
        y: 58,
        startX: 14,
        startY: 58,
    },
    {
        id: "o2-2",
        kind: "oxygen",
        label: "O₂",
        x: 26,
        y: 48,
        startX: 26,
        startY: 48,
    },
    {
        id: "o2-3",
        kind: "oxygen",
        label: "O₂",
        x: 46,
        y: 58,
        startX: 46,
        startY: 58,
    },
];

export default function Co2CaptureDrag({
    tool,
}: Props)
{
    const sceneRef = useRef<HTMLDivElement | null>(null);
    const targetRef = useRef<HTMLDivElement | null>(null);
    const draggingIdRef = useRef<string | null>(null);

    const gasLabels = parseJsonSetting<M2GasLabel>(
        tool.settings,
        "gasLabels",
        getInteractionListDefaults<M2GasLabel>(
            tool.interactionType,
            "gasLabels"
        )
    );

    const gasLabelMap: Record<GasKind, string> = {
        co2:
            gasLabels.find((item) => item.kind === "co2")?.label
            ?? "CO₂",

        nitrogen:
            gasLabels.find((item) => item.kind === "nitrogen")?.label
            ?? "N₂",

        oxygen:
            gasLabels.find((item) => item.kind === "oxygen")?.label
            ?? "O₂",
    };

    const targetLabel = getStringSetting(
        tool.settings,
        "targetLabel",
        "CO₂ CAPTURE"
    );

    const successFeedback = getStringSetting(
        tool.settings,
        "successFeedback",
        "Tepat! Gelembung CO₂ berhasil dipisahkan dari campuran gas."
    );

    const wrongGasFeedback = getStringSetting(
        tool.settings,
        "wrongGasFeedback",
        "Gelembung ini bukan CO₂. Jangan masukkan ke area penangkap."
    );

    const missedTargetFeedback = getStringSetting(
        tool.settings,
        "missedTargetFeedback",
        "CO₂ belum masuk ke area penangkap. Coba lagi."
    );

    const returnFeedback = getStringSetting(
        tool.settings,
        "returnFeedback",
        "Hanya gelembung CO₂ yang boleh masuk ke area penangkap."
    );

    const completionFeedback = getStringSetting(
        tool.settings,
        "completionFeedback",
        "Capture membantu memisahkan CO₂ dari aliran gas sebelum dilepaskan ke atmosfer."
    );

    const configuredGases = INITIAL_GASES.map((bubble) => ({
        ...bubble,
        label: gasLabelMap[bubble.kind],
    }));

    const [gases, setGases] =
        useState<GasBubble[]>(configuredGases);

    const [draggingId, setDraggingId] =
        useState<string | null>(null);

    const [capturedIds, setCapturedIds] =
        useState<string[]>([]);

    const [targetActive, setTargetActive] =
        useState(false);

    const [feedback, setFeedback] =
        useState("");

    const [feedbackKind, setFeedbackKind] =
        useState<"neutral" | "success" | "error">("neutral");

    const [feedbackVisible, setFeedbackVisible] =
        useState(false);

    const feedbackTimerRef =
        useRef<ReturnType<typeof setTimeout> | null>(null);

    const capturedCount = capturedIds.length;

    useEffect(() =>
    {
        return () =>
        {
            if (feedbackTimerRef.current !== null)
            {
                clearTimeout(feedbackTimerRef.current);
            }
        };
    }, []);


    function hideFeedback()
    {
        if (feedbackTimerRef.current !== null)
        {
            clearTimeout(feedbackTimerRef.current);
            feedbackTimerRef.current = null;
        }

        setFeedbackVisible(false);
    }


    function showFeedback(
        message: string,
        kind: "neutral" | "success" | "error"
    )
    {
        if (feedbackTimerRef.current !== null)
        {
            clearTimeout(feedbackTimerRef.current);
        }

        setFeedback(message);
        setFeedbackKind(kind);
        setFeedbackVisible(true);

        feedbackTimerRef.current = setTimeout(() =>
        {
            setFeedbackVisible(false);
            feedbackTimerRef.current = null;
        }, 2500);
    }


    function updateBubblePosition(
        id: string,
        clientX: number,
        clientY: number
    )
    {
        const rect = sceneRef.current?.getBoundingClientRect();

        if (!rect || rect.width <= 0 || rect.height <= 0)
        {
            return;
        }


        const x = Math.max(
            3,
            Math.min(
                97,
                ((clientX - rect.left) / rect.width) * 100
            )
        );

        const y = Math.max(
            4,
            Math.min(
                96,
                ((clientY - rect.top) / rect.height) * 100
            )
        );


        setGases((current) =>
            current.map((bubble) =>
                bubble.id === id
                    ? { ...bubble, x, y }
                    : bubble
            )
        );


        const targetRect =
            targetRef.current?.getBoundingClientRect();


        const isOverTarget = Boolean(
            targetRect
            && clientX >= targetRect.left
            && clientX <= targetRect.right
            && clientY >= targetRect.top
            && clientY <= targetRect.bottom
        );


        setTargetActive(isOverTarget);
    }


    function returnBubbleHome(id: string)
    {
        setGases((current) =>
            current.map((bubble) =>
                bubble.id === id
                    ? {
                        ...bubble,
                        x: bubble.startX,
                        y: bubble.startY,
                    }
                    : bubble
            )
        );
    }


    function finishDrag(
        id: string,
        clientX: number,
        clientY: number
    )
    {
        const bubble = gases.find(
            (item) => item.id === id
        );

        const targetRect =
            targetRef.current?.getBoundingClientRect();


        if (!bubble || !targetRect)
        {
            returnBubbleHome(id);

            setDraggingId(null);
            draggingIdRef.current = null;
            setTargetActive(false);

            return;
        }


        const droppedOnTarget =
            clientX >= targetRect.left
            && clientX <= targetRect.right
            && clientY >= targetRect.top
            && clientY <= targetRect.bottom;


        if (droppedOnTarget && bubble.kind === "co2")
        {
            setCapturedIds((current) =>
                current.includes(id)
                    ? current
                    : [...current, id]
            );

            setGases((current) =>
                current.filter((item) => item.id !== id)
            );

            showFeedback(
                successFeedback,
                "success"
            );
        }
        else
        {
            returnBubbleHome(id);

            if (droppedOnTarget)
            {
                showFeedback(
                    wrongGasFeedback,
                    "error"
                );
            }
            else if (bubble.kind === "co2")
            {
                showFeedback(
                    missedTargetFeedback,
                    "neutral"
                );
            }
            else
            {
                showFeedback(
                    returnFeedback,
                    "error"
                );
            }
        }

        setDraggingId(null);
        draggingIdRef.current = null;
        setTargetActive(false);
    }


    function handlePointerDown(
        event: ReactPointerEvent<HTMLButtonElement>,
        bubbleId: string
    )
    {
        if (event.pointerType === "mouse" && event.button !== 0)
        {
            return;
        }

        event.preventDefault();

        event.currentTarget.setPointerCapture(event.pointerId);

        draggingIdRef.current = bubbleId;

        setDraggingId(bubbleId);
        hideFeedback();
    }


    function handlePointerMove(
        event: ReactPointerEvent<HTMLButtonElement>,
        bubbleId: string
    )
    {
        if (draggingIdRef.current !== bubbleId)
        {
            return;
        }

        updateBubblePosition(
            bubbleId,
            event.clientX,
            event.clientY
        );
    }


    function handlePointerUp(
        event: ReactPointerEvent<HTMLButtonElement>,
        bubbleId: string
    )
    {
        if (draggingIdRef.current !== bubbleId)
        {
            return;
        }

        finishDrag(
            bubbleId,
            event.clientX,
            event.clientY
        );
    }


    function handlePointerCancel(bubbleId: string)
    {
        if (draggingIdRef.current !== bubbleId)
        {
            return;
        }

        returnBubbleHome(bubbleId);

        draggingIdRef.current = null;

        setDraggingId(null);
        setTargetActive(false);
    }


    return (
        <section className={"m2-capture-interactionShell"}>

            <header className={"m2-capture-activityHeading"}>
                <p>
                    {tool.instructions
                        || "Seret gelembung merah CO₂ menuju area penangkap. Gelembung biru dan hijau harus dikembalikan."}
                </p>

            </header>


            <div
                ref={sceneRef}
                className={"m2-capture-captureScene"}
                style={{
                    position: "relative",
                    display: "block",
                    isolation: "isolate",
                    width: "100%",
                    aspectRatio: "1671 / 941",
                    overflow: "hidden",
                    touchAction: "none",
                }}
            >

                {/* BACKGROUND */}
                <div
                    className={"m2-capture-sceneMedia"}
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 0,
                        width: "100%",
                        height: "100%",
                        overflow: "hidden",
                    }}
                >
                    <Image
                        src={BACKGROUND}
                        alt="Aliran campuran gas menuju fasilitas pemisahan CO₂"
                        width={1671}
                        height={941}
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className={"m2-capture-sceneImage"}
                        style={{
                            display: "block",
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />

                </div>


                {/* CAPTURE TARGET */}

                <div
                    ref={targetRef}
                    className={[
                        "m2-capture-captureTarget",
                        targetActive ? "m2-capture-captureTargetActive" : "",
                    ].filter(Boolean).join(" ")}
                    aria-label="Area penangkap CO₂"
                >

                    <span className={"m2-capture-targetLabel"}>
                        {targetLabel}
                    </span>

                    <strong>
                        {capturedCount} / 5
                    </strong>

                    <small>
                        Area Penangkap
                    </small>

                </div>


                {/* FLOATING GAS LAYER */}
                <div
                    className={"m2-capture-gasLayer"}
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 5,
                        overflow: "visible",
                        pointerEvents: "none",
                    }}
                >

                    {gases.map((bubble, index) =>
                    {
                        const gasClass =
                            bubble.kind === "co2"
                                ? "m2-capture-gasCo2"
                                : bubble.kind === "nitrogen"
                                    ? "m2-capture-gasNitrogen"
                                    : "m2-capture-gasOxygen";


                        return (
                            <button
                                type="button"
                                key={bubble.id}
                                className={[
                                    "m2-capture-gasBubble",
                                    gasClass,
                                    draggingId === bubble.id
                                        ? "m2-capture-gasDragging"
                                        : "",
                                ].filter(Boolean).join(" ")}
                                style={{
                                    left: `${bubble.x}%`,
                                    top: `${bubble.y}%`,
                                    animationDelay: `${index * .2}s`,
                                }}
                                onPointerDown={(event) =>
                                    handlePointerDown(event, bubble.id)
                                }
                                onPointerMove={(event) =>
                                    handlePointerMove(event, bubble.id)
                                }
                                onPointerUp={(event) =>
                                    handlePointerUp(event, bubble.id)
                                }
                                onPointerCancel={() =>
                                    handlePointerCancel(bubble.id)
                                }
                                aria-label={`Seret gelembung ${bubble.label}`}
                            >

                                <span className={"m2-capture-gasShine"} />

                                <strong>
                                    {bubble.label}
                                </strong>

                            </button>
                        );
                    })}

                </div>

                {feedbackVisible && (
                    <div
                        className={[
                            "m2-capture-feedbackToast",
                            feedbackKind === "success"
                                ? "is-success"
                                : "",
                            feedbackKind === "error"
                                ? "is-error"
                                : "",
                        ].filter(Boolean).join(" ")}
                        role="status"
                        aria-live="polite"
                    >
                        {feedback}
                    </div>
                )}
            </div>


            <div className={"m2-capture-gasLegend"}>
                <span>
                    <i className={"m2-capture-legendCo2"} />
                    Merah · {gasLabelMap.co2}
                </span>

                <span>
                    <i className={"m2-capture-legendNitrogen"} />
                    Biru · {gasLabelMap.nitrogen}
                </span>

                <span>
                    <i className={"m2-capture-legendOxygen"} />
                    Hijau · {gasLabelMap.oxygen}
                </span>
            </div>
            
            {capturedCount === 5 && (
                <div
                    className={"m2-capture-completion"}
                    role="status"
                >
                    {completionFeedback}
                </div>
            )}

        </section>
    );
}
