"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteContent } from "@/lib/use-site-content";

export default function GameCatalog() {
    const { games } = useSiteContent();
    const activeGames = games.filter((game) => game.enabled);

    return (
        <main className="game-page">
            <div className="container game-shell">
                <header className="game-heading">
                    <h1>
                        Belajar dengan
                        <br />
                        <span>Cara yang Menyenangkan.</span>
                    </h1>

                    <p>
                        Pilih pengalaman interaktif yang ingin kamu jelajahi.
                        Temukan konsep CCS melalui eksplorasi dan simulasi
                        yang lebih menarik.
                    </p>
                </header>

                <section className="game-selection">
                    <div className="game-selection-heading">
                        <h2>Pilih Permainan</h2>
                    </div>
            
                    {activeGames.length ? (
                        <div className="game-grid">
                            {activeGames.map((game, index) => (
                                <Link
                                    href={game.href}
                                    className="game-card"
                                    key={game.id}
                                >
                                    <div className="game-card-art">
                                        <div className="game-card-art-grid" />

                                        <span className="game-card-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="game-card-category">
                                            {game.category}
                                        </span>

                                        <div className="game-card-thumbnail">
                                            {game.image ? (
                                                <Image
                                                    src={game.image}
                                                    alt={game.imageAlt}
                                                    width={1312}
                                                    height={1199}
                                                    className="game-card-image"
                                                />
                                            ) : (
                                                <div
                                                    className="game-card-placeholder"
                                                    role="img"
                                                    aria-label={game.imageAlt}
                                                >
                                                    <span aria-hidden="true">⛏</span>
                                                    <strong>CCS GAME</strong>
                                                </div>
                                            )}
                                        </div>

                                        <span className="game-card-art-caption">
                                            CCUS EDU INTERACTIVE
                                        </span>
                                    </div>

                                    <div className="game-card-content">
                                        <div className="game-card-title-row">
                                            <div>
                                                <span className="game-card-index">
                                                    EXPERIENCE {String(index + 1).padStart(2, "0")}
                                                </span>

                                                <h3>{game.title}</h3>
                                            </div>
                                        </div>

                                        <p>{game.description}</p>

                                        <div className="game-card-action">
                                            <span>{game.action}</span>

                                            <svg
                                                className="game-card-action-arrow"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M5 12H19M13 6L19 12L13 18"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="game-empty-state">Belum ada permainan yang tersedia.</p>
                    )}
                </section>

                <div className="game-footer-note">
                    <span className="game-footer-mark">CCUS EDU</span>
                    <span>Explore. Learn. Play.</span>
                </div>
            </div>
        </main>
    );
}
