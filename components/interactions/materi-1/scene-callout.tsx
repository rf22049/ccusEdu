
"use client";

import type { CSSProperties } from "react";

type Props = {
    id: string;
    title: string;
    description: string;

    x: number;
    y: number;

    variant: "co2" | "info";

    placement: "right" | "left" | "top" | "bottom";

    active: boolean;
    discovered: boolean;

    eyebrow?: string;
    delay?: number;

    onToggle: () => void;
};


export default function SceneCallout({
    id,
    title,
    description,
    x,
    y,
    variant,
    placement,
    active,
    discovered,
    eyebrow,
    delay = 0,
    onToggle,
}: Props)
{
    const anchorStyle: CSSProperties = {
        left: `${x}%`,
        top: `${y}%`,
    };


    return (
        <div
            className={[
                "m1-callout-anchor",
                active ? "is-active" : "",
            ].join(" ")}
            style={anchorStyle}
        >

            <button
                type="button"
                className={[
                    "m1-callout-button",
                    `m1-callout-button--${variant}`,
                    active ? "is-active" : "",
                    discovered ? "is-discovered" : "",
                ].join(" ")}
                style={{
                    animationDelay: `${delay}s`,
                }}
                aria-label={title}
                aria-expanded={active}
                aria-controls={`${id}-information`}
                onClick={onToggle}
            >

                <svg
                    viewBox="0 0 76 76"
                    className="m1-callout-svg"
                    aria-hidden="true"
                >

                    {variant === "co2" ? (
                        <>

                            {/* CO₂ BUBBLE */}

                            <path
                                d="
                                    M18 58
                                    C8 58 5 50 7 41
                                    C8 33 14 28 22 27
                                    C22 16 31 9 41 10
                                    C52 10 58 18 58 29
                                    C67 30 71 37 70 46
                                    C69 54 62 59 53 59
                                    Z
                                "
                                fill="#ffffff"
                                stroke="#8fd0e8"
                                strokeWidth="2.4"
                            />

                            <path
                                d="M28 58 L24 67 L39 58"
                                fill="#ffffff"
                                stroke="#8fd0e8"
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />

                            <ellipse
                                cx="31"
                                cy="19"
                                rx="12"
                                ry="5"
                                fill="#e7f8ff"
                                opacity=".9"
                            />

                            <text
                                x="39"
                                y="45"
                                textAnchor="middle"
                                fill="#0876a9"
                                fontSize="15"
                                fontWeight="900"
                            >
                                CO₂
                            </text>

                        </>
                    ) : (
                        <>

                            {/* WHITE INFORMATION MARKER */}

                            <circle
                                cx="38"
                                cy="38"
                                r="29"
                                fill="#ffffff"
                                stroke="#b6dce9"
                                strokeWidth="2.5"
                            />

                            <circle
                                cx="38"
                                cy="38"
                                r="23"
                                fill="#f3fbff"
                            />

                            <text
                                x="38"
                                y="48"
                                textAnchor="middle"
                                fill="#0876a9"
                                fontSize="31"
                                fontWeight="900"
                            >
                                !
                            </text>

                        </>
                    )}

                </svg>


                {discovered && (
                    <span className="m1-callout-check">
                        ✓
                    </span>
                )}

            </button>


            {/* SINGLE ACTIVE CHAT BUBBLE */}

            {active && (
                <div
                    id={`${id}-information`}
                    className={[
                        "m1-chat-popover",
                        `m1-chat-popover--${placement}`,
                    ].join(" ")}
                    role="status"
                    aria-live="polite"
                >

                    <div className="m1-chat-popover-heading">

                        <div className="m1-chat-popover-icon">
                            {variant === "co2" ? "CO₂" : "!"}
                        </div>

                        <span>
                            {eyebrow ?? (
                                variant === "co2"
                                    ? "CO₂ DISCOVERY"
                                    : "CCS INFORMATION"
                            )}
                        </span>


                        <button
                            type="button"
                            aria-label="Tutup informasi"
                            onClick={onToggle}
                        >
                            ×
                        </button>

                    </div>


                    <strong className="m1-chat-popover-title">
                        {title}
                    </strong>


                    <p>
                        {description}
                    </p>

                </div>
            )}

        </div>
    );
}
