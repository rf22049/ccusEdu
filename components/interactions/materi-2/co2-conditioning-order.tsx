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
    type M2ConditioningStep,
} from "@/lib/interactions/registry";

type Props = {
    tool: SlideInteractionTool;
};

type PreparationStep = {
    id: string;
    title: string;
    image: string;
    imageWidth: number;
    imageHeight: number;
    description: string;
};

const STEPS: PreparationStep[] = [
    {
        id: "purification",
        title: "Pemurnian",
        image:
            "/assets/Interaction/Materi%202/Bagian%203/Kartu_1.png",
        imageWidth: 1101,
        imageHeight: 1429,
        description:
            "Komponen pengotor dipisahkan agar aliran CO₂ memenuhi spesifikasi proses berikutnya.",
    },
    {
        id: "drying",
        title: "Pengeringan",
        image:
            "/assets/Interaction/Materi%202/Bagian%203/Kartu_2.png",
        imageWidth: 1100,
        imageHeight: 1429,
        description:
            "Kandungan air dikurangi untuk membantu menjaga kondisi CO₂ dan peralatan.",
    },
    {
        id: "compression",
        title: "Kompresi",
        image:
            "/assets/Interaction/Materi%202/Bagian%203/Kartu_3.png",
        imageWidth: 1100,
        imageHeight: 1429,
        description:
            "CO₂ diberi tekanan sesuai kebutuhan sistem pengangkutan atau proses berikutnya.",
    },
];

const INITIAL_ORDER = [
    "compression",
    "drying",
    "purification",
];


const CORRECT_ORDER = [
    "purification",
    "drying",
    "compression",
];

