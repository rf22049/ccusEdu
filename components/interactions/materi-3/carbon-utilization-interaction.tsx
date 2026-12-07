
"use client";

import { useState } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import styles from "./carbon-utilization-interaction.module.css";


type Props = {
    tool: SlideInteractionTool;
};


type DiscoveryPoint = {
    id: string;
    title: string;
    description: string;
    x: number;
    y: number;
};


const FEEDSTOCK_BG =
    "/assets/Interaction/Materi%203/Bagian%201.png";

const FATE_BG =
    "/assets/Interaction/Materi%203/Bagian%202.png";

const MINERAL_BG =
    "/assets/Interaction/Materi%203/Bagian%203.png";

const IMPACT_BG =
    "/assets/Interaction/Materi%203/Bagian%204/BG_Bagian%204.png";


const FEEDSTOCK_POINTS: DiscoveryPoint[] = [
    {
        id: "chemistry",
        title: "Bahan Kimia",
        description:
            "CO₂ dapat digunakan sebagai bahan baku atau komponen dalam proses produksi bahan kimia tertentu. Prosesnya membutuhkan teknologi dan bahan pendukung.",
        x: 77,
        y: 24,
    },
    {
        id: "mineral",
        title: "Material Berbasis Mineral",
        description:
            "CO₂ dapat bereaksi dengan material yang mengandung mineral tertentu untuk menghasilkan material karbonat.",
        x: 77,
        y: 49,
    },
    {
        id: "industry",
        title: "Proses Industri",
        description:
            "CO₂ dapat dimanfaatkan dalam proses industri tertentu. Manfaatnya perlu dinilai berdasarkan proses dan kebutuhan energinya.",
        x: 77,
        y: 75,
    },
];


const FATE_POINTS: DiscoveryPoint[] = [
    {
        id: "chemical-product",
        title: "Bahan Kimia",
        description:
            "Karbon dapat berada dalam produk untuk suatu periode, tetapi dapat dilepaskan kembali bergantung pada penggunaan dan pengolahan akhirnya.",
        x: 20,
        y: 75,
    },
    {
        id: "mineral-product",
        title: "Material Mineral",
        description:
            "Pada proses mineralisasi, karbon dapat berada dalam bentuk karbonat yang relatif stabil.",
        x: 50,
        y: 75,
    },
    {
        id: "industrial-product",
        title: "Produk Industri",
        description:
            "Nasib karbon bergantung pada jenis produk, umur pemakaian, dan proses akhir produk tersebut.",
        x: 80,
        y: 75,
    },
];


const MINERAL_POINTS: DiscoveryPoint[] = [
    {
        id: "co2-input",
        title: "CO₂ Masuk",
        description:
            "CO₂ disalurkan ke proses mineralisasi dalam kondisi yang sesuai.",
        x: 17,
        y: 43,
    },
    {
        id: "reaction",
        title: "Reaksi Mineral",
        description:
            "CO₂ berinteraksi dengan mineral yang sesuai melalui reaksi kimia.",
        x: 47,
        y: 43,
    },
    {
        id: "carbonate",
        title: "Material Karbonat",
        description:
            "Reaksi dapat menghasilkan material karbonat yang mengandung karbon.",
        x: 79,
        y: 49,
    },
];


const SCENARIOS = [
    {
        id: "scenario-1",
        title: "Skenario 1",
        image:
            "/assets/Interaction/Materi%203/Bagian%204/Kartu_1.png",
        summary:
            "Pemanfaatan CO₂ menjadi material konstruksi.",
        details:
            "Skenario ini menggunakan CO₂ dalam proses pembentukan material konstruksi. Penilaian dampaknya perlu memperhatikan jumlah CO₂ yang digunakan, energi proses, sumber energi, dan potensi karbon bertahan di dalam material.",
    },
    {
        id: "scenario-2",
        title: "Skenario 2",
        image:
            "/assets/Interaction/Materi%203/Bagian%204/Kartu_2.png",
        summary:
            "Pemanfaatan CO₂ menjadi bahan kimia.",
        details:
            "Skenario ini menggunakan CO₂ dalam proses produksi bahan kimia. Dampaknya bergantung pada kebutuhan energi, sumber energi, bahan pendukung, serta kemungkinan karbon dilepaskan kembali setelah produk digunakan.",
    },
];


function ActivityFrame({
    tool,
    section,
    children,
}: {
    tool: Props["tool"];
    section: string;
    children: React.ReactNode;
})
{
    return (
        <section className={styles.shell}>
            <div className={styles.instruction}>
                <span>{section}</span>
                <p>{tool.instructions}</p>
            </div>

            {children}
        </section>
    );
}


