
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
    type ProcessStep,
} from "@/lib/interactions/registry";

import Materi1InteractionFrame from "./interaction-frame";
import SceneCallout from "./scene-callout";


type Props = {
    tool: SlideInteractionTool;
};


const DIAGRAM_IMAGE =
    "/assets/Interaction/Materi%201/Bagian%203.png";


const MARKER_POSITIONS = [
    {
        x: 38,
        y: 40,
        placement: "right" as const,
    },
    {
        x: 64,
        y: 44,
        placement: "top" as const,
    },
    {
        x: 87,
        y: 32,
        placement: "left" as const,
    },
];


export default function CcsProcessDiagram({
    tool,
}: Props)
{
    const steps = parseJsonSetting<ProcessStep>(
        tool.settings,
        "steps",
        getInteractionListDefaults<ProcessStep>(
            tool.interactionType,
            "steps"
        )
    ).slice(0, 3);


    const [selectedId, setSelectedId] =
        useState<string | null>(null);


    const [discoveredIds, setDiscoveredIds] =
        useState<string[]>([]);


    const allDiscovered =
        steps.length === 3
        && steps.every(
            (step) => discoveredIds.includes(step.id)
        );


    function toggleStep(id: string)
    {
        setDiscoveredIds((current) =>
            current.includes(id)
                ? current
                : [...current, id]
        );

        setSelectedId((current) =>
            current === id ? null : id
        );
    }


    return (
        <Materi1InteractionFrame
            section="Bagian 3"
            instruction={
                tool.instructions
                || "Pilih penanda informasi pada diagram untuk mempelajari tahapan CCS."
            }
        >

            {/* PROCESS DIAGRAM */}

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
                        src={DIAGRAM_IMAGE}
                        alt="Ilustrasi proses Capture, Transport, dan Storage dalam CCS"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m1-scene-image"
                    />

                </div>


                {/* WHITE INFORMATION MARKERS */}

                <div
                    className="m1-scene-overlay"
                    role="group"
                    aria-label="Tiga tahapan proses CCS"
                >

                    {steps.map((step, index) =>
                    {
                        const position = MARKER_POSITIONS[index];

                        if (!position)
                        {
                            return null;
                        }


                        return (
                            <SceneCallout
                                key={step.id}
                                id={step.id}
                                title={step.title}
                                description={step.description}
                                eyebrow={`CCS PROCESS · STEP ${index + 1}`}
                                variant="info"
                                x={position.x}
                                y={position.y}
                                placement={position.placement}
                                delay={index * .3}
                                active={selectedId === step.id}
                                discovered={discoveredIds.includes(step.id)}
                                onToggle={() =>
                                    toggleStep(step.id)
                                }
                            />
                        );
                    })}

                </div>

            </div>


            {/* PROCESS PROGRESS */}

            <div className="m1-progress-card">

                <div className="m1-progress-heading">

                    <div>
                        <span>
                            CCS PROCESS
                        </span>

                        <strong>
                            Tahapan yang dipelajari
                        </strong>
                    </div>

                    <b>
                        {discoveredIds.length} / 3
                    </b>

                </div>


                <div className="m1-process-progress-track">

                    {steps.map((step) => (
                        <span
                            key={step.id}
                            className={
                                discoveredIds.includes(step.id)
                                    ? "is-complete"
                                    : ""
                            }
                        />
                    ))}

                </div>


                <p>
                    Tekan penanda informasi pada diagram untuk mempelajari
                    setiap tahapan.
                </p>

            </div>


            {/* COMPLETION */}

            {allDiscovered && (
                <div
                    className="m1-completion-card"
                    role="status"
                    aria-live="polite"
                >

                    <span>
                        ALL PROCESS DISCOVERED
                    </span>

                    <strong>
                        Kesimpulan
                    </strong>

                    <p>
                        {getStringSetting(
                            tool.settings,
                            "completionFeedback",
                            "Capture, Transport, dan Storage merupakan tiga proses utama dalam CCS."
                        )}
                    </p>

                </div>
            )}

        </Materi1InteractionFrame>
    );
}
