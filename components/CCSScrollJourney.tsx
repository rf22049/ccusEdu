"use client";

import Image from "next/image";
import {
    useEffect,
    useRef,
    useState
} from "react";

const ASSET_PATH = "/assets/homepage-carbon-journey";

const TOTAL_DURATION = 58500;

const PHASES = [
    {
        key: "industry",
        number: "01",
        category: "INDUSTRIAL EMISSION",
        title: "Semuanya Berawal dari Industri",
        description:
            "Aktivitas industri menghasilkan emisi karbon dioksida. Melalui teknologi CCS, emisi tersebut dapat ditangkap sebelum dilepaskan ke atmosfer."
    },
    {
        key: "capture",
        number: "02",
        category: "CARBON CAPTURE",
        title: "Karbon Mulai Ditangkap",
        description:
            "Fasilitas Carbon Capture memisahkan karbon dioksida dari gas buang. Karbon yang telah ditangkap kemudian dialirkan melalui jaringan pipa."
    },
    {
        key: "transport",
        number: "03",
        category: "CARBON TRANSPORT",
        title: "Karbon Memulai Perjalanan",
        description:
            "CO₂ yang telah ditangkap diangkut menggunakan kapal khusus menuju lokasi penyimpanan yang telah ditentukan."
    },
    {
        key: "onshore",
        number: "04",
        category: "ONSHORE FACILITY",
        title: "Tiba di Fasilitas Penyimpanan",
        description:
            "Kapal tiba di fasilitas tujuan. CO₂ kemudian dialirkan menuju jaringan pipa dan fasilitas penyimpanan di darat."
    },
    {
        key: "storage",
        number: "05",
        category: "GEOLOGICAL STORAGE",
        title: "Tersimpan Jauh di Bawah Tanah",
        description:
            "CO₂ diinjeksi melalui sumur menuju formasi geologi bawah tanah yang sesuai untuk penyimpanan jangka panjang."
    }
];

const PHASE_STARTS = [
    0,
    13000,
    27000,
    44000,
    53000
];

