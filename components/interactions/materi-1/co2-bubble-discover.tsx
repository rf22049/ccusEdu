
"use client";

import { useState } from "react";
import Image from "next/image";

import type {
    SlideInteractionTool,
} from "@/lib/materials";

import {
    getInteractionListDefaults,
    parseJsonSetting,
    type ExploreItem,
} from "@/lib/interactions/registry";

import Materi1InteractionFrame from "./interaction-frame";
import SceneCallout from "./scene-callout";


type Props = {
    tool: SlideInteractionTool;
};


const SCENE_IMAGE =
    "/assets/Interaction/Materi%201/Bagian%201.png";


const BUBBLE_POSITIONS = [
    {
        x: 23,
        y: 37,
        placement: "right" as const,
    },
    {
        x: 51,
        y: 17,
        placement: "bottom" as const,
    },
    {
        x: 83,
        y: 35,
        placement: "left" as const,
    },
    {
        x: 72,
        y: 75,
        placement: "left" as const,
    },
];


export default function Co2BubbleDiscover({
    tool,
}: Props)
{
    const items = parseJsonSetting<ExploreItem>(
        tool.settings,
        "items",
        getInteractionListDefaults<ExploreItem>(
            tool.interactionType,
            "items"
        )
    ).slice(0, 4);


    const [selectedId, setSelectedId] =
        useState<string | null>(null);


    const [discoveredIds, setDiscoveredIds] =
        useState<string[]>([]);


    function toggleBubble(id: string)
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
            section="Bagian 1"
            instruction={
                tool.instructions
                || "Pilih gelembung CO₂ untuk menemukan informasi."
            }
        >

            {/* MAIN SCENE */}

            <div
                className="m1-scene"
                style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1672 / 941",
                }}
            >

                {/* BACKGROUND */}

                <div
                    className="m1-scene-media"
                    style={{
                        position: "absolute",
                        inset: 0,
                    }}
                >

                    <Image
                        src={SCENE_IMAGE}
                        alt="Bumi dan fasilitas industri dalam lingkungan hijau"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 1100px"
                        className="m1-scene-image"
                    />

                </div>


                {/* FLOATING CO₂ */}

                <div
                    className="m1-scene-overlay"
                    role="group"
                    aria-label="Gelembung informasi CO₂"
                >

                    {items.map((item, index) =>
                    {
                        const position =
                            BUBBLE_POSITIONS[index];


                        return (
                            <SceneCallout
                                key={item.id}
                                id={item.id}
                                title={item.label}
                                description={item.description}
                                variant="co2"
                                x={position.x}
                                y={position.y}
                                placement={position.placement}
                                delay={index * .35}
                                active={selectedId === item.id}
                                discovered={discoveredIds.includes(item.id)}
                                onToggle={() =>
                                    toggleBubble(item.id)
                                }
                            />
                        );
                    })}

                </div>

            </div>


            {/* DISCOVERY PROGRESS */}

            <div className="m1-progress-card">

                <div className="m1-progress-heading">

                    <div>
                        <span>
                            CO₂ DISCOVERY
                        </span>

                        <strong>
                            Informasi ditemukan
                        </strong>
                    </div>

                    <b>
                        {discoveredIds.length} / {items.length}
                    </b>

                </div>


                <div className="m1-progress-track">

                    <span
                        style={{
                            width: items.length
                                ? `${discoveredIds.length / items.length * 100}%`
                                : "0%",
                        }}
                    />

                </div>


                <p>
                    Pilih gelembung CO₂ untuk membuka informasi.
                </p>

            </div>

        </Materi1InteractionFrame>
    );
}
