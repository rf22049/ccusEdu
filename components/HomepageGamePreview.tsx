"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteContent } from "@/lib/use-site-content";

export default function HomepageGamePreview()
{
    const { games } = useSiteContent();
    const featuredGame = games.find((game) => game.enabled);

    return (
        <section
            className="ccus-game-section"
            id="game"
            aria-labelledby="ccus-game-title"
        >

            <div className="ccus-game-container">
                <div className="ccus-game-banner">

                    {/* GAME CONTENT */}
                    <div className="ccus-game-copy">
                        <span className="ccus-game-eyebrow">
                            CCUS EDU · INTERACTIVE LEARNING
                        </span>

                        <h2 id="ccus-game-title">
                            Jelajahi Teknologi CCS
                            <span> Melalui Petualangan Interaktif.</span>
                        </h2>

                        <p>
                            Pelajari perjalanan karbon melalui pengalaman
                            bermain yang menggabungkan eksplorasi,
                            tantangan, dan pengetahuan tentang teknologi CCS.
                        </p>

                        <span className="ccus-game-status">
                            <span />
                            {featuredGame ? "GAME TERSEDIA · MAIN SEKARANG" : "GAME BELUM TERSEDIA"}
                        </span>

                        <Link
                            href={featuredGame?.href ?? "/permainan"}
                            className="ccus-game-link"
                        >
                            <span>{featuredGame?.action ?? "Jelajahi Permainan"}</span>
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M4 12H20M13 5L20 12L13 19"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </Link>
                    </div>

                    {/* GAME VISUAL */}
                    <div className="ccus-game-artboard">
                        <div className="ccus-game-art-glow" />

                        <Image
                            src="/assets/homepage-carbon-journey/04_storage/onshore_storage_facility.png"
                            alt="Ilustrasi fasilitas penyimpanan karbon"
                            width={780}
                            height={250}
                            className="ccus-game-facility"
                        />

                        <Image
                            src="/assets/homepage-carbon-journey/03_transport/co2_transport_ship.png"
                            alt="Ilustrasi kapal pengangkut karbon"
                            width={737}
                            height={320}
                            className="ccus-game-ship"
                        />

                        <div className="ccus-game-floating-label label-capture">
                            CAPTURE
                        </div>

                        <div className="ccus-game-floating-label label-storage">
                            STORAGE
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}