export default function CCSScrollJourney()
{
    const sectionRef = useRef<HTMLElement>(null);

    const [activePhase, setActivePhase] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() =>
    {
        const section = sectionRef.current;

        if (!section)
        {
            return;
        }

        let animationFrame = 0;
        let started = false;
        let observer: IntersectionObserver | null = null;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const finishAnimation = () =>
        {
            section.style.setProperty(
                "--story-progress",
                "1"
            );

            setActivePhase(PHASES.length - 1);
            setIsPlaying(true);
            setIsComplete(true);
        };

        const animate = (timestamp: number, startTime: number) =>
        {
            const elapsed = timestamp - startTime;

            if (elapsed >= TOTAL_DURATION)
            {
                finishAnimation();
                return;
            }

            const progress = elapsed / TOTAL_DURATION;

            section.style.setProperty(
                "--story-progress",
                String(progress)
            );

            let nextPhase = 0;

            for (let index = 0; index < PHASE_STARTS.length; index++)
            {
                if (elapsed >= PHASE_STARTS[index])
                {
                    nextPhase = index;
                }
            }

            setActivePhase((currentPhase) =>
            {
                return currentPhase === nextPhase
                    ? currentPhase
                    : nextPhase;
            });

            animationFrame = window.requestAnimationFrame(
                (nextTimestamp) =>
                {
                    animate(nextTimestamp, startTime);
                }
            );
        };

        const startAnimation = () =>
        {
            if (started)
            {
                return;
            }

            started = true;

            observer?.disconnect();

            if (reducedMotion.matches)
            {
                setActivePhase(PHASES.length - 1);
                setIsComplete(true);
                return;
            }

            setIsPlaying(true);

            const startTime = performance.now();

            animationFrame = window.requestAnimationFrame(
                (timestamp) =>
                {
                    animate(timestamp, startTime);
                }
            );
        };

        observer = new IntersectionObserver(
            (entries) =>
            {
                entries.forEach((entry) =>
                {
                    if (entry.isIntersecting)
                    {
                        startAnimation();
                    }
                });
            },
            {
                threshold: 0.3
            }
        );

        observer.observe(section);

        return () =>
        {
            observer?.disconnect();

            window.cancelAnimationFrame(animationFrame);
        };
    }, []);

    const phase = PHASES[activePhase];

    const particles = Array.from(
        { length: 12 },
        (_, index) => index + 1
    );

    return (
        <section
            ref={sectionRef}
            className={
                "ccus-story" +
                (isPlaying ? " is-playing" : "") +
                (isComplete ? " is-complete" : "")
            }
            id="carbon-journey"
            aria-label="Perjalanan teknologi Carbon Capture and Storage"
        >

            <div className="ccus-story-stage">

                {/* CONTINUOUS BLUE BACKGROUND */}
                <div className="ccus-story-background" />

                {/* CONNECTED INDUSTRY + PIPE + CAPTURE PANORAMA */}
                <div className="ccus-story-panorama">

                    <Image
                        src={`${ASSET_PATH}/industry_x_carbon.png`}
                        alt="Ilustrasi pabrik, jalur pipa, dan fasilitas Carbon Capture"
                        width={2172}
                        height={724}
                        className="ccus-story-panorama-image"
                        priority
                    />

                </div>

                {/* FOUR CO2 CLOUDS */}
                <div className="ccus-story-co2-clouds">

                    {[1, 2, 3, 4].map((cloud) => (
                        <Image
                            key={cloud}
                            src={`${ASSET_PATH}/06_emissions/cloud_co2.png`}
                            alt=""
                            width={240}
                            height={160}
                            className={`ccus-story-cloud cloud-${cloud}`}
                        />
                    ))}

                </div>

                {/* DARK EMISSION PARTICLES */}
                <div className="ccus-story-particles particles-dark">

                    {particles.map((particle) => (
                        <span
                            key={particle}
                            className={`particle particle-${particle}`}
                        />
                    ))}

                </div>

                {/* CAPTURED BLUE CO2 PARTICLES */}
                <div className="ccus-story-particles particles-blue">

                    {particles.map((particle) => (
                        <span
                            key={particle}
                            className={`particle particle-${particle}`}
                        />
                    ))}

                </div>

                {/* PARTICLES TRAVELLING TO STORAGE */}
                <div className="ccus-story-particles particles-storage">

                    {particles.map((particle) => (
                        <span
                            key={particle}
                            className={`particle particle-${particle}`}
                        />
                    ))}

                </div>

                {/* OCEAN */}
                <div className="ccus-story-ocean">

                    <Image
                        src={`${ASSET_PATH}/05_environment/ocean_wave.png`}
                        alt=""
                        width={2172}
                        height={724}
                        className="ccus-story-ocean-wave"
                    />

                </div>

                {/* COASTLINE AND GREEN LAND */}
                <div className="ccus-story-land">

                    <Image
                        src={`${ASSET_PATH}/05_environment/green_hills.png`}
                        alt=""
                        width={2172}
                        height={724}
                        className="ccus-story-hills"
                    />

                    <Image
                        src={`${ASSET_PATH}/05_environment/greenery_strip.png`}
                        alt=""
                        width={2172}
                        height={724}
                        className="ccus-story-greenery"
                    />

                </div>

                {/* TRANSPORT SHIP */}
                <div className="ccus-story-ship">

                    <Image
                        src={`${ASSET_PATH}/03_transport/co2_transport_ship.png`}
                        alt="Kapal pengangkut karbon dioksida"
                        width={1774}
                        height={887}
                        className="ccus-story-ship-image"
                    />

                </div>

                {/* ONSHORE FACILITY */}
                <div className="ccus-story-facility">

                    <Image
                        src={`${ASSET_PATH}/04_storage/onshore_storage_facility.png`}
                        alt="Fasilitas penyimpanan karbon di darat"
                        width={1855}
                        height={848}
                        className="ccus-story-facility-image"
                    />

                </div>

                {/* UNDERGROUND STORAGE */}
                <div className="ccus-story-underground">

                    <Image
                        src={`${ASSET_PATH}/04_storage/underground_co2_injection.png`}
                        alt="Ilustrasi injeksi CO2 ke formasi geologi bawah tanah"
                        width={1774}
                        height={887}
                        className="ccus-story-underground-image"
                    />

                </div>

                {/* SYNCHRONIZED STORY INFORMATION */}
                <div className="ccus-story-information">

                    <div className="ccus-story-heading">

                        <span>CARBON JOURNEY</span>

                        <span>
                            {phase.number} / 05
                        </span>

                    </div>

                    <div
                        key={phase.key}
                        className="ccus-story-copy"
                        aria-live="polite"
                        aria-atomic="true"
                    >

                        <span className="ccus-story-category">
                            {phase.category}
                        </span>

                        <h2>
                            {phase.title}
                        </h2>

                        <p>
                            {phase.description}
                        </p>

                    </div>

                </div>

                {/* AUTOMATIC TIMELINE */}
                <div className="ccus-story-timeline">

                    <div className="ccus-story-timeline-track">
                        <span />
                    </div>

                    <div className="ccus-story-timeline-steps">

                        {PHASES.map((item, index) => (
                            <div
                                key={item.key}
                                className={
                                    activePhase === index
                                        ? "is-active"
                                        : activePhase > index
                                            ? "is-completed"
                                            : ""
                                }
                            >

                                <span>
                                    {item.number}
                                </span>

                                <small>
                                    {item.category}
                                </small>

                            </div>
                        ))}

                    </div>

                </div>

            </div>

        </section>
    );
}