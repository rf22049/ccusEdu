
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
        category: "EXPLORATION",
        title: "Carbon Journey",
        description:
            "Jelajahi perjalanan karbon dan pahami tiga tahapan utama teknologi Carbon Capture and Storage.",
        image:
            "/assets/homepage-carbon-journey/05_environment/Game_Icon.png",
        imageAlt: "Ilustrasi controller permainan Carbon Journey",
        imageClass: "game-art-controller",
        href: "/#carbon-journey",
        action: "Jelajahi Perjalanan",
    },
    {
        number: "02",
        category: "INTERACTIVE SIMULATION",
        title: "Carbon Lab",
        description:
            "Atur skenario penangkapan karbon dan amati bagaimana CO₂ dikelola hingga penyimpanan geologi.",
        image:
            "/assets/homepage-carbon-journey/05_environment/Carbon_Lab.png",
        imageAlt: "Ilustrasi simulasi fasilitas Carbon Lab",
        imageClass: "game-art-landscape",
        href: "/#carbon-lab",
        action: "Mulai Simulasi",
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
                            02 EXPERIENCES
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
                                        <Image
                                            src={game.image}
                                            alt={game.imageAlt}
                                            width={
                                                game.imageClass ===
                                                "game-art-controller"
                                                    ? 1312
                                                    : 1774
                                            }
                                            height={
                                                game.imageClass ===
                                                "game-art-controller"
                                                    ? 1199
                                                    : 887
                                            }
                                            className={`game-card-image ${game.imageClass}`}
                                        />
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