function DiscoveryScene({
    image,
    alt,
    points,
}: {
    image: string;
    alt: string;
    points: DiscoveryPoint[];
})
{
    const [active, setActive] =
        useState<string | null>(null);

    const [visited, setVisited] =
        useState<string[]>([]);

    return (
        <>
            <div
                className={styles.scene}
                style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    aspectRatio: "1672 / 941",
                    overflow: "visible",
                }}
            >
                <Image
                    src={image}
                    alt={alt}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 1100px"
                    className={styles.sceneImage}
                />

                {points.map((point) => (
                    <div
                        key={point.id}
                        className={styles.pinWrapper}
                        style={{
                            left: `${point.x}%`,
                            top: `${point.y}%`,
                        }}
                    >
                        <button
                            type="button"
                            className={[
                                styles.pin,
                                active === point.id
                                    ? styles.pinActive
                                    : "",
                                visited.includes(point.id)
                                    ? styles.pinVisited
                                    : "",
                            ].filter(Boolean).join(" ")}
                            onClick={() =>
                            {
                                setActive((current) =>
                                    current === point.id
                                        ? null
                                        : point.id
                                );

                                setVisited((current) =>
                                    current.includes(point.id)
                                        ? current
                                        : [...current, point.id]
                                );
                            }}
                        >
                            {visited.includes(point.id)
                                ? "✓"
                                : "!"}
                        </button>

                        {active === point.id && (
                            <div
                                className={[
                                    styles.pinBubble,
                                    point.x >= 60 ? styles.pinBubbleLeft : "",
                                ].filter(Boolean).join(" ")}
                            >
                                <button
                                    type="button"
                                    className={styles.pinClose}
                                    onClick={() => setActive(null)}
                                >
                                    ×
                                </button>

                                <span>CO₂ UTILIZATION</span>
                                <strong>{point.title}</strong>
                                <p>{point.description}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className={styles.progress}>
                <strong>
                    Informasi ditemukan {visited.length} / {points.length}
                </strong>

                <div className={styles.progressTrack}>
                    <span
                        style={{
                            width: `${visited.length / points.length * 100}%`,
                        }}
                    />
                </div>
            </div>

            {visited.length === points.length && (
                <div className={styles.completion}>
                    CO₂ dapat dimanfaatkan sebagai bahan baku
                    dalam proses industri tertentu.
                </div>
            )}
        </>
    );
}


/* =====================================================
   BAGIAN 4 — SCENARIO MODAL
===================================================== */

function ScenarioComparison({
    tool,
}: Props)
{
    const [opened, setOpened] =
        useState<string | null>(null);

    const active = SCENARIOS.find(
        (scenario) => scenario.id === opened
    );


    return (
        <ActivityFrame
            tool={tool}
            section="BAGIAN 4 · SCENARIO COMPARISON"
        >
            <div
                className={styles.scenarioScene}
                style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    aspectRatio: "1672 / 941",
                    overflow: "hidden",
                }}
            >
                <Image
                    src={IMPACT_BG}
                    alt="Latar fasilitas industri untuk perbandingan skenario"
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 1100px"
                    className={styles.sceneImage}
                />

                <div className={styles.floatingCards}>
                    {SCENARIOS.map((scenario, index) => (
                        <button
                            type="button"
                            key={scenario.id}
                            className={styles.floatingCard}
                            style={{
                                animationDelay: `${index * .25}s`,
                            }}
                            onClick={() => setOpened(scenario.id)}
                        >
                            <Image
                                src={scenario.image}
                                alt={scenario.title}
                                width={250}
                                height={310}
                            />

                            <span>
                                Buka {scenario.title}
                            </span>
                        </button>
                    ))}
                </div>
            </div>


            {active && (
                <div
                    className={styles.modalBackdrop}
                    role="presentation"
                    onClick={() => setOpened(null)}
                >
                    <section
                        className={styles.scenarioModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="scenario-title"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <button
                            type="button"
                            className={styles.modalClose}
                            onClick={() => setOpened(null)}
                            aria-label="Kembali ke pilihan skenario"
                        >
                            ×
                        </button>

                        <span>SCENARIO DETAILS</span>

                        <h3 id="scenario-title">
                            {active.title}
                        </h3>

                        <strong>{active.summary}</strong>

                        <p>{active.details}</p>

                        <div className={styles.modalNote}>
                            Bandingkan jumlah CO₂ yang digunakan,
                            kebutuhan energi, sumber energi,
                            dan potensi pelepasan kembali karbon.
                        </div>
                    </section>
                </div>
            )}

            <div className={styles.feedback}>
                {active
                    ? "Baca skenario, lalu tekan × untuk kembali ke dua kartu."
                    : "Pilih salah satu kartu skenario yang melayang."}
            </div>

            <div className={styles.completion}>
                Pemanfaatan CO₂ harus dinilai dari manfaat
                dan dampak emisinya secara keseluruhan.
            </div>
        </ActivityFrame>
    );
}


/* =====================================================
   PLAYER
===================================================== */

export default function CarbonUtilizationInteraction({
    tool,
}: Props)
{
    switch (tool.interactionType)
    {
        case "m3-co2-feedstock":
            return (
                <ActivityFrame
                    tool={tool}
                    section="BAGIAN 1 · CO₂ FEEDSTOCK"
                >
                    <DiscoveryScene
                        image={FEEDSTOCK_BG}
                        alt="Fasilitas pemanfaatan CO₂ dan jalur produk"
                        points={FEEDSTOCK_POINTS}
                    />
                </ActivityFrame>
            );

        case "m3-carbon-fate":
            return (
                <ActivityFrame
                    tool={tool}
                    section="BAGIAN 2 · CARBON FATE"
                >
                    <DiscoveryScene
                        image={FATE_BG}
                        alt="Jalur CO₂ menuju beberapa contoh produk"
                        points={FATE_POINTS}
                    />
                </ActivityFrame>
            );

        case "m3-mineralization":
            return (
                <ActivityFrame
                    tool={tool}
                    section="BAGIAN 3 · MINERALIZATION"
                >
                    <DiscoveryScene
                        image={MINERAL_BG}
                        alt="Tahapan proses mineralisasi CO₂"
                        points={MINERAL_POINTS}
                    />
                </ActivityFrame>
            );

        case "m3-utilization-impact":
            return <ScenarioComparison tool={tool} />;

        default:
            return null;
    }
}
