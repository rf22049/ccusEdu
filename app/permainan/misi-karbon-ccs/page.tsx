import type { Metadata } from "next";
import GameEmbed from "@/components/game-embed";

export const metadata: Metadata = {
  title: "Misi Karbon: CCS Commander — CCUS Edu",
  description:
    "Pimpin simulasi proyek CCS dan pelajari keputusan penting dalam penangkapan, transportasi, dan penyimpanan karbon.",
};

export default function MisiKarbonPage() {
  return (
    <GameEmbed
      title="Misi Karbon: CCS Commander"
      kicker="SIMULASI INTERAKTIF CCS"
      src="/games/misi-karbon-ccs/index.html"
    />
  );
}
