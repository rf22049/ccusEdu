
"use client";

import { useState } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getStringSetting,
} from "@/lib/interactions/registry";


type Props = {
    tool: SlideInteractionTool;
};


type Scenario = {
    id: string;
    title: string;
    cardImage: string;
    detailImage: string;
    detailWidth: number;
    detailHeight: number;
};


const BACKGROUND =
    "/assets/Interaction/Materi%203/Bagian%204/BG_Bagian%204.png";


const SCENARIOS: Scenario[] = [
    {
        id: "scenario-1",
        title: "Skenario 1",
        cardImage:
            "/assets/Interaction/Materi%203/Bagian%204/Kartu_1.png",
        detailImage:
            "/assets/Interaction/Materi%203/Bagian%204/SK_1.png",
        detailWidth: 1672,
        detailHeight: 941,
    },
    {
        id: "scenario-2",
        title: "Skenario 2",
        cardImage:
            "/assets/Interaction/Materi%203/Bagian%204/Kartu_2.png",
        detailImage:
            "/assets/Interaction/Materi%203/Bagian%204/SK_2.png",
        detailWidth: 1671,
        detailHeight: 941,
    },
];


export default function UtilizationScenarioComparison({
    tool,
}: Props)
{
    const [openedId, setOpenedId] =
        useState<string | null>(null);


    const activeScenario = SCENARIOS.find(
        (scenario) => scenario.id === openedId
    );


    const selectionInstruction = getStringSetting(
        tool.settings,
        "selectionInstruction",
        "Pilih salah satu kartu skenario yang melayang."
    );


    const completionFeedback = getStringSetting(
        tool.settings,
        "completionFeedback",
        "Pemanfaatan CO₂ harus dinilai dari manfaat dan dampak emisinya secara keseluruhan."
    );


    return (
        <section className="m3-impact-shell">

            <header className="m3-impact-instruction">
                <p>
                    {tool.instructions
                        || "Pilih kartu skenario untuk melihat informasi penggunaan CO₂ dan dampaknya terhadap lingkungan."}
                </p>
            </header>


            {/* MAIN SCENARIO SCENE */}

            <div className="m3-impact-scene">

                {/* ORIGINAL BACKGROUND */}

                <div className="m3-impact-background">

                    <Image
                        src={BACKGROUND}
                        alt="Latar fasilitas industri untuk perbandingan skenario pemanfaatan CO₂"
                        width={1672}
                        height={941}
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                    />

                </div>


                {/* TWO FLOATING CARDS */}

                {!activeScenario && (
                    <div
                        className="m3-impact-floating-cards"
                        key="scenario-selection"
                    >

                        {SCENARIOS.map((scenario, index) => (
                            <button
                                type="button"
                                key={scenario.id}
                                className={[
                                    "m3-impact-card",
                                    `m3-impact-card-${index + 1}`,
                                ].join(" ")}
                                aria-label={`Buka ${scenario.title}`}
                                onClick={() =>
                                    setOpenedId(scenario.id)
                                }
                            >

                                <Image
                                    src={scenario.cardImage}
                                    alt={scenario.title}
                                    width={1131}
                                    height={1391}
                                    draggable={false}
                                    sizes="(max-width: 700px) 230px, 340px"
                                />

                            </button>
                        ))}

                    </div>
                )}


                {/* FULL SCENARIO IMAGE */}

                {activeScenario && (
                    <div
                        className="m3-impact-detail"
                        key={activeScenario.id}
                    >

                        <Image
                            src={activeScenario.detailImage}
                            alt={`Detail ${activeScenario.title}`}
                            width={activeScenario.detailWidth}
                            height={activeScenario.detailHeight}
                            priority
                            sizes="(max-width: 768px) 100vw, 1100px"
                        />


                        {/* BACK BUTTON */}

                        <button
                            type="button"
                            className="m3-impact-close"
                            onClick={() => setOpenedId(null)}
                            aria-label="Kembali ke pilihan dua skenario"
                            title="Kembali ke pilihan skenario"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M6 6L18 18M18 6L6 18"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>

                    </div>
                )}

            </div>


            {/* SCENE HINT */}

            <p className="m3-impact-hint">
                {activeScenario
                    ? "Tekan tombol × untuk kembali ke dua pilihan skenario."
                    : selectionInstruction}
            </p>


            {/* PERMANENT INSIGHT */}

            <div className="m3-impact-completion">
                {completionFeedback}
            </div>

        </section>
    );
}
