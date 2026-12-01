import Image from "next/image";
import Link from "next/link";

const exploreItems = [
    {
        number: "01",
        category: "CCS FUNDAMENTAL",
        title: "Mengenal CCS",
        description:
            "Kenali konsep dasar Carbon Capture and Storage serta perannya dalam pengelolaan emisi karbon.",
        image:
        "/assets/homepage-carbon-journey/industry_x_carbon.png",
        href: "/belajar-ccs"
    },
    
    {
        number: "02",
        category: "CARBON CAPTURE",
        title: "Teknologi Capture",
        description:
            "Pelajari bagaimana karbon dioksida ditangkap dan dipisahkan dari sumber emisi.",
        image:
            "/assets/homepage-carbon-journey/02_capture/carbon_capture_unit.png",
        href: "/belajar-ccus"
    },
    {
        number: "03",
        category: "CARBON TRANSPORT",
        title: "Perjalanan CO₂",
        description:
            "Jelajahi metode transportasi karbon melalui jaringan pipa maupun kapal khusus.",
        image:
            "/assets/homepage-carbon-journey/03_transport/co2_transport_ship.png",
        href: "/materi-modul"
    },
    {
        number: "04",
        category: "GEOLOGICAL STORAGE",
        title: "Penyimpanan Karbon",
        description:
            "Pahami proses injeksi CO₂ dan penyimpanan dalam formasi geologi bawah tanah.",
        image:
            "/assets/homepage-carbon-journey/04_storage/underground_co2_injection.png",
        href: "/materi-modul"
    }
];

function ArrowIcon()
{
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M4 12H20M13 5L20 12L13 19"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function HomepageExploreGrid()
{
    return (
        <section
            className="ccus-explore-section"
            id="materi"
            aria-labelledby="ccus-explore-title"
        >

            <div className="ccus-explore-container">

                {/* SECTION HEADING */}
                <div className="ccus-explore-heading">

                    <div>

                        <span className="ccus-explore-kicker">
                            MULAI DARI SINI
                        </span>

                        <h2 id="ccus-explore-title">
                            Jelajahi Dunia CCS
                        </h2>

                        <p>
                            Kenali konsepnya, pahami prosesnya,
                            dan temukan berbagai materi pembelajaran CCS.
                        </p>

                    </div>

                    <Link
                        href="/materi-modul"
                        className="ccus-explore-all"
                    >
                        <span>Lihat semua materi</span>
                        <ArrowIcon />
                    </Link>
                </div>

                {/* HORIZONTAL CARD GALLERY */}
                <div className="ccus-explore-track">
                    {exploreItems.map((item) => (
                        <article
                            key={item.number}
                            className="ccus-explore-card"
                        >
                            <Link
                                href={item.href}
                                className="ccus-explore-card-link"
                                aria-label={`Pelajari ${item.title}`}
                            >
                                <div className="ccus-explore-visual">

                                    <span className="ccus-explore-number">
                                        {item.number}
                                    </span>

                                    <Image
                                        src={item.image}
                                        alt={`Ilustrasi ${item.title}`}
                                        width={780}
                                        height={320}
                                        className="ccus-explore-image"
                                        sizes="(max-width: 640px) 80vw, (max-width: 1100px) 45vw, 25vw"
                                    />
                                </div>

                                <div className="ccus-explore-card-content">
                                    <span className="ccus-explore-category">
                                        {item.category}
                                    </span>

                                    <h3>
                                        {item.title}
                                    </h3>

                                    <p>
                                        {item.description}
                                    </p>

                                    <span className="ccus-explore-card-action">
                                        Pelajari lebih lanjut
                                        <ArrowIcon />
                                    </span>
                                </div>
                            </Link>
                        </article>
                    ))}
                </div>

                <div className="ccus-explore-scroll-note">
                    <span />
                    GESER UNTUK MENJELAJAHI
                </div>
            </div>
        </section>
    );
}