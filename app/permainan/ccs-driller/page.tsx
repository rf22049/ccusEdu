import type { Metadata } from "next";
import GameEmbed from "@/components/game-embed";

export const metadata: Metadata = {
  title: "CO₂ Deep Journey: CCS Driller — CCUS Edu",
  description:
    "Jelajahi penyimpanan CO₂ bawah tanah dalam permainan interaktif CCS Driller.",
};

export default function CcsDrillerPage() {
  return (
    <GameEmbed
      title="CO₂ Deep Journey: CCS Driller"
      kicker="PERMAINAN PETUALANGAN CCS"
      src="/games/CCS-Driller/CO%E2%82%82%20Deep%20Journey%20%E2%80%93%20CCS%20Driller.html"
    />
  );
}
