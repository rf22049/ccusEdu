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
    "/assets/Interaction/Materi%203/Bagian%203.png";


function MineralPin({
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
            ? "m3-mineral-popup-left"
            : point.placement === "right"
                ? "m3-mineral-popup-right"
                : point.placement === "top"
                    ? "m3-mineral-popup-top"
                    : "m3-mineral-popup-bottom";


    return (
        <div
            className={[
                "m3-mineral-pin-anchor",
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
                    "m3-mineral-pin",
                    active ? "is-active" : "",
                    visited ? "is-visited" : "",
                ].filter(Boolean).join(" ")}
                aria-label={`Buka informasi ${point.title}`}
                aria-expanded={active}
                onClick={onToggle}
            >

                <svg viewBox="0 0 90 90" aria-hidden="true">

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


                {visited && (
                    <span className="m3-mineral-pin-check">
                        ✓
                    </span>
                )}

            </button>


            {active && (
                <div
                    className={[
                        "m3-mineral-popover",
                        popupClass,
                    ].join(" ")}
                    role="status"
                    aria-live="polite"
                >

                    <div className="m3-mineral-popover-header">

                        <span className="m3-mineral-popover-icon">
                            !
                        </span>

                        <span>
                            MINERALIZATION PROCESS
                        </span>

                        <button
                            type="button"
                            className="m3-mineral-popover-close"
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


export default function MineralizationStages({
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
        "Mineralisasi dapat mengubah CO₂ menjadi bentuk karbonat yang lebih stabil."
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
        <section className="m3-mineral-shell">

            <header className="m3-mineral-instruction">
                <p>
                    {tool.instructions
                        || "Pilih penanda pada setiap tahapan untuk mempelajari proses mineralisasi."}
                </p>
            </header>


            <div className="m3-mineral-scene">

                <div className="m3-mineral-scene-media">

                    <Image
                        src={BACKGROUND}
                        alt="Fasilitas proses mineralisasi karbon dioksida"
                        width={1672}
                        height={941}
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m3-mineral-scene-image"
                    />

                </div>


                <div
                    className="m3-mineral-pin-layer"
                    role="group"
                    aria-label="Tahapan proses mineralisasi"
                >

                    {points.map((point) => (
                        <MineralPin
                            key={point.id}
                            point={point}
                            active={activeId === point.id}
                            visited={visitedIds.includes(point.id)}
                            onToggle={() => togglePoint(point.id)}
                        />
                    ))}

                </div>

            </div>


            <div className="m3-mineral-progress">

                <div className="m3-mineral-progress-heading">

                    <div>
                        <span>EXPLORATION PROGRESS</span>
                        <strong>Tahapan ditemukan</strong>
                    </div>

                    <b>
                        {visitedIds.length} / {points.length}
                    </b>

                </div>


                <div className="m3-mineral-progress-track">

                    <span
                        style={{
                            width: `${progress}%`,
                        }}
                    />

                </div>

            </div>


            {points.length > 0
                && visitedIds.length === points.length && (
                    <div className="m3-mineral-completion">
                        {completionFeedback}
                    </div>
                )}

        </section>
    );
}