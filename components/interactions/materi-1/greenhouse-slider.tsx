
"use client";

import {
    useId,
    useState,
    type CSSProperties,
} from "react";

import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getStringSetting,
} from "@/lib/interactions/registry";

import Materi1InteractionFrame from "./interaction-frame";

type Props = {
    tool: SlideInteractionTool;
};


const SCENES = {
    low: "/assets/Interaction/Materi%201/Bagian%202/B_21.png",
    medium: "/assets/Interaction/Materi%201/Bagian%202/B_22.png",
    high: "/assets/Interaction/Materi%201/Bagian%202/B_23.png",
};


type HeatFlowPath = {
    id: string;
    path: string;
    kind: "solar" | "escaping" | "returning";
    duration: string;
};


const COMMON_HEAT_PATHS: HeatFlowPath[] = [

    // Solar radiation: matahari menuju bumi.

    {
        id: "solar-left",
        kind: "solar",
        path: "M684 126 C703 170 726 218 748 264",
        duration: "2.4s",
    },

    {
        id: "solar-right",
        kind: "solar",
        path: "M987 126 C966 171 944 218 922 264",
        duration: "2.4s",
    },


    // Heat escaping: bumi menuju ruang angkasa.

    {
        id: "escape-left",
        kind: "escaping",
        path: "M648 307 C619 263 590 212 565 172",
        duration: "3.1s",
    },

    {
        id: "escape-right",
        kind: "escaping",
        path: "M1020 307 C1050 263 1079 212 1105 172",
        duration: "3.1s",
    },
];


const MEDIUM_RETURN_PATHS: HeatFlowPath[] = [

    {
        id: "medium-return-left",
        kind: "returning",
        path: "M655 294 C682 306 712 329 738 353",
        duration: "2.6s",
    },

    {
        id: "medium-return-right",
        kind: "returning",
        path: "M1006 294 C981 307 957 330 936 353",
        duration: "2.6s",
    },

    {
        id: "medium-return-right-lower",
        kind: "returning",
        path: "M1060 350 C1040 360 1022 380 1008 400",
        duration: "2.6s",
    },
];


const HIGH_RETURN_PATHS: HeatFlowPath[] = [

    // Sisi kiri: tiga lintasan kembali ke bumi.

    {
        id: "high-return-left-top",
        kind: "returning",
        path: "M638 282 C659 307 683 332 704 355",
        duration: "2.3s",
    },

    {
        id: "high-return-left-middle",
        kind: "returning",
        path: "M587 360 C613 378 641 399 665 418",
        duration: "2.3s",
    },

    {
        id: "high-return-left-bottom",
        kind: "returning",
        path: "M575 443 C604 449 631 460 655 470",
        duration: "2.3s",
    },


    // Sisi kanan: tiga lintasan kembali ke bumi.

    {
        id: "high-return-right-top",
        kind: "returning",
        path: "M1030 282 C1009 307 985 332 971 355",
        duration: "2.3s",
    },

    {
        id: "high-return-right-middle",
        kind: "returning",
        path: "M1084 360 C1057 378 1030 399 1005 418",
        duration: "2.3s",
    },

    {
        id: "high-return-right-bottom",
        kind: "returning",
        path: "M1091 443 C1062 449 1036 460 1011 470",
        duration: "2.3s",
    },
];

type EmissionBand =
    | "low"
    | "medium"
    | "high";

function getEmissionBand(value: number): EmissionBand
{
    if (value <= 33)
    {
        return "low";
    }

    if (value >= 67)
    {
        return "high";
    }

    return "medium";
}

