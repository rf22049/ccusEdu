
"use client";

import {
    useId,
    useState,
    type DragEvent,
    type ReactElement,
    type ReactNode,
} from "react";

import type {
    InteractionKind,
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    getNumberSetting,
    getStringSetting,
    parseJsonObjectSetting,
    parseJsonSetting,
    type ChoiceOption,
    type DecisionChoice,
    type DragDropItem,
    type ExploreItem,
    type HotspotItem,
    type ProcessStep,
    type ScenarioDefinition,
} from "@/lib/interactions/registry";

/* =====================================================
   MATERI 01 — PENGANTAR CCS
===================================================== */
import Co2BubbleDiscover from
    "@/components/interactions/materi-1/co2-bubble-discover";

import GreenhouseSlider from
    "@/components/interactions/materi-1/greenhouse-slider";

import CcsProcessDiagram from
    "@/components/interactions/materi-1/ccs-process-diagram";

/* =====================================================
   MATERI 02 — CARBON CAPTURE
===================================================== */

import EmissionSourceExploration from
    "@/components/interactions/materi-2/emission-source-exploration";

import Co2CaptureDrag from
    "@/components/interactions/materi-2/co2-capture-drag";

import Co2ConditioningOrder from
    "@/components/interactions/materi-2/co2-conditioning-order";

import CaptureTechnologyMatching from
    "@/components/interactions/materi-2/capture-technology-matching";

/* =====================================================
   MATERI 03 — CARBON UTILIZATION
===================================================== */

import Co2FeedstockExploration from
    "@/components/interactions/materi-3/co2-feedstock-exploration";

import CarbonFateExploration from
    "@/components/interactions/materi-3/carbon-fate-exploration";

import MineralizationStages from
    "@/components/interactions/materi-3/mineralization-stages";

import UtilizationScenarioComparison from
    "@/components/interactions/materi-3/utilization-scenario-comparison";

type RendererProps = {
    tool: SlideInteractionTool;
};

type ActivityFrameProps = {
    tool: SlideInteractionTool;
    children: ReactNode;
};

function ActivityFrame({
    tool,
    children,
}: ActivityFrameProps)
{
    return (
        <section className="ccus-interaction">

            <header className="ccus-interaction-header">
                <span>
                    INTERACTIVE LEARNING
                </span>

                <h3>
                    {tool.title}
                </h3>

                {tool.instructions && (
                    <p>
                        {tool.instructions}
                    </p>
                )}
            </header>

            {children}

        </section>
    );
}


/* =========================================================
   TEMPORARY SVG SCENES
========================================================= */

