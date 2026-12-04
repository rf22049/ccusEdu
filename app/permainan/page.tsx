
import type { Metadata } from "next";
import GameCatalog from "@/components/game-catalog";

export const metadata: Metadata = {
    title: "Permainan — CCUS Edu",
    description:
        "Jelajahi pengalaman interaktif dan permainan edukasi tentang Carbon Capture and Storage.",
};

export default function GamesPage()
{
    return <GameCatalog />;
}
