import Image from "next/image";
import Link from "next/link";

function ArrowIcon()
{
    return (
        <svg
            width="22"
            height="22"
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
    );
}

export default function HeroVideoBackground()
{
    return (
        <section
            className="ccus-hero"
            aria-labelledby="ccus-hero-title"
        >
            <div
                className="ccus-hero-decoration"
                aria-hidden="true"
            >
                <span className="ccus-hero-orbit orbit-one" />
                <span className="ccus-hero-orbit orbit-two" />

                <Image
                    src="/assets/homepage-carbon-journey/05_environment/cloud_large.png"
                    alt=""
                    width={290}
                    height={150}
                    className="ccus-hero-cloud cloud-one"
                />
                <Image
                    src="/assets/homepage-carbon-journey/05_environment/cloud_small.png"
                    alt=""
                    width={215}
                    height={125}
                    className="ccus-hero-cloud cloud-two"
                />
            </div>

            <div className="ccus-hero-inner">

                {/* HERO COPY */}
                <div className="ccus-hero-copy">
                    <p className="ccus-hero-eyebrow">
                        <span className="ccus-hero-eyebrow-dot" />
                        KENALI TEKNOLOGI CCS
                    </p>

                    <h1 id="ccus-hero-title">
                        Ke mana karbon pergi
                        <br />
                        setelah ditangkap?
                    </h1>

                    <p className="ccus-hero-description">
                        Jelajahi perjalanan karbon dan pahami bagaimana
                        teknologi CCS membantu mengelola emisi serta
                        mendukung bumi yang lebih lestari.
                    </p>

                    <div className="ccus-hero-actions">
                        <Link
                            href="#carbon-journey"
                            className="ccus-hero-primary"
                        >
                            <span>Jelajahi Carbon Journey</span>
                            <ArrowIcon />
                        </Link>

                        <Link
                            href="/belajar-ccs"
                            className="ccus-hero-secondary"
                        >
                            Mulai Belajar
                        </Link>
                    </div>
                </div>

                {/* VIDEO INTRODUCTION */}
                <div
                    className="ccus-hero-media"
                    aria-label="Area video pengantar CCS"
                >
                    <div className="ccus-hero-media-header">
                        <span className="ccus-hero-media-caption">
                            SERI EDUKASI
                        </span>
                    </div>

                    <div className="ccus-hero-media-frame">
                        <video
                            className="ccus-hero-video-player"
                            controls
                            playsInline
                            preload="metadata"
                            poster="/assets/thumbnail.jpg"
                            aria-label="Video pengantar teknologi CCS"
                        >
                            <source
                                src="/assets/CCS.mp4"
                                type="video/mp4"
                            />
                            Browser kamu tidak mendukung pemutaran video.
                        </video>

                        <div className="ccus-hero-video-caption">
                            <span>CCS INTRODUCTION</span>
                            <span>CAPTURE · TRANSPORT · STORAGE</span>
                        </div>
                    </div>

                    <p className="ccus-hero-media-note">
                        TANGKAP <span>·</span> BAWA <span>·</span> SIMPAN
                    </p>

                </div>

            </div>

            <div className="ccus-hero-scroll">
                <span className="ccus-scroll-mouse">
                    <i />
                </span>

                <span>SCROLL UNTUK MENJELAJAHI</span>

            </div>

        </section>
    );
}