export default function GreenhouseSlider({
    tool,
}: Props)
{
    const sliderId = useId();


    const [level, setLevel] = useState(0);


    const [visitedBands, setVisitedBands] =
        useState<EmissionBand[]>([]);


    const activeBand = getEmissionBand(level);


    /* IMAGE CROSSFADE */

    const lowOpacity = Math.max(
        0,
        1 - level / 50
    );


    const mediumOpacity =
        level <= 50
            ? level / 50
            : 1 - (level - 50) / 50;


    const highOpacity = Math.max(
        0,
        (level - 50) / 50
    );


    const labels = {
        low: getStringSetting(
            tool.settings,
            "lowLabel",
            "Emisi lebih rendah"
        ),

        medium: getStringSetting(
            tool.settings,
            "mediumLabel",
            "Emisi sedang"
        ),

        high: getStringSetting(
            tool.settings,
            "highLabel",
            "Emisi lebih tinggi"
        ),
    };


    const returnArrowCount =
        level <= 33
            ? 1
            : level < 67
                ? 2
                : 3;


    function handleSliderChange(value: number)
    {
        setLevel(value);

        const band = getEmissionBand(value);

        setVisitedBands((current) =>
            current.includes(band)
                ? current
                : [...current, band]
        );
    }

    const sliderStyle = {
        "--m1-slider-progress": `${level}%`,
    } as CSSProperties;


    return (
        <Materi1InteractionFrame
            section="Bagian 2"
            instruction={
                tool.instructions
                || "Geser slider untuk mengamati perubahan atmosfer dan pergerakan panas."
            }
        >

            {/* ATMOSPHERE SCENE */}

            <div
                className="m1-scene"
                style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1672 / 941",
                }}
            >

                <div
                    className="m1-scene-media"
                    style={{
                        position: "absolute",
                        inset: 0,
                    }}
                >

                    <Image
                        src={SCENES.low}
                        alt="Ilustrasi kondisi emisi lebih rendah"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m1-scene-image m1-scene-crossfade"
                        style={{ opacity: lowOpacity }}
                    />


                    <Image
                        src={SCENES.medium}
                        alt="Ilustrasi kondisi emisi sedang"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m1-scene-image m1-scene-crossfade"
                        style={{ opacity: mediumOpacity }}
                    />


                    <Image
                        src={SCENES.high}
                        alt="Ilustrasi kondisi emisi lebih tinggi"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m1-scene-image m1-scene-crossfade"
                        style={{ opacity: highOpacity }}
                    />

                    {/* ANIMATED ENERGY FLOW — FOLLOWS ARTWORK ARROWS */}

                    <svg
                        className="m1-flow-overlay"
                        viewBox="0 0 1671 941"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >

                        {/* ==========================================
                            SOLAR RADIATION + ESCAPING HEAT
                            Same paths across all three illustrations.
                        ========================================== */}

                        {COMMON_HEAT_PATHS.map((flow) => (
                            <g
                                key={flow.id}
                                className={`m1-flow-set m1-flow-set--${flow.kind}`}
                            >

                                {[0, 1].map((particleIndex) => (
                                    <g
                                        key={`${flow.id}-${particleIndex}`}
                                        className="m1-flow-particle"
                                    >

                                        {/* Soft luminous trail */}

                                        <ellipse
                                            className="m1-flow-trail"
                                            cx="-8"
                                            cy="0"
                                            rx="8"
                                            ry="2.3"
                                        />


                                        {/* Particle glow */}

                                        <circle
                                            className="m1-flow-glow"
                                            r="9"
                                        />


                                        {/* Bright particle core */}

                                        <circle
                                            className="m1-flow-core"
                                            r="3.6"
                                        />


                                        {/* Follow the original arrow direction */}

                                        <animateMotion
                                            path={flow.path}
                                            dur={flow.duration}
                                            begin={
                                                particleIndex === 0
                                                    ? "0s"
                                                    : "-1.2s"
                                            }
                                            repeatCount="indefinite"
                                            rotate="auto"
                                        />

                                    </g>
                                ))}

                            </g>
                        ))}


                        {/* ==========================================
                            MEDIUM GREENHOUSE EFFECT
                            Three orange paths in B_22.
                        ========================================== */}

                        <g
                            className="m1-flow-state"
                            style={{
                                opacity: mediumOpacity,
                            }}
                        >

                            {MEDIUM_RETURN_PATHS.map((flow) => (
                                <g
                                    key={flow.id}
                                    className="m1-flow-set m1-flow-set--returning"
                                >

                                    {[0, 1].map((particleIndex) => (
                                        <g
                                            key={`${flow.id}-${particleIndex}`}
                                            className="m1-flow-particle"
                                        >

                                            <ellipse
                                                className="m1-flow-trail"
                                                cx="-8"
                                                cy="0"
                                                rx="8"
                                                ry="2.3"
                                            />

                                            <circle
                                                className="m1-flow-glow"
                                                r="9"
                                            />

                                            <circle
                                                className="m1-flow-core"
                                                r="3.6"
                                            />

                                            <animateMotion
                                                path={flow.path}
                                                dur={flow.duration}
                                                begin={
                                                    particleIndex === 0
                                                        ? "0s"
                                                        : "-1.15s"
                                                }
                                                repeatCount="indefinite"
                                                rotate="auto"
                                            />

                                        </g>
                                    ))}

                                </g>
                            ))}

                        </g>


                        {/* ==========================================
                            HIGH GREENHOUSE EFFECT
                            Six orange paths in B_23.
                        ========================================== */}

                        <g
                            className="m1-flow-state"
                            style={{
                                opacity: highOpacity,
                            }}
                        >

                            {HIGH_RETURN_PATHS.map((flow) => (
                                <g
                                    key={flow.id}
                                    className="m1-flow-set m1-flow-set--returning"
                                >

                                    {[0, 1].map((particleIndex) => (
                                        <g
                                            key={`${flow.id}-${particleIndex}`}
                                            className="m1-flow-particle"
                                        >

                                            <ellipse
                                                className="m1-flow-trail"
                                                cx="-8"
                                                cy="0"
                                                rx="8"
                                                ry="2.3"
                                            />

                                            <circle
                                                className="m1-flow-glow"
                                                r="9"
                                            />

                                            <circle
                                                className="m1-flow-core"
                                                r="3.6"
                                            />

                                            <animateMotion
                                                path={flow.path}
                                                dur={flow.duration}
                                                begin={
                                                    particleIndex === 0
                                                        ? "0s"
                                                        : "-1.1s"
                                                }
                                                repeatCount="indefinite"
                                                rotate="auto"
                                            />

                                        </g>
                                    ))}

                                </g>
                            ))}

                        </g>

                    </svg>

                    
                </div>

            </div>

            {/* SLIDER */}

            <div className="m1-slider-card">

                <div className="m1-slider-heading">

                    <div>
                        <span>
                            INTERACTIVE CONTROL
                        </span>

                        <strong>
                            Tingkat Emisi
                        </strong>
                    </div>

                    <span className="m1-slider-current">
                        {labels[activeBand]}
                    </span>

                </div>


                <input
                    id={sliderId}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={level}
                    className="m1-slider-input"
                    style={sliderStyle}
                    aria-label="Tingkat emisi gas rumah kaca"
                    aria-valuetext={labels[activeBand]}
                    onChange={(event) =>
                        handleSliderChange(
                            Number(event.currentTarget.value)
                        )
                    }
                />


                <div className="m1-slider-labels">

                    <span>
                        Emisi lebih rendah
                    </span>

                    <span>
                        Emisi lebih tinggi
                    </span>

                </div>


                <p>
                    Geser pengatur dan amati perubahan lapisan atmosfer
                    serta pergerakan panas.
                </p>

            </div>


            {/* EXPLORATION PROGRESS */}

            <div className="m1-exploration-card">

                <div className="m1-exploration-heading">

                    <strong>
                        Eksplorasi kondisi
                    </strong>

                    <span>
                        {visitedBands.length} / 3
                    </span>

                </div>


                <div className="m1-exploration-bands">

                    {(
                        [
                            ["low", labels.low],
                            ["medium", labels.medium],
                            ["high", labels.high],
                        ] as const
                    ).map(([key, label]) => (
                        <div
                            key={key}
                            className={[
                                "m1-exploration-band",
                                visitedBands.includes(key)
                                    ? "is-visited"
                                    : "",
                                activeBand === key
                                    ? "is-current"
                                    : "",
                            ].join(" ")}
                        >

                            <span>
                                {visitedBands.includes(key) ? "✓" : "○"}
                            </span>

                            <strong>
                                {label}
                            </strong>

                        </div>
                    ))}

                </div>

            </div>


            {/* COMPLETION */}

            {visitedBands.length === 3 && (
                <div className="m1-completion-card" role="status">

                    <span>
                        EXPLORATION COMPLETED
                    </span>

                    <strong>
                        Kesimpulan
                    </strong>

                    <p>
                        {getStringSetting(
                            tool.settings,
                            "completionFeedback",
                            "Ketika konsentrasi gas rumah kaca meningkat, efek rumah kaca dapat menguat dan menyebabkan pemanasan global."
                        )}
                    </p>

                </div>
            )}


            <p className="m1-concept-note">
                Ilustrasi konseptual efek rumah kaca, bukan simulasi
                iklim kuantitatif atau prediksi suhu.
            </p>

        </Materi1InteractionFrame>
    );
}
