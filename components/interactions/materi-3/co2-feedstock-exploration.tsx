
"use client";

import { useState } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    getStringSetting,
    parseJsonSetting,
    type M3DiscoveryPoint,
} from "@/lib/interactions/registry";


type Props = {
    tool: SlideInteractionTool;
};


const BACKGROUND =
    "/assets/Interaction/Materi%203/Bagian%201.png";


function FeedstockPin({
    point,
    active,
    visited,
    onToggle,
}: {
    point: M3DiscoveryPoint;
    active: boolean;
    visited: boolean;
    onToggle: () => void;
})
{
    const popupClass =
        point.placement === "left"
            ? "m3-feedstock-popup-left"
            : point.placement === "right"
                ? "m3-feedstock-popup-right"
                : point.placement === "top"
                    ? "m3-feedstock-popup-top"
                    : "m3-feedstock-popup-bottom";


    return (
        <div
            className={[
                "m3-feedstock-pin-anchor",
                active ? "is-active" : "",
            ].filter(Boolean).join(" ")}
            style={{
                left: `${point.x}%`,
                top: `${point.y}%`,
            }}
        >

            <button
                type="button"
                className={[
                    "m3-feedstock-pin",
                    active ? "is-active" : "",
                    visited ? "is-visited" : "",
                ].filter(Boolean).join(" ")}
                aria-label={`Buka informasi ${point.title}`}
                aria-expanded={active}
                onClick={onToggle}
            >

                <svg
                    viewBox="0 0 90 90"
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
                        fill="#0876a9"
                        fontSize="33"
                        fontWeight="900"
                        textAnchor="middle"
                    >
                        !
                    </text>

                </svg>


                {visited && (
                    <span className="m3-feedstock-pin-check">
                        ✓
                    </span>
                )}

            </button>


            {active && (
                <div
                    className={[
                        "m3-feedstock-popover",
                        popupClass,
                    ].join(" ")}
                    role="status"
                    aria-live="polite"
                >

                    <div className="m3-feedstock-popover-header">

                        <span className="m3-feedstock-popover-icon">
                            !
                        </span>

                        <span>
                            CO₂ UTILIZATION
                        </span>

                        <button
                            type="button"
                            className="m3-feedstock-popover-close"
                            aria-label="Tutup informasi"
                            onClick={onToggle}
                        >
                            ×
                        </button>

                    </div>


                    <strong>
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


export default function Co2FeedstockExploration({
    tool,
}: Props)
{
    const points = parseJsonSetting<M3DiscoveryPoint>(
        tool.settings,
        "points",
        getInteractionListDefaults<M3DiscoveryPoint>(
            tool.interactionType,
            "points"
        )
    );

    const completionFeedback = getStringSetting(
        tool.settings,
        "completionFeedback",
        "CO₂ dapat dimanfaatkan sebagai bahan baku dalam proses industri tertentu."
    );


    const [activeId, setActiveId] =
        useState<string | null>(null);

    const [visitedIds, setVisitedIds] =
        useState<string[]>([]);


    function togglePoint(id: string)
    {
        setActiveId((current) =>
            current === id ? null : id
        );

        setVisitedIds((current) =>
            current.includes(id)
                ? current
                : [...current, id]
        );
    }


    const progress =
        points.length > 0
            ? visitedIds.length / points.length * 100
            : 0;


    return (
        <section className="m3-feedstock-shell">

            <header className="m3-feedstock-instruction">
                <p>
                    {tool.instructions
                        || "Tekan penanda pada setiap jalur untuk melihat contoh pemanfaatan CO₂."}
                </p>
            </header>


            <div className="m3-feedstock-scene">

                <div className="m3-feedstock-scene-media">

                    <Image
                        src={BACKGROUND}
                        alt="Fasilitas pemanfaatan CO₂ menuju bahan kimia, material mineral, dan proses industri"
                        width={1672}
                        height={941}
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m3-feedstock-scene-image"
                    />

                </div>


                <div
                    className="m3-feedstock-pin-layer"
                    role="group"
                    aria-label="Jalur pemanfaatan CO₂"
                >

                    {points.map((point) => (
                        <FeedstockPin
                            key={point.id}
                            point={point}
                            active={activeId === point.id}
                            visited={visitedIds.includes(point.id)}
                            onToggle={() => togglePoint(point.id)}
                        />
                    ))}

                </div>

            </div>


            <div className="m3-feedstock-progress">

                <div className="m3-feedstock-progress-heading">

                    <div>
                        <span>EXPLORATION PROGRESS</span>
                        <strong>Informasi ditemukan</strong>
                    </div>

                    <b>
                        {visitedIds.length} / {points.length}
                    </b>

                </div>


                <div className="m3-feedstock-progress-track">

                    <span
                        style={{
                            width: `${progress}%`,
                        }}
                    />

                </div>

            </div>


            {points.length > 0
                && visitedIds.length === points.length && (
                    <div className="m3-feedstock-completion">
                        {completionFeedback}
                    </div>
                )}

        </section>
    );
}