function Scene({
    kind,
    progress = 50,
    activeStep = 0,
    stepCount = 3,
}: {
    kind: InteractionKind;
    progress?: number;
    activeStep?: number;
    stepCount?: number;
})
{
    const safeProgress = Math.max(
        0,
        Math.min(100, progress)
    );

    const safeStepCount = Math.max(1, stepCount);
    const sceneGradientId =
    `ccus-scene-sky-${useId().replace(/:/g, "")}`;


    return (
        <svg
            className={`ccus-interaction-scene ccus-interaction-scene-${kind}`}
            viewBox="0 0 640 250"
            role="img"
            aria-label={`Ilustrasi sementara ${kind}`}
        >

            <defs>
                <linearGradient
                    id={sceneGradientId}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop offset="0%" stopColor="#EAF7FF" />
                    <stop offset="100%" stopColor="#D4ECF7" />
                </linearGradient>
            </defs>


            <rect
                width="640"
                height="250"
                rx="20"
                fill={`url(#${sceneGradientId})`}
            />


            {/* CLICK & EXPLORE */}

            {kind === "click-explore" && (
                <>
                    <path
                        d="M0 190H640V250H0Z"
                        fill="#D5EBDD"
                    />

                    <rect
                        x="65"
                        y="82"
                        width="180"
                        height="110"
                        rx="12"
                        fill="#8AB9CE"
                    />

                    <path
                        d="M95 82V47H155V82M175 82V34H220V82"
                        fill="none"
                        stroke="#456D83"
                        strokeWidth="12"
                        strokeLinecap="round"
                    />

                    <path
                        d="M245 137H355V112H480"
                        fill="none"
                        stroke="#1685C5"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    <rect
                        x="465"
                        y="76"
                        width="105"
                        height="116"
                        rx="14"
                        fill="#B6D9E8"
                        stroke="#1685C5"
                        strokeWidth="5"
                    />

                    <circle
                        cx="390"
                        cy="112"
                        r="14"
                        fill="#B8E64A"
                    />

                    <circle
                        cx="420"
                        cy="112"
                        r="9"
                        fill="#B8E64A"
                    />
                </>
            )}


            {/* IMAGE HOTSPOT */}
            {kind === "image-hotspot" && (
                <>
                    <path
                        d="M0 55Q160 25 320 55T640 50V98H0Z"
                        fill="#78B96D"
                    />

                    <path
                        d="M0 96Q160 72 320 100T640 95V145H0Z"
                        fill="#DDBD7D"
                    />

                    <path
                        d="M0 143Q160 121 320 148T640 143V197H0Z"
                        fill="#B18B5F"
                    />

                    <path
                        d="M0 194Q160 176 320 200T640 193V250H0Z"
                        fill="#80664E"
                    />

                    <path
                        d="M320 15V205"
                        stroke="#456C83"
                        strokeWidth="18"
                        strokeLinecap="round"
                    />

                    <path
                        d="M320 155C245 174 250 220 320 231C390 220 395 174 320 155Z"
                        fill="#6ACAD8"
                        stroke="#1685C5"
                        strokeWidth="4"
                    />

                    <text
                        x="320"
                        y="207"
                        fill="#073B65"
                        fontSize="23"
                        fontWeight="800"
                        textAnchor="middle"
                    >
                        CO₂
                    </text>
                </>
            )}


            {/* SLIDER SIMULATION */}
            {kind === "slider-simulation" && (
                <>
                    <path
                        d="M0 185Q110 160 220 185T440 183T640 183V250H0Z"
                        fill="#C7E4D2"
                    />

                    <path
                        d="M0 70Q100 55 200 70T400 70T640 70"
                        fill="none"
                        stroke="#1685C5"
                        strokeWidth="5"
                        strokeDasharray="12 9"
                    />

                    {Array.from({
                        length: Math.max(
                            1,
                            Math.round(safeProgress / 6)
                        ),
                    }).map((_, index) => (
                        <circle
                            key={index}
                            cx={45 + (index % 10) * 61}
                            cy={100 + (Math.floor(index / 10) % 2) * 27}
                            r={6 + (index % 3) * 2}
                            fill="#1685C5"
                            opacity="0.68"
                        />
                    ))}

                    <rect
                        x="55"
                        y="204"
                        width="530"
                        height="16"
                        rx="8"
                        fill="#FFFFFF"
                        stroke="#A9C8D8"
                        strokeWidth="2"
                    />

                    <rect
                        x="55"
                        y="204"
                        width={530 * safeProgress / 100}
                        height="16"
                        rx="8"
                        fill="#25A66A"
                    />
                </>
            )}


            {/* DRAG AND DROP */}
            {kind === "drag-and-drop" && (
                <>
                    <rect
                        x="55"
                        y="83"
                        width="190"
                        height="105"
                        rx="12"
                        fill="#8AB9CE"
                    />

                    <path
                        d="M90 83V44H145V83M174 83V30H213V83"
                        fill="none"
                        stroke="#456D83"
                        strokeWidth="12"
                        strokeLinecap="round"
                    />

                    <path
                        d="M245 135H350M335 118L357 135L335 152"
                        stroke="#1685C5"
                        strokeWidth="9"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    <rect
                        x="390"
                        y="65"
                        width="165"
                        height="125"
                        rx="16"
                        fill="#E5F4E9"
                        stroke="#25A66A"
                        strokeWidth="5"
                        strokeDasharray="10 7"
                    />

                    <circle cx="445" cy="110" r="12" fill="#1685C5" />
                    <circle cx="485" cy="135" r="9" fill="#1685C5" />
                    <circle cx="520" cy="101" r="7" fill="#1685C5" />
                </>
            )}


            {/* SEQUENCE BUILDER */}

            {kind === "sequence-builder" && (
                <>
                    {[0, 1, 2].map((index) => (
                        <g
                            key={index}
                            transform={`translate(${70 + index * 190} 67)`}
                        >
                            <rect
                                width="130"
                                height="112"
                                rx="18"
                                fill={
                                    index === activeStep
                                        ? "#25A66A"
                                        : "#1685C5"
                                }
                                opacity="0.94"
                            />

                            <circle
                                cx="65"
                                cy="45"
                                r="20"
                                fill="#FFFFFF"
                                opacity="0.92"
                            />

                            <path
                                d="M55 45H75M65 35V55"
                                stroke="#1685C5"
                                strokeWidth="5"
                                strokeLinecap="round"
                            />

                            <path
                                d="M35 83H95"
                                stroke="#FFFFFF"
                                strokeWidth="6"
                                strokeLinecap="round"
                                opacity="0.78"
                            />
                        </g>
                    ))}

                    <path
                        d="M200 122H245M235 112L245 122L235 132M390 122H435M425 112L435 122L425 132"
                        fill="none"
                        stroke="#073B65"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </>
            )}


            {/* MULTIPLE CHOICE */}

            {kind === "multiple-choice" && (
                <>
                    <circle
                        cx="320"
                        cy="116"
                        r="75"
                        fill="#FFFFFF"
                        stroke="#1685C5"
                        strokeWidth="8"
                    />

                    <path
                        d="M294 95C294 77 308 67 324 67C341 67 353 78 353 94C353 110 340 116 329 127C323 133 322 139 322 147"
                        fill="none"
                        stroke="#1685C5"
                        strokeWidth="10"
                        strokeLinecap="round"
                    />

                    <circle
                        cx="322"
                        cy="171"
                        r="6"
                        fill="#25A66A"
                    />
                </>
            )}


            {/* DECISION PATH */}

            {kind === "decision-path" && (
                <>
                    <circle
                        cx="320"
                        cy="48"
                        r="24"
                        fill="#073B65"
                    />

                    <path
                        d="M320 72V105M320 105L160 160M320 105L480 160"
                        fill="none"
                        stroke="#1685C5"
                        strokeWidth="7"
                        strokeLinecap="round"
                    />

                    <rect
                        x="70"
                        y="153"
                        width="180"
                        height="58"
                        rx="15"
                        fill="#B8E64A"
                    />

                    <rect
                        x="390"
                        y="153"
                        width="180"
                        height="58"
                        rx="15"
                        fill="#B9DDEB"
                    />
                </>
            )}


            {/* SCENARIO COMPARE */}

            {kind === "scenario-compare" && (
                <>
                    <rect
                        x="35"
                        y="42"
                        width="265"
                        height="168"
                        rx="18"
                        fill="#E3F2E8"
                        stroke="#25A66A"
                        strokeWidth="4"
                    />

                    <rect
                        x="340"
                        y="42"
                        width="265"
                        height="168"
                        rx="18"
                        fill="#E5F2F8"
                        stroke="#1685C5"
                        strokeWidth="4"
                    />

                    <path
                        d="M65 160H265M370 160H570"
                        stroke="#8BB5A5"
                        strokeWidth="8"
                        strokeLinecap="round"
                    />

                    <circle cx="165" cy="105" r="27" fill="#25A66A" />
                    <circle cx="470" cy="105" r="27" fill="#1685C5" />
                </>
            )}


            {/* QUIZ */}

            {kind === "quiz-feedback" && (
                <>
                    <circle
                        cx="320"
                        cy="116"
                        r="75"
                        fill="#FFFFFF"
                        stroke="#1685C5"
                        strokeWidth="8"
                    />

                    <path
                        d="M294 95C294 77 308 67 324 67C341 67 353 78 353 94C353 110 340 116 329 127C323 133 322 139 322 147"
                        fill="none"
                        stroke="#1685C5"
                        strokeWidth="10"
                        strokeLinecap="round"
                    />

                    <circle cx="322" cy="171" r="6" fill="#25A66A" />
                </>
            )}


            {/* PROCESS ANIMATION */}

            {kind === "process-animation" && (
                <>
                    {Array.from({ length: safeStepCount }).map((_, index) =>
                    {
                        const width = Math.min(
                            104,
                            540 / safeStepCount - 12
                        );

                        const x = 50 + index * (540 / safeStepCount);
                        const active = index <= activeStep;

                        return (
                            <g key={index}>
                                <rect
                                    x={x}
                                    y="82"
                                    width={width}
                                    height="82"
                                    rx="14"
                                    fill={active ? "#25A66A" : "#B9DDEB"}
                                />

                                <circle
                                    cx={x + width / 2}
                                    cy="111"
                                    r="15"
                                    fill="#FFFFFF"
                                    opacity="0.92"
                                />

                                <path
                                    d={`M${x + width / 2 - 7} 111h14`}
                                    stroke={active ? "#25A66A" : "#1685C5"}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />
                            </g>
                        );
                    })}
                </>
            )}

        </svg>
    );
}