export default function Co2ConditioningOrder({
    tool,
}: Props)
{
    const configuredSteps = parseJsonSetting<M2ConditioningStep>(
        tool.settings,
        "steps",
        getInteractionListDefaults<M2ConditioningStep>(
            tool.interactionType,
            "steps"
        )
    );


    const steps = STEPS.map((defaultStep) =>
    {
        const configured = configuredSteps.find(
            (item) => item.id === defaultStep.id
        );

        return configured
            ? { ...defaultStep, ...configured }
            : defaultStep;
    });


    const successFeedback = getStringSetting(
        tool.settings,
        "successFeedback",
        "Benar! CO₂ dimurnikan, dikeringkan, lalu dikompresi sesuai kebutuhan proses."
    );


    const retryFeedback = getStringSetting(
        tool.settings,
        "retryFeedback",
        "Belum tepat. Periksa kembali tahap awal pemisahan pengotor."
    );


    const completionFeedback = getStringSetting(
        tool.settings,
        "completionFeedback",
        "CO₂ perlu dipersiapkan agar memenuhi kondisi yang sesuai untuk pengangkutan."
    );

    const draggedIdRef = useRef<string | null>(null);
    const hoveredTargetRef = useRef<string | null>(null);


    // Semua React hooks harus berada di dalam component.
    const [hoveredId, setHoveredId] =
        useState<string | null>(null);

    const [order, setOrder] =
        useState<string[]>(INITIAL_ORDER);

    const [draggedId, setDraggedId] =
        useState<string | null>(null);

    const [checked, setChecked] =
        useState(false);

    const [feedback, setFeedback] =
        useState("");

    const [feedbackKind, setFeedbackKind] =
        useState<"success" | "error">("error");

    const [feedbackVisible, setFeedbackVisible] =
        useState(false);

    const feedbackTimerRef =
        useRef<ReturnType<typeof setTimeout> | null>(null);


    const correct =
        order.every(
            (id, index) => id === CORRECT_ORDER[index]
        );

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
        kind: "success" | "error"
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
        }, 2600);
    }

    function moveCard(
        sourceId: string,
        targetId: string
    )
    {
        if (sourceId === targetId)
        {
            return;
        }


        setOrder((current) =>
        {
            const fromIndex = current.indexOf(sourceId);
            const toIndex = current.indexOf(targetId);

            if (fromIndex < 0 || toIndex < 0)
            {
                return current;
            }


            const next = [...current];

            const moved = next[fromIndex];

            if (moved === undefined)
            {
                return current;
            }


            next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);

            return next;
        });

        setChecked(false);
        hideFeedback();
    }


    function handlePointerDown(
        event: ReactPointerEvent<HTMLButtonElement>,
        cardId: string
    )
    {
        if (event.pointerType === "mouse" && event.button !== 0)
        {
            return;
        }


        event.preventDefault();

        event.currentTarget.setPointerCapture(event.pointerId);

        draggedIdRef.current = cardId;

        hoveredTargetRef.current = null;

        setDraggedId(cardId);

        setChecked(false);
    }


    function handlePointerMove(
        event: ReactPointerEvent<HTMLButtonElement>,
        cardId: string
    )
    {
        if (draggedIdRef.current !== cardId)
        {
            return;
        }

        const target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>("[data-preparation-card]");

        const targetId = target?.dataset.preparationCard;

        if (targetId && targetId !== cardId)
        {
            hoveredTargetRef.current = targetId;
            setHoveredId(targetId);
        }
        else
        {
            hoveredTargetRef.current = null;
            setHoveredId(null);
        }
    }

    function endDrag(
        cardId: string,
        event: ReactPointerEvent<HTMLButtonElement>
    )
    {
        if (draggedIdRef.current !== cardId)
        {
            return;
        }

        const elementUnderPointer = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>("[data-preparation-card]");

        const releaseTargetId =
            elementUnderPointer?.dataset.preparationCard;

        const targetId =
            releaseTargetId && releaseTargetId !== cardId
                ? releaseTargetId
                : hoveredTargetRef.current;

        if (targetId && targetId !== cardId)
        {
            moveCard(cardId, targetId);
        }

        draggedIdRef.current = null;
        hoveredTargetRef.current = null;

        setDraggedId(null);
        setHoveredId(null);
    }

    function cancelDrag(cardId: string)
    {
        if (draggedIdRef.current !== cardId)
        {
            return;
        }

        draggedIdRef.current = null;
        hoveredTargetRef.current = null;

        setDraggedId(null);
        setHoveredId(null);
    }

    function checkOrder()
    {
        setChecked(true);

        if (correct)
        {
            showFeedback(
                successFeedback,
                "success"
            );
        }
        else
        {
            showFeedback(
                retryFeedback,
                "error"
            );
        }
    }


    return (
        <section className={"m2-conditioning-interactionShell"}>

            <header className={"m2-conditioning-activityHeading"}>
                <p>
                    {tool.instructions
                        || "Seret ketiga kartu untuk menyusun tahapan persiapan CO₂."}
                </p>

            </header>

            <div
                className={"m2-conditioning-boardViewport"}
                style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    minWidth: 0,
                    overflowX: "auto",
                    overflowY: "hidden",
                    overscrollBehaviorX: "contain",
                }}
            >
                <div
                    className={"m2-conditioning-orderBoard"}
                    aria-label="Urutan tahapan persiapan CO₂"
                    style={{
                        display: "grid",
                        width: "max(100%, 690px)",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        alignItems: "stretch",
                        gap: "14px",
                    }}
                >

                    {order.map((stepId, index) =>
                    {
                        const step = steps.find(
                            (item) => item.id === stepId
                        );

                        if (!step)
                        {
                            return null;
                        }


                        return (
                            <article
                                key={step.id}
                                className={[
                                    "m2-conditioning-orderSlot",
                                    draggedId === step.id
                                        ? "m2-conditioning-orderSlotDragging"
                                        : "",
                                    hoveredId === step.id
                                        ? "m2-conditioning-orderSlotHover"
                                        : "",
                                ].filter(Boolean).join(" ")}
                                data-preparation-card={step.id}
                            >

                                <span className={"m2-conditioning-stepNumber"}>
                                    {String(index + 1).padStart(2, "0")}
                                </span>


                                <button
                                    type="button"
                                    className={"m2-conditioning-orderCard"}
                                    data-preparation-card={step.id}
                                    onPointerDown={(event) =>
                                        handlePointerDown(event, step.id)
                                    }
                                    onPointerMove={(event) =>
                                        handlePointerMove(event, step.id)
                                    }
                                    onPointerUp={(event) =>
                                        endDrag(step.id, event)
                                    }
                                    onPointerCancel={() =>
                                        cancelDrag(step.id)
                                    }
                                    onKeyDown={(event) =>
                                    {
                                        if (
                                            event.key === "ArrowLeft"
                                            && index > 0
                                        )
                                        {
                                            const previousId = order[index - 1];

                                            if (previousId)
                                            {
                                                event.preventDefault();
                                                moveCard(step.id, previousId);
                                            }
                                        }

                                        if (
                                            event.key === "ArrowRight"
                                            && index < order.length - 1
                                        )
                                        {
                                            const nextId = order[index + 1];

                                            if (nextId)
                                            {
                                                event.preventDefault();
                                                moveCard(step.id, nextId);
                                            }
                                        }
                                    }}
                                    aria-label={`${step.title}. Geser kartu atau gunakan tombol panah kiri dan kanan.`}
                                >

                                    <span
                                        className={"m2-conditioning-cardArtwork"}
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            overflow: "hidden",
                                            borderRadius: "9px",
                                        }}
                                    >

                                        <Image
                                            src={step.image}
                                            alt={step.title}
                                            width={step.imageWidth}
                                            height={step.imageHeight}
                                            sizes="(max-width: 700px) 190px, 220px"
                                            className={"m2-conditioning-cardImage"}
                                            draggable={false}
                                            style={{
                                                display: "block",
                                                width: "100%",
                                                height: "auto",
                                                objectFit: "contain",
                                            }}
                                        />

                                    </span>


                                    <strong>
                                        {step.title}
                                    </strong>


                                    <small>
                                        {step.description}
                                    </small>

                                </button>

                            </article>
                        );
                    })}

                </div>

                {feedbackVisible && (
                    <div
                        className={[
                            "m2-conditioning-feedbackToast",
                            feedbackKind === "success"
                                ? "is-success"
                                : "is-error",
                        ].join(" ")}
                        role="status"
                        aria-live="polite"
                    >
                        {feedback}
                    </div>
                )}
            </div>


            <div className={"m2-conditioning-orderActions"}>

                <span>
                    Geser kartu untuk mengubah urutan.
                </span>

                <button
                    type="button"
                    className={"m2-conditioning-checkButton"}
                    onClick={checkOrder}
                >
                    Periksa Urutan
                </button>

            </div>

            {checked && correct && (
                <div
                    className={"m2-conditioning-completion"}
                    role="status"
                >
                    {completionFeedback}
                </div>
            )}
        </section>
    );
}
