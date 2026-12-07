
"use client";

import { useState } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    parseJsonSetting,
    type M2EmissionSource,
} from "@/lib/interactions/registry";

type Props = {
    tool: SlideInteractionTool;
};

type Placement = "left" | "right" | "top" | "bottom";

type EmissionSource = {
    id: string;
    title: string;
    description: string;
    x: number;
    y: number;
    placement: Placement;
};

const BACKGROUND =
    "/assets/Interaction/Materi%202/Bagian%201.png";

const SOURCES: EmissionSource[] = [
    {
        id: "power",
        title: "Pembangkit Listrik",
        description:
            "CO₂ dihasilkan ketika bahan bakar fosil digunakan untuk menghasilkan listrik. Jumlah emisinya dipengaruhi jenis bahan bakar dan proses pembangkitan.",
        x: 19,
        y: 41,
        placement: "right",
    },
    {
        id: "cement",
        title: "Industri Semen",
        description:
            "CO₂ dihasilkan dari pembakaran bahan bakar dan reaksi kimia pengolahan batu kapur.",
        x: 60,
        y: 42,
        placement: "right",
    },
    {
        id: "steel",
        title: "Industri Baja",
        description:
            "Emisi CO₂ dapat berasal dari kebutuhan energi dan reaksi reduksi dalam proses produksi baja.",
        x: 88,
        y: 45,
        placement: "left",
    },
    {
        id: "chemical",
        title: "Industri Kimia",
        description:
            "Beberapa proses kimia menghasilkan aliran gas yang mengandung CO₂.",
        x: 18,
        y: 70,
        placement: "right",
    },
    {
        id: "transport",
        title: "Transportasi",
        description:
            "Kendaraan berbahan bakar fosil menghasilkan CO₂ melalui proses pembakaran.",
        x: 67,
        y: 70,
        placement: "left",
    },
];

function SourcePin({
    source,
    active,
    visited,
    onToggle,
}: {
    source: M2EmissionSource;
    active: boolean;
    visited: boolean;
    onToggle: () => void;
})
{
    const popupPlacement =
        source.placement === "right"
            ? "m2-source-popupRight"
            : source.placement === "left"
                ? "m2-source-popupLeft"
                : source.placement === "top"
                    ? "m2-source-popupTop"
                    : "m2-source-popupBottom";


    return (
        <div
            className={[
                "m2-source-pinAnchor",
                active ? "m2-source-pinAnchorActive" : "",
            ].filter(Boolean).join(" ")}
            style={{
                left: `${source.x}%`,
                top: `${source.y}%`,
            }}
        >

            <button
                type="button"
                className={[
                    "m2-source-pinButton",
                    active ? "m2-source-pinButtonActive" : "",
                    visited ? "m2-source-pinButtonVisited" : "",
                ].filter(Boolean).join(" ")}
                aria-label={`Buka informasi ${source.title}`}
                aria-expanded={active}
                onClick={onToggle}
            >

                <svg
                    viewBox="0 0 90 90"
                    className={"m2-source-pinArtwork"}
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


                {visited && (
                    <span className={"m2-source-pinCheck"}>
                        ✓
                    </span>
                )}

            </button>


            {active && (
                <div
                    className={[
                        "m2-source-informationBubble",
                        popupPlacement,
                    ].join(" ")}
                    role="status"
                    aria-live="polite"
                >

                    <div className={"m2-source-bubbleHeader"}>

                        <span className={"m2-source-bubbleIcon"}>
                            !
                        </span>


                        <span className={"m2-source-bubbleEyebrow"}>
                            EMISSION SOURCE
                        </span>


                        <button
                            type="button"
                            className={"m2-source-bubbleClose"}
                            aria-label="Tutup informasi"
                            onClick={onToggle}
                        >
                            ×
                        </button>

                    </div>


                    <strong className={"m2-source-bubbleTitle"}>
                        {source.title}
                    </strong>


                    <p>
                        {source.description}
                    </p>

                </div>
            )}

        </div>
    );
}


export default function EmissionSourceExploration({
    tool,
}: Props)
{
    const sources = parseJsonSetting<M2EmissionSource>(
        tool.settings,
        "sources",
        getInteractionListDefaults<M2EmissionSource>(
            tool.interactionType,
            "sources"
        )
    );

    const [activeId, setActiveId] =
        useState<string | null>(null);

    const [visitedIds, setVisitedIds] =
        useState<string[]>([]);


    function toggleSource(id: string)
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
        sources.length > 0
            ? (visitedIds.length / sources.length) * 100
            : 0;


    return (
        <section className={"m2-source-interactionShell"}>

            <header className={"m2-source-activityHeading"}>
                <p>
                    {tool.instructions
                        || "Tekan setiap penanda informasi untuk mengenali sumber CO₂."}
                </p>

            </header>

            <div
                className={"m2-source-scene"}
                style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    aspectRatio: "1672 / 941",
                    overflow: "visible",
                }}
            >

                {/* BACKGROUND IMAGE */}

                <div
                    className={"m2-source-sceneMedia"}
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
                        alt="Peta fasilitas pembangkit listrik, industri, dan transportasi sebagai sumber emisi"
                        width={1672}
                        height={941}
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className={"m2-source-sceneImage"}
                        style={{
                            display: "block",
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center",
                        }}
                    />

                </div>


                {/* PIN OVERLAY */}

                <div
                    className={"m2-source-pinLayer"}
                    role="group"
                    aria-label="Penanda sumber emisi"
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 5,
                        pointerEvents: "none",
                    }}
                >

                    {sources.map((source) => (
                        <SourcePin
                            key={source.id}
                            source={source}
                            active={activeId === source.id}
                            visited={visitedIds.includes(source.id)}
                            onToggle={() => toggleSource(source.id)}
                        />
                    ))}

                </div>

            </div>

            <div className={"m2-source-progressCard"}>

                <div className={"m2-source-progressHeading"}>

                    <div>
                        <span>EXPLORATION PROGRESS</span>
                        <strong>Sumber emisi ditemukan</strong>
                    </div>

                    <b>
                        {visitedIds.length} / {sources.length}
                    </b>

                </div>


                <div
                    className={"m2-source-progressTrack"}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={sources.length}
                    aria-valuenow={visitedIds.length}
                >
                    <span style={{ width: `${progress}%` }} />
                </div>

            </div>


            {visitedIds.length === sources.length && (
                <div className={"m2-source-completion"} role="status">
                    Setiap sumber emisi memiliki karakteristik berbeda.
                    Karena itu, proses capture perlu memahami sumber CO₂
                    terlebih dahulu.
                </div>
            )}

        </section>
    );
}