function getList<T>(
    tool: SlideInteractionTool,
    key: string
): T[]
{
    return parseJsonSetting<T>(
        tool.settings,
        key,
        getInteractionListDefaults<T>(
            tool.interactionType,
            key
        )
    );
}

function shuffleIds<T extends { id: string }>(
    items: T[]
): string[]
{
    const values = items.map((item) => item.id);

    for (let index = values.length - 1; index > 0; index -= 1)
    {
        const target = Math.floor(
            Math.random() * (index + 1)
        );

        [values[index], values[target]] =
            [values[target], values[index]];
    }

    return values;
}


/* =========================================================
   01 — CLICK & EXPLORE
========================================================= */

function ClickExplore({ tool }: RendererProps)
{
    const items = getList<ExploreItem>(
        tool,
        "items",
    );

    const [opened, setOpened] = useState<string | null>(null);

    const active = items.find(
        (item) => item.id === opened
    );


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="click-explore" />

            <div className="ccus-interaction-items">

                {items.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        className={
                            opened === item.id
                                ? "ccus-interaction-choice is-selected"
                                : "ccus-interaction-choice"
                        }
                        onClick={() =>
                            setOpened(
                                opened === item.id
                                    ? null
                                    : item.id
                            )
                        }
                    >
                        <span className="ccus-interaction-choice-index">
                            {String(index + 1).padStart(2, "0")}
                        </span>

                        <span>{item.label}</span>

                        <span aria-hidden="true">
                            {opened === item.id ? "−" : "+"}
                        </span>
                    </button>
                ))}

            </div>


            {active && (
                <div className="ccus-interaction-feedback" role="status">
                    <strong>{active.label}</strong>
                    <p>{active.description}</p>
                </div>
            )}


            {items.length === 0 && (
                <div className="ccus-interaction-empty">
                    Belum ada objek untuk dijelajahi.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   02 — IMAGE HOTSPOT
========================================================= */

function ImageHotspot({ tool }: RendererProps)
{
    const hotspots = getList<HotspotItem>(
        tool,
        "hotspots",
    );

    const [activeId, setActiveId] =
        useState<string | null>(null);

    const active = hotspots.find(
        (item) => item.id === activeId
    );


    return (
        <ActivityFrame tool={tool}>

            <div className="ccus-hotspot-scene">

                <Scene kind="image-hotspot" />


                {hotspots.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        className={
                            activeId === item.id
                                ? "ccus-hotspot-pin is-active"
                                : "ccus-hotspot-pin"
                        }
                        style={{
                            left: `${Math.max(0, Math.min(100, item.x))}%`,
                            top: `${Math.max(0, Math.min(100, item.y))}%`,
                        }}
                        onClick={() =>
                            setActiveId(
                                activeId === item.id
                                    ? null
                                    : item.id
                            )
                        }
                        aria-label={`Hotspot ${index + 1}: ${item.label}`}
                    >
                        {index + 1}
                    </button>
                ))}

            </div>


            <div className="ccus-interaction-hotspot-list">

                {hotspots.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        className={
                            activeId === item.id
                                ? "ccus-interaction-choice is-selected"
                                : "ccus-interaction-choice"
                        }
                        onClick={() => setActiveId(item.id)}
                    >
                        <span className="ccus-interaction-choice-index">
                            {index + 1}
                        </span>

                        {item.label}
                    </button>
                ))}

            </div>


            {active && (
                <div className="ccus-interaction-feedback" role="status">
                    <strong>{active.label}</strong>
                    <p>{active.description}</p>
                </div>
            )}


            {hotspots.length === 0 && (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan hotspot.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   03 — SLIDER SIMULATION
========================================================= */

function SliderSimulation({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const min = getNumberSetting(settings, "min", 0);

    const max = Math.max(
        min + 1,
        getNumberSetting(settings, "max", 100)
    );

    const initial = Math.max(
        min,
        Math.min(
            max,
            getNumberSetting(settings, "initial", 50)
        )
    );

    const [value, setValue] = useState(initial);

    const percentage = Math.max(
        0,
        Math.min(
            100,
            ((value - min) / (max - min)) * 100
        )
    );

    const low = Math.max(
        0,
        Math.min(
            100,
            getNumberSetting(settings, "lowThreshold", 34)
        )
    );

    const high = Math.max(
        low,
        Math.min(
            100,
            getNumberSetting(settings, "highThreshold", 67)
        )
    );

    const level = percentage < low
        ? "low"
        : percentage < high
            ? "medium"
            : "high";

    const label = getStringSetting(
        settings,
        `${level}Label`,
        level === "low"
            ? "Rentang rendah"
            : level === "medium"
                ? "Rentang sedang"
                : "Rentang tinggi"
    );

    const feedback = getStringSetting(
        settings,
        `${level}Feedback`,
        "Amati perubahan nilai pada simulasi."
    );


    return (
        <ActivityFrame tool={tool}>

            <Scene
                kind="slider-simulation"
                progress={percentage}
            />


            <div className="ccus-interaction-slider">

                <label>
                    <span>
                        {getStringSetting(
                            settings,
                            "variableLabel",
                            "Parameter simulasi"
                        )}
                    </span>

                    <strong>
                        {value}{" "}
                        {getStringSetting(settings, "unit", "%")}
                    </strong>
                </label>


                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={(event) =>
                        setValue(Number(event.target.value))
                    }
                />


                <div className="ccus-slider-scale">
                    <span>{min}</span>
                    <span>{max}</span>
                </div>


                <div
                    className={`ccus-interaction-feedback is-${level}`}
                    role="status"
                >
                    <strong>{label}</strong>
                    <p>{feedback}</p>
                </div>

            </div>

        </ActivityFrame>
    );
}


/* =========================================================
   04 — DRAG AND DROP
========================================================= */

function DragAndDrop({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const items = getList<DragDropItem>(
        tool,
        "items",
    );

    const [placed, setPlaced] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [dragging, setDragging] = useState<string | null>(null);

    const acceptedItems = items.filter(
        (item) => item.accepted
    );

    const complete = acceptedItems.length > 0
        && acceptedItems.every(
            (item) => placed.includes(item.id)
        );


    function placeItem(id: string)
    {
        const item = items.find(
            (entry) => entry.id === id
        );

        if (!item || placed.includes(id))
        {
            return;
        }

        if (!item.accepted)
        {
            setFeedback(item.feedback);
            return;
        }

        setPlaced((current) => [
            ...current,
            id,
        ]);

        setFeedback(
            item.feedback
            || getStringSetting(
                settings,
                "successFeedback",
                "Tepat!"
            )
        );
    }


    function handleDrop(event: DragEvent<HTMLDivElement>)
    {
        event.preventDefault();

        const id = event.dataTransfer.getData("text/plain");

        if (id)
        {
            placeItem(id);
        }

        setDragging(null);
    }


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="drag-and-drop" />


            <div className="ccus-interaction-drag-layout">

                <div className="ccus-interaction-drag-items">

                    {items.map((item) => (
                        <button
                            type="button"
                            key={item.id}
                            draggable={!placed.includes(item.id)}
                            disabled={placed.includes(item.id)}
                            className={
                                dragging === item.id
                                    ? "ccus-drag-item is-dragging"
                                    : "ccus-drag-item"
                            }
                            onDragStart={(event) =>
                            {
                                setDragging(item.id);

                                event.dataTransfer.setData(
                                    "text/plain",
                                    item.id
                                );

                                event.dataTransfer.effectAllowed = "move";
                            }}
                            onDragEnd={() => setDragging(null)}
                            onClick={() => placeItem(item.id)}
                        >
                            {item.label}

                            <small>
                                {placed.includes(item.id)
                                    ? "Ditempatkan"
                                    : "Seret / ketuk"}
                            </small>
                        </button>
                    ))}

                </div>


                <div
                    className="ccus-drop-target"
                    onDragOver={(event) =>
                        event.preventDefault()
                    }
                    onDrop={handleDrop}
                >
                    <strong>
                        {getStringSetting(
                            settings,
                            "targetLabel",
                            "Area tujuan"
                        )}
                    </strong>

                    <span>
                        {placed.length} objek ditempatkan
                    </span>

                    <div className="ccus-drop-target-items">
                        {placed.map((id) => (
                            <span key={id}>
                                {items.find(
                                    (item) => item.id === id
                                )?.label}
                            </span>
                        ))}
                    </div>

                </div>

            </div>


            {feedback && (
                <div className="ccus-interaction-feedback" role="status">
                    {feedback}
                </div>
            )}


            {complete && (
                <div
                    className="ccus-interaction-feedback is-success"
                    role="status"
                >
                    {getStringSetting(
                        settings,
                        "successFeedback",
                        "Semua objek yang tepat sudah ditempatkan."
                    )}

                    <button
                        type="button"
                        className="ccus-interaction-text-button"
                        onClick={() =>
                        {
                            setPlaced([]);
                            setFeedback(null);
                        }}
                    >
                        Ulangi aktivitas
                    </button>
                </div>
            )}


            {items.length === 0 && (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan objek.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   05 — SEQUENCE BUILDER
========================================================= */

function SequenceBuilder({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const steps = getList<ProcessStep>(
        tool,
        "steps",
    );

    const [order, setOrder] = useState<string[]>(() =>
        shuffleIds(steps)
    );

    const [result, setResult] = useState<
        "success" | "retry" | null
    >(null);


    function move(index: number, direction: number)
    {
        const target = index + direction;

        if (
            target < 0
            || target >= order.length
        )
        {
            return;
        }

        const next = [...order];

        const [item] = next.splice(index, 1);

        next.splice(target, 0, item);

        setOrder(next);
        setResult(null);
    }


    function check()
    {
        const correct = steps.every(
            (step, index) => order[index] === step.id
        );

        setResult(
            correct
                ? "success"
                : "retry"
        );
    }


    function reset()
    {
        setOrder(shuffleIds(steps));
        setResult(null);
    }


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="sequence-builder" />


            <div className="ccus-interaction-sequence">

                {order.map((id, index) =>
                {
                    const step = steps.find(
                        (item) => item.id === id
                    );

                    if (!step)
                    {
                        return null;
                    }

                    return (
                        <div
                            className="ccus-sequence-item"
                            key={id}
                        >

                            <span className="ccus-sequence-number">
                                {index + 1}
                            </span>


                            <div className="ccus-sequence-copy">
                                <strong>{step.title}</strong>
                                <small>{step.description}</small>
                            </div>


                            <div className="ccus-sequence-controls">

                                <button
                                    type="button"
                                    disabled={index === 0}
                                    onClick={() => move(index, -1)}
                                    aria-label="Pindah ke atas"
                                >
                                    ↑
                                </button>

                                <button
                                    type="button"
                                    disabled={index === order.length - 1}
                                    onClick={() => move(index, 1)}
                                    aria-label="Pindah ke bawah"
                                >
                                    ↓
                                </button>

                            </div>

                        </div>
                    );
                })}

            </div>


            <div className="ccus-interaction-actions">

                <button
                    type="button"
                    className="ccus-interaction-primary"
                    onClick={check}
                >
                    Periksa Urutan
                </button>

                <button
                    type="button"
                    className="ccus-interaction-secondary"
                    onClick={reset}
                >
                    Acak Ulang
                </button>

            </div>


            {result === "success" && (
                <div
                    className="ccus-interaction-feedback is-success"
                    role="status"
                >
                    {getStringSetting(
                        settings,
                        "successFeedback",
                        "Urutannya benar!"
                    )}
                </div>
            )}


            {result === "retry" && (
                <div
                    className="ccus-interaction-feedback is-error"
                    role="status"
                >
                    {getStringSetting(
                        settings,
                        "retryFeedback",
                        "Belum tepat. Periksa kembali urutannya."
                    )}
                </div>
            )}


            {steps.length === 0 && (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan tahapan.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   06 — MULTIPLE CHOICE
========================================================= */

function MultipleChoice({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const options = getList<ChoiceOption>(
        tool,
        "options",
    );

    const [selected, setSelected] = useState<string | null>(null);

    const option = options.find(
        (item) => item.id === selected
    );


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="multiple-choice" />


            <div className="ccus-interaction-question">
                <strong>
                    {getStringSetting(
                        settings,
                        "question",
                        "Pilih jawaban yang tepat."
                    )}
                </strong>
            </div>


            <div className="ccus-interaction-options">

                {options.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        className={
                            selected === item.id
                                ? "ccus-interaction-option is-selected"
                                : "ccus-interaction-option"
                        }
                        onClick={() => setSelected(item.id)}
                    >
                        <span>
                            {String.fromCharCode(65 + index)}
                        </span>

                        {item.label}
                    </button>
                ))}

            </div>


            {option && (
                <div
                    className={
                        option.correct
                            ? "ccus-interaction-feedback is-success"
                            : "ccus-interaction-feedback is-error"
                    }
                    role="status"
                >
                    <strong>
                        {option.correct
                            ? "Jawaban benar"
                            : "Belum tepat"}
                    </strong>

                    <p>
                        {option.feedback
                            || (
                                option.correct
                                    ? getStringSetting(
                                        settings,
                                        "successFeedback",
                                        "Benar!"
                                    )
                                    : getStringSetting(
                                        settings,
                                        "retryFeedback",
                                        "Coba lagi."
                                    )
                            )}
                    </p>

                    {!option.correct && (
                        <button
                            type="button"
                            className="ccus-interaction-text-button"
                            onClick={() => setSelected(null)}
                        >
                            Coba lagi
                        </button>
                    )}
                </div>
            )}


            {options.length === 0 && (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan pilihan.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   07 — DECISION PATH
========================================================= */

function DecisionPath({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const choices = getList<DecisionChoice>(
        tool,
        "choices",
    );

    const [selected, setSelected] = useState<string | null>(null);

    const choice = choices.find(
        (item) => item.id === selected
    );


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="decision-path" />


            <div className="ccus-interaction-question">
                <strong>
                    {getStringSetting(
                        settings,
                        "scenario",
                        "Baca situasi, lalu pilih tindakan."
                    )}
                </strong>
            </div>


            <div className="ccus-interaction-options">

                {choices.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        className={
                            selected === item.id
                                ? "ccus-interaction-option is-selected"
                                : "ccus-interaction-option"
                        }
                        onClick={() => setSelected(item.id)}
                    >
                        <span>{index + 1}</span>
                        {item.label}
                    </button>
                ))}

            </div>


            {choice && (
                <div
                    className={
                        choice.recommended
                            ? "ccus-interaction-feedback is-success"
                            : "ccus-interaction-feedback"
                    }
                    role="status"
                >
                    <strong>
                        {choice.recommended
                            ? "Pilihan yang direkomendasikan"
                            : "Konsekuensi pilihan"}
                    </strong>

                    <p>{choice.consequence}</p>
                    <small>{choice.feedback}</small>
                </div>
            )}


            {choices.length === 0 && (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan pilihan keputusan.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   08 — SCENARIO & COMPARE
========================================================= */

function ScenarioCompare({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const scenarioA = parseJsonObjectSetting<ScenarioDefinition>(
        settings,
        "scenarioA",
        {
            title: "Skenario A",
            description: "",
        }
    );

    const scenarioB = parseJsonObjectSetting<ScenarioDefinition>(
        settings,
        "scenarioB",
        {
            title: "Skenario B",
            description: "",
        }
    );

    const [revealed, setRevealed] = useState(false);


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="scenario-compare" />


            <p className="ccus-interaction-comparison-prompt">
                {getStringSetting(
                    settings,
                    "comparisonPrompt",
                    "Bandingkan kedua skenario berikut."
                )}
            </p>


            <div className="ccus-interaction-compare">

                <article className="ccus-compare-card">
                    <span>Skenario A</span>
                    <strong>{scenarioA.title}</strong>
                    <p>{scenarioA.description}</p>
                </article>


                <article className="ccus-compare-card">
                    <span>Skenario B</span>
                    <strong>{scenarioB.title}</strong>
                    <p>{scenarioB.description}</p>
                </article>

            </div>


            <button
                type="button"
                className="ccus-interaction-primary"
                onClick={() =>
                    setRevealed((current) => !current)
                }
            >
                {revealed
                    ? "Sembunyikan Perbandingan"
                    : "Tampilkan Perbandingan"}
            </button>


            {revealed && (
                <div className="ccus-interaction-feedback" role="status">
                    {getStringSetting(
                        settings,
                        "comparisonFeedback",
                        "Bandingkan proses, batas sistem, dan dampaknya."
                    )}
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   09 — QUIZ AND FEEDBACK
========================================================= */

function QuizFeedback({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const options = getList<ChoiceOption>(
        tool,
        "options",
    );

    const [selected, setSelected] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const option = options.find(
        (item) => item.id === selected
    );


    function submit()
    {
        if (selected)
        {
            setSubmitted(true);
        }
    }


    function retry()
    {
        setSelected(null);
        setSubmitted(false);
    }


    return (
        <ActivityFrame tool={tool}>

            <Scene kind="quiz-feedback" />


            <div className="ccus-interaction-question">
                <strong>
                    {getStringSetting(
                        settings,
                        "question",
                        "Pilih jawabanmu."
                    )}
                </strong>
            </div>


            <div className="ccus-interaction-options">

                {options.map((item, index) => (
                    <button
                        type="button"
                        key={item.id}
                        disabled={submitted}
                        className={
                            selected === item.id
                                ? "ccus-interaction-option is-selected"
                                : "ccus-interaction-option"
                        }
                        onClick={() => setSelected(item.id)}
                    >
                        <span>
                            {String.fromCharCode(65 + index)}
                        </span>

                        {item.label}
                    </button>
                ))}

            </div>


            {!submitted && (
                <button
                    type="button"
                    className="ccus-interaction-primary"
                    disabled={!selected}
                    onClick={submit}
                >
                    Periksa Jawaban
                </button>
            )}


            {submitted && option && (
                <div
                    className={
                        option.correct
                            ? "ccus-interaction-feedback is-success"
                            : "ccus-interaction-feedback is-error"
                    }
                    role="status"
                >
                    <strong>
                        {option.correct ? "Benar!" : "Belum tepat"}
                    </strong>

                    <p>
                        {option.feedback
                            || (
                                option.correct
                                    ? getStringSetting(
                                        settings,
                                        "successFeedback",
                                        "Jawaban benar!"
                                    )
                                    : getStringSetting(
                                        settings,
                                        "retryFeedback",
                                        "Baca kembali materi dan coba lagi."
                                    )
                            )}
                    </p>

                    {!option.correct && (
                        <button
                            type="button"
                            className="ccus-interaction-text-button"
                            onClick={retry}
                        >
                            Coba lagi
                        </button>
                    )}
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   10 — INTERACTIVE PROCESS ANIMATION
========================================================= */

function ProcessAnimation({ tool }: RendererProps)
{
    const settings = tool.settings ?? {};

    const steps = getList<ProcessStep>(
        tool,
        "steps",
    );

    const [current, setCurrent] = useState(-1);
    const [completed, setCompleted] = useState(false);

    const active = steps[current];


    function next()
    {
        if (current + 1 >= steps.length - 1)
        {
            setCurrent(Math.max(0, steps.length - 1));
            setCompleted(true);
            return;
        }

        setCurrent((value) => value + 1);
    }


    function restart()
    {
        setCurrent(-1);
        setCompleted(false);
    }


    return (
        <ActivityFrame tool={tool}>

            <Scene
                kind="process-animation"
                activeStep={Math.max(0, current)}
                stepCount={steps.length}
            />


            {steps.length > 0 ? (
                <div className="ccus-interaction-process">

                    <div className="ccus-process-track">
                        {steps.map((step, index) => (
                            <span
                                key={step.id}
                                className={
                                    index <= current
                                        ? "is-complete"
                                        : ""
                                }
                            />
                        ))}
                    </div>


                    {active ? (
                        <div className="ccus-process-current">
                            <span>
                                TAHAP {current + 1} DARI {steps.length}
                            </span>

                            <strong>{active.title}</strong>

                            <p>{active.description}</p>
                        </div>
                    ) : (
                        <p>
                            Tekan mulai untuk melihat tahapan proses.
                        </p>
                    )}


                    {!completed ? (
                        <button
                            type="button"
                            className="ccus-interaction-primary"
                            onClick={next}
                        >
                            {current < 0
                                ? "Mulai Proses"
                                : "Lanjut Tahap"}
                        </button>
                    ) : (
                        <div
                            className="ccus-interaction-feedback is-success"
                            role="status"
                        >
                            {getStringSetting(
                                settings,
                                "completionFeedback",
                                "Kamu sudah mengikuti seluruh tahapan proses."
                            )}

                            <button
                                type="button"
                                className="ccus-interaction-text-button"
                                onClick={restart}
                            >
                                Ulangi dari Awal
                            </button>
                        </div>
                    )}

                </div>
            ) : (
                <div className="ccus-interaction-empty">
                    Admin belum menambahkan tahapan proses.
                </div>
            )}

        </ActivityFrame>
    );
}


/* =========================================================
   PLAYER REGISTRY
========================================================= */

type InteractionPlayer = (
    props: RendererProps
) => ReactElement | null;


const INTERACTION_PLAYER_REGISTRY: Record<
    InteractionKind,
    InteractionPlayer
> = {
    "click-explore": ClickExplore,
    "image-hotspot": ImageHotspot,
    "slider-simulation": SliderSimulation,
    "drag-and-drop": DragAndDrop,
    "sequence-builder": SequenceBuilder,
    "multiple-choice": MultipleChoice,
    "decision-path": DecisionPath,
    "scenario-compare": ScenarioCompare,
    "quiz-feedback": QuizFeedback,
    "process-animation": ProcessAnimation,
    "co2-bubble-discover": Co2BubbleDiscover,
    "greenhouse-effect-slider": GreenhouseSlider,
    "ccs-process-diagram": CcsProcessDiagram,

   // MATERI 02 — FOUR INDEPENDENT PLAYERS
    "m2-emission-source": EmissionSourceExploration,
    "m2-co2-capture": Co2CaptureDrag,
    "m2-co2-conditioning": Co2ConditioningOrder,
    "m2-capture-matching": CaptureTechnologyMatching,

    // MATERI 03 — FOUR INDEPENDENT PLAYERS
    "m3-co2-feedstock": Co2FeedstockExploration,
    "m3-carbon-fate": CarbonFateExploration,
    "m3-mineralization": MineralizationStages,
    "m3-utilization-impact": UtilizationScenarioComparison,
};


export default function InteractionRenderer({
    tool,
}: RendererProps)
{
    const Player = INTERACTION_PLAYER_REGISTRY[
        tool.interactionType
    ];

    return (
        <Player
            key={`${tool.id}-${tool.interactionType}`}
            tool={tool}
        />
    );
}
