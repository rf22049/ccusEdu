
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Permainan — CCUS Edu",
    description:
        "Jelajahi pengalaman interaktif dan permainan edukasi tentang Carbon Capture and Storage.",
};

const games = [
    {
        number: "01",
        category: "CCS STRATEGY SIMULATION",
        title: "Misi Karbon: CCS Commander",
        description:
            "Pimpin proyek CCS Nusantara, ambil keputusan di setiap tahap, dan seimbangkan anggaran, penyimpanan CO₂, kepercayaan publik, serta tekanan reservoir.",
        image: "/games/misi-karbon-ccs/Assets/Generated/ccs-crest.svg",
        imageAlt: "Lencana permainan Misi Karbon: CCS Commander",
        imageClass: "game-art-controller",
        href: "/permainan/misi-karbon-ccs",
        action: "Mainkan Misi Karbon",
    },
    {
        number: "02",
        category: "CCS EXPLORATION GAME",
        title: "CO₂ Deep Journey: CCS Driller",
        description:
            "Jelajahi dunia bawah tanah, bor menuju reservoir, dan pelajari penyimpanan CO₂ melalui permainan interaktif.",
        image: null,
        imageAlt: "Ilustrasi permainan CCS Driller",
        imageClass: "game-art-controller",
        href: "/permainan/ccs-driller",
        action: "Mainkan CCS Driller",
    },
];

export default function GamesPage()
{
    return (
        <main className="game-page">
            <div className="container game-shell">
                <header className="game-heading">
                    <div className="game-eyebrow">
                        <span className="game-eyebrow-line" />
                        <span>EXPLORE & PLAY</span>
                        <span className="game-eyebrow-dot" />
                    </div>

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
                        <div>
                            <span>CHOOSE YOUR EXPERIENCE</span>
                            <h2>Pilih Permainan</h2>
                        </div>

                        <span className="game-selection-count">
                            {String(games.length).padStart(2, "0")} EXPERIENCES
                        </span>
                    </div>

                    <div className="game-grid">
                        {games.map((game) => (
                            <Link
                                href={game.href}
                                className="game-card"
                                key={game.number}
                            >
                                <div className="game-card-art">
                                    <div className="game-card-art-grid" />

                                    <span className="game-card-number">
                                        {game.number}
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
                                                className={`game-card-image ${game.imageClass}`}
                                            />
                                        ) : (
                                            <div
                                                className="game-card-placeholder"
                                                role="img"
                                                aria-label={game.imageAlt}
                                            >
                                                <span aria-hidden="true">⛏</span>
                                                <strong>CCS DRILLER</strong>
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
                                                EXPERIENCE {game.number}
                                            </span>

                                            <h3>{game.title}</h3>
                                        </div>

                                        <span className="game-card-arrow">
                                            →
                                        </span>
                                    </div>

                                    <p>{game.description}</p>

                                    <div className="game-card-action">
                                        <span>{game.action}</span>
                                        <span aria-hidden="true">↗</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <div className="game-footer-note">
                    <span className="game-footer-mark">CCUS EDU</span>
                    <span>Explore. Learn. Play.</span>
                </div>
            </div>
        </main>
    );
}
