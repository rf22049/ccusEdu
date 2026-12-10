"use client";
import Image from "next/image";
import Link from "next/link";
import SiteSelect from "@/components/site-select";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSiteContent } from "@/lib/use-site-content";
const ASSET = "/assets/homepage-carbon-journey";
const stages = [
    {
        number: "01",
        title: "Capture",
        subtitle: "Menangkap Karbon",
        description: "Menangkap dan memisahkan CO₂ dari sumber emisi industri sebelum dilepaskan ke atmosfer.",
        image: `${ASSET}/02_capture/carbon_capture_unit.png`,
        category: "CARBON CAPTURE",
        href: "/belajar-ccus/carbon-capture",
    },
    {
        number: "02",
        title: "Transport",
        subtitle: "Mengangkut Karbon",
        description: "Mengangkut CO₂ yang telah ditangkap melalui jaringan pipa atau kapal khusus menuju lokasi tujuan.",
        image: `${ASSET}/03_transport/co2_transport_ship.png`,
        category: "CARBON TRANSPORT",
        href: "/belajar-ccus/integrasi-ccus",
    },
    {
        number: "03",
        title: "Storage",
        subtitle: "Menyimpan Karbon",
        description: "Menyimpan CO₂ ke dalam formasi geologi bawah permukaan yang telah dinilai kelayakannya.",
        image: `${ASSET}/04_storage/underground_co2_injection.png`,
        category: "GEOLOGICAL STORAGE",
        href: "/belajar-ccus/carbon-storage",
    },
];

/* =================================================
   WORLD MAP COORDINATE SYSTEM
   Map aspect ratio: 1774 / 887
   Longitude: -180 to 180
   Latitude: approximately 85 to -60
================================================= */

const MAP_BOUNDS = {
    west: -180,
    east: 180,
    north: 85,
    south: -60,
};

const toMapCoordinates = (
    latitude: number,
    longitude: number
) =>
{
    const x =
        ((longitude - MAP_BOUNDS.west) /
        (MAP_BOUNDS.east - MAP_BOUNDS.west)) * 100;

    const y =
        ((MAP_BOUNDS.north - latitude) /
        (MAP_BOUNDS.north - MAP_BOUNDS.south)) * 100;

    return {
        x,
        y,
    };
};

const projects = [
    // ==========================================
    // NORTH AMERICA — UNITED STATES
    // ==========================================
    {
        country: "United States",
        name: "Terrell Natural Gas Processing Plant",
        location: "Terrell County, Texas",
        description: "Fasilitas pemrosesan gas alam yang memisahkan CO₂ dari gas hasil produksi. CO₂ yang dipisahkan telah digunakan untuk enhanced oil recovery.",
        status: "Operational",
        latitude: 30.3736,
        longitude: -101.8433,
        source: "https://www.oxy.com/",
    },
    {
        country: "United States",
        name: "Shute Creek Gas Processing Facility",
        location: "La Barge, Wyoming",
        description: "Fasilitas pemrosesan gas alam yang memisahkan CO₂ dan menyalurkannya melalui jaringan pipa untuk pemanfaatan dan penyimpanan.",
        status: "Operational",
        latitude: 41.88374,
        longitude: -110.0876,
        source: "https://corporate.exxonmobil.com/",
    },
    {
        country: "United States",
        name: "Great Plains Synfuels Plant",
        location: "Beulah, North Dakota",
        description: "Menangkap CO₂ dari produksi synthetic natural gas dan menyalurkannya melalui pipa untuk enhanced oil recovery dan penyimpanan.",
        status: "Operational",
        latitude: 47.357761,
        longitude: -101.84092,
        source: "https://www.dakotagas.com/",
    },
    {
        country: "United States",
        name: "Century Plant",
        location: "Pecos County, Texas",
        description: "Fasilitas pemrosesan gas alam yang memisahkan CO₂ dari aliran gas untuk kemudian dikompresi dan disalurkan.",
        status: "Operational",
        latitude: 31.42,
        longitude: -103.50,
        source: "https://www.oxy.com/",
    },
    {
        country: "United States",
        name: "Air Products Port Arthur",
        location: "Port Arthur, Texas",
        description: "Menangkap CO₂ dari proses produksi hidrogen di kompleks industri Port Arthur dan menyalurkannya untuk penyimpanan serta pemanfaatan.",
        status: "Operational",
        latitude: 29.866497,
        longitude: -93.965150,
        source: "https://www.airproducts.com/",
    },
    {
        country: "United States",
        name: "Petra Nova",
        location: "Thompsons, Texas",
        description: "Proyek penangkapan CO₂ dari unit pembangkit listrik berbahan bakar batu bara menggunakan teknologi post-combustion capture.",
        status: "Operational",
        latitude: 29.478055,
        longitude: -95.635555,
        source: "https://www.globalccsinstitute.com/",
    },
    {
        country: "United States",
        name: "Coffeyville Gasification Plant",
        location: "Coffeyville, Kansas",
        description: "Menangkap CO₂ dari proses gasifikasi petroleum coke yang digunakan untuk produksi hidrogen dan pupuk.",
        status: "Operational",
        latitude: 29.477075,
        longitude: -95.634892,
        source: "https://www.globalccsinstitute.com/",
    },
    {
        country: "United States",
        name: "ADM Illinois Industrial CCS",
        location: "Decatur, Illinois",
        description: "Menangkap CO₂ dari proses fermentasi produksi etanol dan menyimpannya dalam formasi geologi bawah tanah.",
        status: "Operational",
        latitude: 39.84,
        longitude: -88.95,
        source: "https://www.adm.com/",
    },

    // ==========================================
    // NORTH AMERICA — CANADA
    // ==========================================
    {
        country: "Canada",
        name: "Quest CCS",
        location: "Fort Saskatchewan, Alberta",
        description: "Menangkap CO₂ dari produksi hidrogen di fasilitas Scotford dan menyimpannya lebih dari dua kilometer di bawah permukaan.",
        status: "Operational",
        latitude: 53.740470,
        longitude: -113.023100,
        source: "https://www.shell.ca/en_ca/about-us/projects-and-sites/quest-carbon-capture-and-storage-project.html",
    },
    {
        country: "Canada",
        name: "Boundary Dam CCS",
        location: "Estevan, Saskatchewan",
        description: "Proyek penangkapan karbon pada pembangkit listrik Boundary Dam Unit 3 yang mulai beroperasi pada 2014.",
        status: "Operational",
        latitude: 49.095746,
        longitude: -103.030413,
        source: "https://saskpower.com/our-power-future/infrastructure-projects/carbon-capture-and-storage/boundary-dam-carbon-capture-project",
    },
    {
        country: "Canada",
        name: "Weyburn-Midale CO₂ Project",
        location: "Saskatchewan",
        description: "Proyek injeksi CO₂ pada lapangan minyak Weyburn dan Midale untuk enhanced oil recovery serta penelitian penyimpanan geologis.",
        status: "Operational",
        latitude: 49.510000,
        longitude: -103.680000,
        source: "https://ptrc.ca/",
    },
    {
        country: "Canada",
        name: "Alberta Carbon Trunk Line",
        location: "Redwater–Clive, Alberta (pipeline)",
        description: "Jaringan pipa yang mengangkut CO₂ dari sumber industri menuju fasilitas pemanfaatan dan penyimpanan bawah tanah.",
        status: "Operational",
        latitude: 53.702873,
        longitude: -113.210057,
        source: "https://www.enhanceenergy.com/",
    },

    // ==========================================
    // SOUTH AMERICA
    // ==========================================
    {
        country: "Brazil",
        name: "Petrobras Santos Basin Pre-Salt",
        location: "Santos Basin, Offshore Brazil",
        description: "Menangkap CO₂ yang terpisah dari produksi minyak dan gas pre-salt, kemudian menginjeksikannya kembali ke reservoir bawah laut.",
        status: "Operational",
        latitude: -25.50,
        longitude: -42.50,
        source: "https://petrobras.com.br/",
    },

    // ==========================================
    // EUROPE — NORWAY
    // ==========================================
    {
        country: "Norway",
        name: "Sleipner",
        location: "North Sea",
        description: "Proyek CCS offshore yang memisahkan CO₂ dari produksi gas alam dan menyimpannya dalam formasi Utsira sejak 1996.",
        status: "Operational",
        latitude: 58.37,
        longitude: 1.91,
        source: "https://www.equinor.com/energy/carbon-capture-utilisation-and-storage",
    },
    {
        country: "Norway",
        name: "Snøhvit",
        location: "Snøhvit Storage Area, Barents Sea",
        description: "Menangkap CO₂ dari pengolahan gas alam LNG dan menginjeksikannya ke reservoir bawah laut sejak 2008.",
        latitude: 71.500000,
        longitude: 20.000000,
        source: "https://www.equinor.com/energy/snohvit",
    },
    {
        country: "Norway",
        name: "Northern Lights",
        location: "Øygarden, Western Norway",
        description: "Fasilitas transportasi dan penyimpanan CO₂ lintas negara. Penyimpanan CO₂ pertama dimulai pada Agustus 2025.",
        status: "Operational",
        latitude: 60.56,
        longitude: 4.85,
        source: "https://www.equinor.com/energy/northern-lights",
    },
    {
        country: "Norway",
        name: "Heidelberg Materials Brevik",
        location: "Brevik, Telemark",
        description: "Fasilitas penangkapan CO₂ dari produksi semen yang terhubung dengan rantai transportasi dan penyimpanan Northern Lights.",
        status: "Operational",
        latitude: 59.05,
        longitude: 9.70,
        source: "https://www.heidelbergmaterials.com/",
    },

    // ==========================================
    // EUROPE — ICELAND
    // ==========================================
    {
        country: "Iceland",
        name: "Carbfix Hellisheidi",
        location: "Hellisheidi, Iceland",
        description: "Menyimpan CO₂ melalui mineralisasi dengan menginjeksikannya ke batuan basalt hingga membentuk mineral karbonat.",
        status: "Operational",
        latitude: 64.037220,
        longitude: -21.400830,
        source: "https://www.carbfix.com/",
    },
    {
        country: "Iceland",
        name: "Climeworks Orca",
        location: "Hellisheidi, Iceland",
        description: "Fasilitas Direct Air Capture yang mengambil CO₂ langsung dari atmosfer dan menyimpannya melalui mineralisasi batuan basalt.",
        status: "Operational",
        latitude: 64.043950,
        longitude: -21.399440,
        source: "https://climeworks.com/plant-orca",
    },
    {
        country: "Iceland",
        name: "Climeworks Mammoth",
        location: "Hellisheidi, Iceland",
        description: "Fasilitas Direct Air Capture yang terintegrasi dengan teknologi penyimpanan mineralisasi Carbfix.",
        status: "Operational",
        latitude: 64.044200,
        longitude: -21.415080,
        source: "https://climeworks.com/plant-mammoth",
    },

    // ==========================================
    // EUROPE — OTHER COUNTRIES
    // ==========================================
    {
        country: "Italy",
        name: "Ravenna CCS",
        location: "Ravenna, Adriatic Sea",
        description: "Proyek penyimpanan CO₂ pada reservoir gas yang telah habis di lepas pantai Laut Adriatik.",
        status: "Operational",
        latitude: 44.42,
        longitude: 12.20,
        source: "https://www.eni.com/",
    },
    {
        country: "Denmark",
        name: "Project Greensand",
        location: "Nini West, Danish North Sea",
        description: "Proyek demonstrasi penyimpanan CO₂ offshore pada reservoir minyak dan gas yang telah habis.",
        status: "Demonstration",
        latitude: 56.629910,
        longitude: 5.275809,
        source: "https://www.projectgreensand.com/",
    },
    {
        country: "Netherlands",
        name: "Porthos",
        location: "P18-A Platform, North Sea",
        description: "Jaringan transportasi dan penyimpanan CO₂ di reservoir gas yang telah habis di bawah Laut Utara.",
        status: "Construction",
        latitude: 52.127032,
        longitude: 3.937997,
        source: "https://www.porthosco2.nl/",
    },
    {
        country: "United Kingdom",
        name: "Northern Endurance Partnership",
        location: "Endurance Store, North Sea",
        description: "Infrastruktur transportasi dan penyimpanan CO₂ untuk mendukung industri di kawasan East Coast Cluster.",
        status: "Construction",
        latitude: 54.365759,
        longitude: 0.315623,
        source: "https://nepl.co.uk/",
    },
    {
        country: "United Kingdom",
        name: "Net Zero Teesside Power",
        location: "Teesside, England",
        description: "Proyek pembangkit listrik dengan penangkapan CO₂ yang dirancang untuk mengirimkan karbon ke penyimpanan offshore.",
        status: "Construction",
        latitude: 54.60,
        longitude: -1.15,
        source: "https://www.netzeroteesside.co.uk/",
    },
    {
        country: "Sweden",
        name: "Stockholm Exergi BECCS",
        location: "Stockholm, Sweden",
        description: "Proyek Bioenergy with Carbon Capture and Storage untuk menangkap CO₂ biogenik dari fasilitas energi dan menyimpannya secara permanen.",
        status: "Construction",
        latitude: 59.352000,
        longitude: 18.105000,
        source: "https://www.stockholmexergi.se/",
    },

    // ==========================================
    // MIDDLE EAST
    // ==========================================
    {
        country: "Saudi Arabia",
        name: "Saudi Aramco Uthmaniyah",
        location: "Uthmaniyah, Eastern Province",
        description: "Menangkap CO₂ dari fasilitas pemrosesan gas alam dan menggunakannya untuk enhanced oil recovery.",
        status: "Operational",
        latitude: 24.800000,
        longitude: 49.360000,
        source: "https://www.aramco.com/",
    },
    {
        country: "United Arab Emirates",
        name: "ADNOC Al-Reyadah",
        location: "Abu Dhabi, UAE",
        description: "Menangkap CO₂ dari industri besi dan baja untuk kemudian disalurkan ke reservoir minyak.",
        status: "Operational",
        latitude: 24.320000,
        longitude: 54.470000,
        source: "https://www.adnoc.ae/",
    },
    {
        country: "Qatar",
        name: "QatarEnergy Ras Laffan CCS",
        location: "Ras Laffan, Qatar",
        description: "Menangkap CO₂ dari proses produksi LNG dan menyimpannya dalam formasi geologi bawah tanah.",
        status: "Operational",
        latitude: 25.92,
        longitude: 51.53,
        source: "https://www.qatarenergy.qa/",
    },

    // ==========================================
    // ASIA — CHINA
    // ==========================================
    {
        country: "China",
        name: "Yanchang Petroleum Integrated Demonstration",
        location: "Jingbian, Shaanxi Province",
        description: "Proyek demonstrasi yang menangkap CO₂ dari industri kimia dan menggunakannya untuk enhanced oil recovery.",
        status: "Demonstration",
        latitude: 37.404900,
        longitude: 108.960400,
        source: "https://www.globalccsinstitute.com/",
    },
    {
        country: "China",
        name: "Sinopec Qilu-Shengli",
        location: "Zibo and Dongying, Shandong",
        description: "Menangkap CO₂ dari industri kimia dan menginjeksikannya ke lapangan minyak Shengli untuk enhanced oil recovery.",
        status: "Operational",
        latitude: 37.45,
        longitude: 118.50,
        source: "https://www.sinopec.com/",
    },
    {
        country: "China",
        name: "CNPC Jilin Oil Field",
        location: "Songyuan, Jilin",
        description: "Proyek injeksi CO₂ pada lapangan minyak Jilin untuk enhanced oil recovery.",
        status: "Operational",
        latitude: 45.143320,
        longitude: 124.787718,
        source: "https://www.cnpc.com.cn/",
    },
    {
        country: "China",
        name: "CNOOC Enping Storage Demonstration",
        location: "Enping 15-1, South China Sea",
        description: "Demonstrasi penyimpanan CO₂ offshore dengan injeksi karbon ke formasi geologi bawah laut.",
        status: "Demonstration",
        latitude: 20.588500,
        longitude: 113.475900,
        source: "https://www.cnooc.com.cn/",
    },

    // ==========================================
    // SOUTHEAST ASIA
    // ==========================================
    {
        country: "Indonesia",
        name: "Tangguh CCS",
        location: "Teluk Bintuni, Papua Barat",
        description: "Proyek penangkapan dan penyimpanan CO₂ dari fasilitas LNG Tangguh dengan injeksi ke reservoir bawah tanah.",
        status: "Construction",
        latitude: -2.44314,
        longitude: 133.139,
        source: "https://www.bp.com/",
    },
    {
        country: "Malaysia",
        name: "PETRONAS Kasawari CCS",
        location: "Offshore Sarawak, South China Sea",
        description: "Menangkap CO₂ berkadar tinggi dari produksi gas alam dan menginjeksikannya ke reservoir bawah laut.",
        latitude: 4.980300,
        longitude: 112.978700,
        source: "https://www.petronas.com/",
    },
    {
        country: "Thailand",
        name: "PTTEP Arthit CCS",
        location: "Arthit Field, Gulf of Thailand",
        description: "Proyek penangkapan dan penyimpanan CO₂ dari produksi gas alam di Teluk Thailand.",
        status: "Construction",
        latitude: 8.260000,
        longitude: 102.520000,
        source: "https://www.pttep.com/",
    },

    // ==========================================
    // AUSTRALIA
    // ==========================================
    {
        country: "Australia",
        name: "Gorgon CCS",
        location: "Barrow Island, Western Australia",
        description: "CO₂ dipisahkan dari produksi gas alam dan diinjeksikan ke formasi geologi Dupuy sekitar dua kilometer di bawah Barrow Island.",
        status: "Operational",
        latitude: -20.790000,
        longitude: 115.449650,
        source: "https://australia.chevron.com/what-we-do/gorgon-project/carbon-capture-and-storage",
    },
    {
        country: "Australia",
        name: "Moomba CCS",
        location: "Cooper Basin, South Australia",
        description: "Fasilitas penangkapan dan penyimpanan CO₂ yang mulai melakukan injeksi pada September 2024.",
        status: "Operational",
        latitude: -28.108380,
        longitude: 140.202893,
        source: "https://www.santos.com/",
    },
].map((project) =>
{
    const { x, y } = toMapCoordinates(
        project.latitude,
        project.longitude
    );

    return {
        ...project,
        x,
        y,
    };
});

function ArrowIcon({ size = 20 }: {
    size?: number;
})
{
    return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12H20M13 5L20 12L13 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>);
}

function SectionHeading({ eyebrow, title, description, }: {
    eyebrow: string;
    title: string;
    description: string;
})
{
    return (<div className="home-section-heading reveal">
        <span className="home-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
    </div>);
}

function NewsVisual({ image }: {
    image: string;
})
{
    return (
        <div
            className="news-visual"
            aria-hidden="true"
        >

            <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 760px) 82vw, 360px"
                className="news-visual-image"
                unoptimized
            />

            <span className="news-visual-overlay" />

            <span className="news-visual-chip">
                CCS INSIGHT
            </span>

        </div>
    );
}

function CarbonMolecule()
{
    return (<svg viewBox="0 0 128 64" fill="none" aria-hidden="true">
        {/* Double bonds */}
        <path d="M35 27H93M35 37H93" stroke="#B9C5D1" strokeWidth="7" strokeLinecap="round" />

        {/* Oxygen — left */}
        <circle cx="25" cy="32" r="23" fill="#C8373D" stroke="#EF7474" strokeWidth="2" />

        <ellipse cx="18" cy="24" rx="8" ry="5" fill="#FFB0A7" opacity=".7" />

        {/* Carbon — center */}
        <circle cx="64" cy="32" r="20" fill="#202936" stroke="#687482" strokeWidth="2" />

        <ellipse cx="57" cy="24" rx="8" ry="4" fill="#A4AFBB" opacity=".55" />

        {/* Oxygen — right */}
        <circle cx="103" cy="32" r="23" fill="#C8373D" stroke="#EF7474" strokeWidth="2" />

        <ellipse cx="96" cy="24" rx="8" ry="5" fill="#FFB0A7" opacity=".7" />
    </svg>);
}

type LearningIconName = "foundation" | "technology" | "application" | "impact";
function LearningPathIcon({ type }: {
    type: LearningIconName;
})
{
    return (<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {type === "foundation" && (<>
            <path d="M5 17L24 7L43 17L24 27L5 17Z" />
            <path d="M13 22V32L24 38L35 32V22" />
            <path d="M43 18V29" />
            <circle cx="43" cy="32" r="2" />
        </>)}

        {type === "technology" && (<>
            <circle cx="24" cy="24" r="8" />
            <circle cx="24" cy="24" r="3" />
            <path d="M20 5H28L30 10L35 12L40 9L44 16L41 21L43 26L47 29L43 37L37 37L33 42L32 47H23L21 42L15 39L10 41L6 34L9 29L7 23L3 20L7 12L13 13L18 9L20 5Z" />
        </>)}

        {type === "application" && (<>
            <path d="M5 41V23L18 30V21L31 28V12H42V41H5Z" />
            <path d="M33 12V5H40V12" />
            <path d="M12 35H16M22 35H26M34 34H38" />
        </>)}

        {type === "impact" && (<>
            <path d="M23 43V25" />
            <path d="M23 31C10 31 6 23 7 12C18 11 24 19 23 31Z" />
            <path d="M23 25C24 12 33 5 43 7C44 19 36 26 23 25Z" />
            <path d="M23 31L12 18M23 24L37 12" />
        </>)}
    </svg>);
}

type CarbonSimulationResult = {
    baseline: number;
    captureRate: number;
    capacity: number;
    captured: number;
    stored: number;
    buffered: number;
    remaining: number;
};

export default function Home()
{
    const { news } = useSiteContent();
    const [activeProject, setActiveProject] = useState<number | null>(null);
    const [projectDirectoryOpen, setProjectDirectoryOpen] = useState(false);
    const [newsPaused, setNewsPaused] = useState(false);
    const newsViewportRef = useRef<HTMLDivElement>(null);
    const newsDragRef = useRef<{
        pointerId: number;
        startX: number;
        startScrollLeft: number;
    } | null>(null);

    /* CARBON LAB PARAMETERS */

    const [captureRate, setCaptureRate] = useState<number>(80);

    const [storageCapacity, setStorageCapacity] = useState<string>("100");

    /* SIMULATION RESULTS */

    const [simulationResult, setSimulationResult] =
        useState<CarbonSimulationResult | null>(null);

    const [simulationRun, setSimulationRun] = useState(0);
    useEffect(() =>
    {
        const elements = document.querySelectorAll(".ccus-homepage .reveal");
        const observer = new IntersectionObserver((entries) =>
        {
            entries.forEach((entry) =>
            {
                if (entry.isIntersecting)
                {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px",
        });
        elements.forEach((element) => observer.observe(element));
        return () =>
        {
            observer.disconnect();
        };
    }, []);
    useEffect(() =>
    {
        if (newsPaused)
        {
            return;
        }
        const interval = window.setInterval(() =>
        {
            const viewport = newsViewportRef.current;
            if (!viewport)
            {
                return;
            }
            const card = viewport.querySelector<HTMLElement>(".news-card");
            if (!card)
            {
                return;
            }
            const step = card.offsetWidth + 18;
            const maxScroll = viewport.scrollWidth - viewport.clientWidth;
            if (viewport.scrollLeft + step >= maxScroll - 8)
            {
                viewport.scrollTo({
                    left: 0,
                    behavior: "smooth",
                });
            }
            else
            {
                viewport.scrollBy({
                    left: step,
                    behavior: "smooth",
                });
            }
        }, 4500);
        return () =>
        {
            window.clearInterval(interval);
        };
    }, [newsPaused]);
  
    function runCarbonSimulation()
    {
        const baseline = 100;
        const capacity = Number(storageCapacity);

        const captured = Math.round(
            baseline * captureRate / 100
        );

        const stored = Math.min(
            captured,
            capacity
        );

        const buffered = Math.max(
            captured - stored,
            0
        );

        const remaining = baseline - captured;

        setSimulationResult({
            baseline,
            captureRate,
            capacity,
            captured,
            stored,
            buffered,
            remaining,
        });

        setSimulationRun((currentRun) => currentRun + 1);
    }
    return (<main className="ccus-homepage" id="beranda">

        {/* =====================================================
        01 — HERO
        ===================================================== */}

        <section className="home-hero" aria-labelledby="hero-title">

            <div className="hero-background-decoration" aria-hidden="true">
                <span className="hero-orbit hero-orbit-one" />
                <span className="hero-orbit hero-orbit-two" />
            </div>

            <div className="home-container hero-content">

                {/* HERO COPY */}
                <div className="hero-copy">

                    {/* FLOATING CO2 MOLECULES */}
                    <div className="hero-co2-floaters" aria-hidden="true">

                        <span className="co2-floater molecule-one">
                            <CarbonMolecule />
                        </span>

                        <span className="co2-floater molecule-two">
                            <CarbonMolecule />
                        </span>

                        <span className="co2-floater molecule-three">
                            <CarbonMolecule />
                        </span>

                        <span className="co2-floater molecule-four">
                            <CarbonMolecule />
                        </span>

                    </div>

                    <span className="hero-kicker">
                        <i />
                        KENALI TEKNOLOGI CCS
                    </span>

                    <h1 id="hero-title">
                        Ke mana karbon pergi setelah ditangkap?
                    </h1>

                    <p>
                        Ikuti perjalanan karbon dan pahami bagaimana
                        teknologi Carbon Capture and Storage (CCS)
                        membantu mengelola emisi untuk bumi yang
                        lebih lestari.
                    </p>

                    <div className="hero-actions">

                        <Link href="#carbon-journey" className="button-primary">
                            Jelajahi Carbon Journey
                            <ArrowIcon />
                        </Link>

                        <Link href="/belajar-ccus/pengantar-ccus" className="button-outline">
                            <span className="button-outline-text">
                                Mulai Belajar
                            </span>

                            <span className="button-outline-icon" aria-hidden="true">
                                <ArrowIcon size={16} />
                            </span>
                        </Link>

                    </div>

                </div>

                {/* VIDEO SHOWCASE */}
                <div className="hero-media">

                    <div className="hero-media-label">

                        <span className="media-play">
                            ▶
                        </span>

                        VIDEO PENGANTAR CCS

                    </div>

                    <div className="hero-video-frame">          
                      <video
                          autoPlay
                          muted
                          controls
                          playsInline
                          preload="auto"
                          poster="/assets/thumbnail.jpg"
                          aria-label="Video pengantar teknologi CCS"
                      >
                          <source
                              src="/assets/CCS.mp4"
                              type="video/mp4"
                          />

                          Browser kamu tidak mendukung pemutaran video.
                      </video>

                        <div className="hero-video-footer">
                            <span>CCS INTRODUCTION</span>
                            <span>
                                CAPTURE · TRANSPORT · STORAGE
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* BLUE-TO-CYAN TRANSITION */}
            <div className="hero-bottom-transition" aria-hidden="true" />
        </section>

        {/* =====================================================
          02 — THREE STAGES OF CCS
          ===================================================== */}
        <section className="home-section journey-section" id="carbon-journey">

            <div className="home-container">

                <div className="journey-heading-row">

                    <SectionHeading 
                    eyebrow="THE CARBON JOURNEY"
                     title="Tiga Tahap Teknologi CCS" 
                    description="Ikuti perjalanan karbon mulai dari penangkapan, pengangkutan, hingga penyimpanan secara interaktif." />         
                </div>

                <div className="stage-grid">
                    {stages.map((stage, index) => (
                        <Link
                            key={stage.number}
                            href={stage.href}
                            className="stage-card reveal"
                            aria-label={`Pelajari materi ${stage.title}`}
                            style={{
                                transitionDelay: `${index * 150}ms`,
                            }}
                        >
                            <div className="stage-image">
                                <Image
                                    src={stage.image}
                                    alt={`Ilustrasi ${stage.title}`}
                                    width={800}
                                    height={400}
                                    sizes="(max-width: 700px) 90vw, 33vw"
                                />

                                <span className="stage-category">
                                    {stage.category}
                                </span>
                            </div>

                            <div className="stage-content">
                                <h3>{stage.title}</h3>

                                <h4>{stage.subtitle}</h4>

                                <p>{stage.description}</p>

                                <span className="stage-content-action">
                                    Pelajari tahap ini
                                    <ArrowIcon size={17} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

            </div>
        </section>

        {/* =====================================================
            03 — CARBON LAB INTERACTIVE SIMULATION
            ===================================================== */}

        <section className="home-section carbon-lab-section" id="carbon-lab">

            <div className="home-container">

                <SectionHeading eyebrow="BELAJAR LEBIH JAUH" title="Coba Simulasi Teknologi CCS" description="Atur skenario penangkapan karbon dan lihat bagaimana CO₂ mengalir melalui proses Carbon Capture and Storage." />

                <div className="carbon-lab-panel reveal" style={{
                    "--capture-intensity": captureRate / 100,
                    "--flow-speed": `${Math.max(1.6, 4.8 - captureRate / 35)}s`,
                } as CSSProperties}>

                    {/* PANEL HEADER */}
                    <div className="carbon-lab-header">

                        <div>

                            <span className="lab-header-kicker">
                                <i />
                                INTERACTIVE CARBON LAB
                            </span>

                            <h3>
                                Explore the Carbon Flow
                            </h3>

                            <p>
                                Simulasikan perjalanan karbon dari fasilitas
                                industri hingga penyimpanan geologi bawah tanah.
                            </p>

                        </div>

                        <span className="lab-model-badge">
                            EDUCATIONAL MODEL
                        </span>

                    </div>

                    {/* MAIN CONTENT */}
                    <div className="carbon-lab-grid">

                        {/* =====================================
                          LEFT — CONTROL PANEL
                          ===================================== */}

                        <aside className="lab-controls">

                            <div className="lab-controls-heading">

                                <span className="lab-control-index">
                                    01
                                </span>

                                <div>
                                    <strong>Atur Skenario</strong>
                                    <small>
                                        Sesuaikan parameter simulasi
                                    </small>
                                </div>

                            </div>

                            {/* CAPTURE RATE */}
                            <div className="lab-control-group">

                                <div className="lab-control-meta">

                                    <label htmlFor="capture-rate">
                                        Tingkat Penangkapan CO₂
                                    </label>

                                    <output htmlFor="capture-rate">
                                        {captureRate}%
                                    </output>

                                </div>

                                <input id="capture-rate" type="range" min="40" max="95" step="5" value={captureRate} onChange={(event) =>
                                {
                                    setCaptureRate(Number(event.target.value));
                                    setSimulationResult(null);
                                    setSimulationRun(0);
                                }} />

                                <div className="lab-range-labels">
                                    <span>40%</span>
                                    <span>95%</span>
                                </div>

                                <p>
                                    Menentukan persentase emisi awal yang
                                    berpotensi ditangkap.
                                </p>

                            </div>

                            {/* STORAGE CAPACITY */}
                            <div className="lab-control-group">

                                <span className="lab-control-label">
                                    Kapasitas Penyimpanan
                                </span>

                                <SiteSelect
                                    ariaLabel="Kapasitas Penyimpanan"
                                    value={storageCapacity}
                                    options={[
                                        { value: "50", label: "50 ton CO₂ / hari" },
                                        { value: "75", label: "75 ton CO₂ / hari" },
                                        { value: "100", label: "100 ton CO₂ / hari" },
                                        { value: "125", label: "125 ton CO₂ / hari" },
                                    ]}
                                    onChange={(nextCapacity) =>
                                {
                                    setStorageCapacity(nextCapacity);
                                    setSimulationResult(null);
                                    setSimulationRun(0);
                                }}
                                />

                                <p>
                                    Menentukan batas kapasitas CO₂ yang
                                    dapat disimpan dalam satu hari.
                                </p>

                            </div>

                            {/* RUN SIMULATION */}
                            <button type="button" className="lab-run-button" onClick={runCarbonSimulation}>

                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M8 5L19 12L8 19V5Z" fill="currentColor" />
                                </svg>

                                Run Simulation

                                </button>

                            <div className="lab-control-note">

                                <span className="lab-note-icon">
                                    i
                                </span>

                                <p>
                                    Simulasi menggunakan nilai edukatif
                                    sederhana, bukan data fasilitas CCS nyata.
                                </p>

                            </div>

                            <details className="lab-assumptions">

                                <summary>
                                    Asumsi Model Simulasi
                                </summary>

                                <p>
                                    Emisi awal ditetapkan sebesar 100 ton CO₂ per hari.
                                    Jumlah penangkapan dihitung berdasarkan persentase
                                    penangkapan yang dipilih. Jumlah penyimpanan dibatasi
                                    oleh kapasitas penyimpanan harian. Model ini tidak
                                    memperhitungkan kehilangan proses, kebutuhan energi,
                                    tekanan, maupun faktor geologi. Hasilnya hanya untuk
                                    pembelajaran, bukan prediksi fasilitas CCS nyata.
                                </p>

                            </details>

                        </aside>

                        {/* =====================================
                            RIGHT — VISUALIZATION
                            ===================================== */}
                        <div className="lab-visual-side">
                            <div key={simulationRun} className={`lab-visual-board lab-asset-board` +
                                (simulationRun > 0 ? " is-running" : "")}>

                                {/* BASE CARBON LAB ILLUSTRATION */}

                                <Image src={`${ASSET}/05_environment/Carbon_Lab.png`} alt="Ilustrasi proses CCS mulai dari pabrik, fasilitas penangkapan karbon, pipa transportasi, hingga reservoir penyimpanan bawah tanah" width={1774} height={887} className="lab-carbon-art" sizes="(max-width: 760px) 100vw, 70vw" />

                                {/* =================================================
                                      ANIMATION LAYERS
                                  ================================================= */}
                                <div className="lab-asset-overlay" aria-hidden="true">

                                    {/* 01 — INDUSTRIAL EMISSIONS */}

                                    <div className="lab-emission-clouds">

                                        <span className="lab-emission molecule-emission-one">
                                            <CarbonMolecule />
                                        </span>

                                        <span className="lab-emission molecule-emission-two">
                                            <CarbonMolecule />
                                        </span>

                                        <span className="lab-emission molecule-emission-three">
                                            <CarbonMolecule />
                                        </span>

                                        <span className="lab-emission molecule-emission-four">
                                            <CarbonMolecule />
                                        </span>

                                    </div>

                                    {/* 02 — CARBON CAPTURE */}
                                    <span className="lab-capture-pulse" />
                                    <span className="lab-capture-scan" />

                                    {/* 03 — CONTINUOUS CARBON PIPELINE */}
                                    <svg
                                        className="lab-flow-svg"
                                        viewBox="0 0 1774 887"
                                        preserveAspectRatio="none"
                                        aria-hidden="true"
                                    >

                                        <defs>

                                            <path
                                                id="lab-carbon-flow-route"
                                                d="
                                                    M 555 400
                                                    H 1442
                                                    C 1478 400 1503 423 1503 460
                                                    V 670
                                                "
                                            />

                                        </defs>

                                        {/* SOFT FLOW GLOW */}

                                        <path
                                            className="lab-flow-path lab-flow-path-glow"
                                            d="
                                                M 555 400
                                                H 1442
                                                C 1478 400 1503 423 1503 460
                                                V 670
                                            "
                                        />

                                        {/* MAIN CO2 PARTICLES */}

                                        <path
                                            className="lab-flow-path lab-flow-path-main"
                                            d="
                                                M 555 400
                                                H 1442
                                                C 1478 400 1503 423 1503 460
                                                V 670
                                            "
                                        />

                                        {/* SECONDARY CO2 PARTICLES */}

                                        <path
                                            className="lab-flow-path lab-flow-path-secondary"
                                            d="
                                                M 555 400
                                                H 1442
                                                C 1478 400 1503 423 1503 460
                                                V 670
                                            "
                                        />

                                    </svg>

                                    {/* 05 — GEOLOGICAL RESERVOIR */}

                                    <span className="lab-reservoir-glow" />

                                    <span className="lab-reservoir-pulse" />
                                </div>   

                            </div>
                            {/* =====================================================
                                CARBON LAB — RESULTS BELOW VISUALIZATION
                            ===================================================== */}

                            {simulationResult && (

                                <section
                                    className="lab-results-section"
                                    aria-live="polite"
                                >

                                    <div className="lab-results-heading">
                                        <div>
                                            <span>SIMULATION OUTPUT</span>

                                            <h4>Hasil Simulasi</h4>
                                        </div>

                                        <span className="lab-results-model">
                                            EMISI AWAL {simulationResult.baseline} TON/HARI
                                            {" · "}
                                            CAPTURE {simulationResult.captureRate}%
                                            {" · "}
                                            KAPASITAS SIMPAN {simulationResult.capacity} TON/HARI
                                        </span>
                                    </div>

                                    {simulationResult.buffered > 0 && (
                                        <div className="lab-results-buffered">
                                            <span aria-hidden="true">!</span>

                                            <p>
                                                <strong>
                                                    {simulationResult.buffered} ton CO₂ / hari
                                                </strong>
                                                {" "}sudah ditangkap tetapi belum dapat disimpan.
                                                Kapasitas penyimpanan yang dipilih adalah{" "}
                                                <strong>
                                                    {simulationResult.capacity} ton CO₂ / hari.
                                                </strong>
                                            </p>
                                        </div>
                                    )}


                                    <div className="lab-results-grid">

                                        {/* CAPTURED CO2 */}

                                        <div className="lab-result-card captured-result">

                                            <span>
                                                CO₂ BERHASIL DITANGKAP
                                            </span>

                                            <strong>
                                                {simulationResult.captured}
                                            </strong>

                                            <small>
                                                ton CO₂ / hari
                                            </small>

                                        </div>

                                        {/* STORED CO2 */}

                                        <div className="lab-result-card stored-result">
                                            <span>
                                                CO₂ TERSIMPAN
                                            </span>

                                            <strong>
                                                {simulationResult.stored}
                                            </strong>

                                            <small>
                                                ton CO₂ / hari
                                            </small>

                                        </div>

                                        {/* REMAINING EMISSION */}
                                        <div className="lab-result-card remaining-result">

                                            <span>
                                                EMISI TERSISA
                                            </span>

                                            <strong>
                                                {simulationResult.remaining}
                                            </strong>

                                            <small>
                                                ton CO₂ / hari
                                            </small>

                                        </div>

                                    </div>

                                    <p className="lab-results-unit">
                                        Emisi awal ditetapkan sebesar 100 ton CO₂ per hari.
                                        CO₂ tertangkap dihitung berdasarkan tingkat penangkapan,
                                        sedangkan CO₂ tersimpan dibatasi oleh kapasitas yang dipilih.
                                        Hasil merupakan model edukatif, bukan prediksi fasilitas nyata.
                                    </p>

                                </section>

                            )}
                        </div>
                    </div>

                </div>
            </div>

        </section>

        {/* =====================================================
          04 — GAME & KNOWLEDGE
          ===================================================== */}

        <section className="home-section activity-section" id="game">

            <div className="home-container">

                <SectionHeading eyebrow="EXPLORE & PLAY" title="Belajar dengan Cara yang Lebih Menarik" description="Kembangkan pemahaman tentang CCS melalui pengalaman bermain dan evaluasi pengetahuan." />

                <div className="activity-grid">

                    
                    {/* PERMAINAN */}
                    <article className="activity-card quiz-card reveal">

                        <div className="activity-copy">

                            <span className="activity-kicker quiz-kicker">

                                <span
                                    className="quiz-kicker-mark"
                                    aria-hidden="true"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        width="16"
                                        height="16"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        {/* Game controller body */}
                                        <path
                                            d="M7.1 6.5h9.8a4.3 4.3 0 0 1 4.2 5.1l-1 4.8a2.5 2.5 0 0 1-4.2 1.4l-2.4-2h-3l-2.4 2a2.5 2.5 0 0 1-4.2-1.4l-1-4.8a4.3 4.3 0 0 1 4.2-5.1Z"
                                        />

                                        {/* Directional pad */}
                                        <path d="M8 10.5v4M6 12.5h4" />

                                        {/* Action buttons */}
                                        <path d="M15.5 11.5h.01M18 14h.01" />
                                    </svg>
                                </span>

                                PERMAINAN

                            </span>


                            <h3>
                                Belajar Sambil Bermain!
                            </h3>


                            <p>
                                Jelajahi berbagai pengalaman interaktif,
                                tantangan, dan petualangan edukatif
                                untuk mengenal teknologi CCS.
                            </p>


                            <Link
                                href="/permainan"
                                className="activity-button"
                            >

                                Jelajahi Permainan

                                <span
                                    className="activity-button-arrow"
                                    aria-hidden="true"
                                >
                                    <ArrowIcon size={16} />
                                </span>

                            </Link>

                        </div>


                        <div className="activity-illustration quiz-illustration">

                            <Image
                                src={`${ASSET}/05_environment/Game_Icon.png`}
                                alt="Ilustrasi permainan edukasi CCUS"
                                width={1312}
                                height={1199}
                                sizes="(max-width: 760px) 42vw, 240px"
                                className="activity-asset-image"
                            />

                        </div>

                    </article>


                    {/* COMPREHENSION TEST */}
                    <article className="activity-card quiz-card reveal">

                        {/* TEXT CONTENT */}
                        <div className="activity-copy">

                            <span className="activity-kicker quiz-kicker">

                                <span
                                    className="quiz-kicker-mark"
                                    aria-hidden="true"
                                >
                                    ✓
                                </span>

                                UJI PEMAHAMAN

                            </span>

                            <h3>
                                Seberapa Jauh Kamu Memahami CCS?
                            </h3>

                            <p>
                                Uji pengetahuanmu melalui pertanyaan seputar
                                konsep dasar, teknologi, proses penangkapan,
                                transportasi, dan penyimpanan karbon.
                            </p>

                            <Link
                                href="/uji-pemahaman"
                                className="activity-button"
                            >

                                Mulai Uji Pemahaman

                                <span
                                    className="activity-button-arrow"
                                    aria-hidden="true"
                                >
                                    <ArrowIcon size={16} />
                                </span>

                            </Link>

                        </div>

                        {/* ORIGINAL USER-PROVIDED ASSET */}

                        <div className="activity-illustration quiz-illustration">

                            <Image
                                src={`${ASSET}/05_environment/Daftar_Icon.png`}
                                alt="Ilustrasi checklist untuk uji pemahaman CCS"
                                width={1293}
                                height={1216}
                                sizes="(max-width: 760px) 42vw, 240px"
                                className="activity-asset-image"
                            />

                        </div>

                    </article>

                </div>

            </div>

        </section>

        {/* =====================================================
        05 — LEARNING PATH
        ===================================================== */}

        <section className="home-section learning-section" id="learning-path">

            <div className="home-container learning-layout">

                {/* INTRODUCTION */}
                <div className="learning-intro reveal">

                    <span className="learning-kicker">
                        LEARNING PATH
                    </span>

                    <h2>
                        Mulai Perjalanan Belajarmu
                    </h2>

                    <p>
                        Pelajari CCS secara bertahap dan terarah,
                        mulai dari konsep dasar hingga penerapannya
                        dalam kehidupan nyata.
                    </p>

                    <Link href="/belajar-ccus/pengantar-ccus" className="learning-button">
                        Mulai Learning Path
                        <ArrowIcon />
                    </Link>

                    <div className="learning-decoration" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </div>
                </div>

                {/* LEARNING TOPICS */}
                <div className="learning-list">

                    {([
                        {
                            icon: "foundation",
                            title: "Dasar CCS",
                            description: "Konsep, prinsip, dan manfaat teknologi CCS.",
                            href: "/belajar-ccus/pengantar-ccus",
                        },
                        {
                            icon: "technology",
                            title: "Teknologi CCS",
                            description: "Metode penangkapan, transportasi, dan penyimpanan.",
                            href: "/belajar-ccus/carbon-capture",
                        },
                        {
                            icon: "application",
                            title: "Penerapan",
                            description: "Studi kasus dan proyek nyata CCS.",
                            href: "/belajar-ccus/integrasi-ccus",
                        },
                        {
                            icon: "impact",
                            title: "Dampak & Masa Depan",
                            description: "Potensi, tantangan, dan perkembangan CCS.",
                            href: "/belajar-ccus/ccus-indonesia",
                        },
                    ] as const).map((item, index) => (<Link key={item.title} href={item.href} className="learning-item reveal" style={{
                        transitionDelay: `${index * 100}ms`,
                    }}>

                        <span className="learning-icon">
                            <LearningPathIcon type={item.icon} />
                        </span>

                        <span className="learning-item-copy">

                            <strong>
                                {item.title}
                            </strong>

                            <small>
                                {item.description}
                            </small>

                        </span>

                        <span className="learning-item-action">
                            <ArrowIcon size={19} />
                        </span>

                    </Link>))}

                </div>

            </div>

        </section>

        {/* =====================================================
        06 — GLOBAL CCS MAP
        ===================================================== */}

        <section className="home-section global-section" id="ccs-global">

            <div className="home-container">

                <SectionHeading eyebrow="CCS AROUND THE WORLD" title="Jelajahi Penerapan CCS di Berbagai Negara" description="Temukan lokasi proyek Carbon Capture and Storage dan pelajari penerapannya di berbagai belahan dunia." />

                {/* =====================================================
                  GLOBAL CCS MAP — FULL WIDTH EXPLORER
                ===================================================== */}

                <div className="global-map-layout reveal">

                    <div className="global-map-panel">

                        {/* MAP TOOLBAR */}

                        <div className="map-topbar">

                            <div className="map-topbar-title">

                                <span className="map-live-dot" />

                                GLOBAL CCS LOCATIONS

                            </div>

                            <button type="button" className="map-directory-toggle" aria-expanded={projectDirectoryOpen} aria-controls="project-directory" onClick={() =>
                            {
                                setProjectDirectoryOpen((open) => !open);
                            }}>

                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>

                                <span>
                                    {projectDirectoryOpen
                                        ? "Tutup Daftar"
                                        : "Daftar Proyek"}
                                </span>

                                <span className="map-directory-count">
                                    {projects.length}
                                </span>

                            </button>

                        </div>

                        {/* =================================================
                            FULL WORLD MAP IMAGE
                        ================================================= */}

                        <div className="world-map">

                            <Image src={`${ASSET}/05_environment/Map.png`} alt="Peta dunia yang menunjukkan lokasi proyek Carbon Capture and Storage" fill priority sizes="(max-width: 760px) 100vw, 95vw" className="world-map-image" />

                            {/* PROJECT PINPOINTS */}

                            {projects.map((project, index) => (<button key={project.name} type="button" className={`map-pin${activeProject === index ? " active" : ""}`} style={{
                                left: `${project.x}%`,
                                top: `${project.y}%`,
                            }} onMouseEnter={() =>
                            {
                                setActiveProject(index);
                            }} onFocus={() =>
                            {
                                setActiveProject(index);
                            }} onClick={() =>
                            {
                                setActiveProject(index);
                            }} aria-label={`Tampilkan ${project.name}, ${project.country}`} aria-pressed={activeProject === index} title={`${project.name} — ${project.country}`}>

                                <span />

                            </button>))}

                            {/* =================================================
                                PROJECT INFORMATION NEAR THE PIN
                            ================================================= */}

                            {activeProject !== null && (() =>
                            {
                                const project = projects[activeProject];
                                const side = project.x > 55
                                    ? "left"
                                    : "right";
                                const tooltipLeft = side === "left"
                                    ? project.x - 2
                                    : Math.min(project.x + 2, 72);
                                const tooltipTop = Math.min(78, Math.max(24, project.y));
                                return (<article key={project.name} className={`map-tooltip map-tooltip-${side}`} style={{
                                    left: `${tooltipLeft}%`,
                                    top: `${tooltipTop}%`,
                                }}>

                                    <div className="map-tooltip-header">

                                        <span>
                                            {project.country}
                                        </span>

                                        <span className="project-status">
                                            {project.status}
                                        </span>

                                        <button type="button" aria-label="Tutup informasi proyek" onClick={() =>
                                        {
                                            setActiveProject(null);
                                        }}>
                                            ×
                                        </button>

                                    </div>

                                    <h3>
                                        {project.name}
                                    </h3>

                                    <span className="map-tooltip-location">
                                        {project.location}
                                    </span>

                                    <p>
                                        {project.description}
                                    </p>

                                    <a href={project.source} target="_blank" rel="noopener noreferrer">
                                        Sumber informasi
                                        <ArrowIcon size={15} />
                                    </a>

                                </article>);
                            })()}

                        </div>

                        {/* =================================================
                            LIQUID GLASS PROJECT DIRECTORY
                        ================================================= */}

                        {projectDirectoryOpen && (<aside className="project-directory-popover" id="project-directory">

                            <div className="project-directory-header">

                                <div>

                                    <span>
                                        GLOBAL PROJECT DIRECTORY
                                    </span>

                                    <strong>
                                        Lokasi Proyek CCS
                                    </strong>

                                    <small>
                                        Pilih proyek untuk melihat lokasinya di peta.
                                    </small>

                                </div>

                                <button type="button" aria-label="Tutup daftar proyek" onClick={() =>
                                {
                                    setProjectDirectoryOpen(false);
                                }}>
                                    ×
                                </button>

                            </div>

                            <div className="project-list">

                                {projects.map((project, index) => (<button type="button" key={project.name} className={`project-list-item${activeProject === index ? " active" : ""}`} onMouseEnter={() =>
                                {
                                    setActiveProject(index);
                                }} onFocus={() =>
                                {
                                    setActiveProject(index);
                                }} onClick={() =>
                                {
                                    setActiveProject(index);
                                    setProjectDirectoryOpen(false);
                                }} aria-pressed={activeProject === index}>

                                    <span className="project-list-order">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <span className="project-list-copy">

                                        <strong>
                                            {project.name}
                                        </strong>

                                        <small>
                                            {project.country}
                                            {" · "}
                                            {project.location}
                                        </small>

                                    </span>

                                    <span className="project-list-status">
                                        {project.status}
                                    </span>

                                </button>))}

                            </div>
                            
                        </aside>)}

                    </div>

                </div>
            </div>

        </section>

        {/* =====================================================
06 — NEWS CAROUSEL
===================================================== */}
        <section className="home-section news-section" id="artikel">
            <div className="home-container">
                <div className="news-heading-row">
                    <SectionHeading eyebrow="INSIGHT CCS" title="Berita & Perkembangan Terbaru" description="Ikuti informasi, penelitian, dan inovasi seputar teknologi Carbon Capture and Storage." />



                </div>

                <div className="news-viewport" ref={newsViewportRef} onMouseEnter={() =>
                {
                    setNewsPaused(true);
                }} onMouseLeave={() =>
                {
                    setNewsPaused(false);
                }} onPointerDown={(event) =>
                {
                    if (event.pointerType !== "mouse" ||
                        event.button !== 0)
                    {
                        return;
                    }
                    const target = event.target as HTMLElement;
                    if (target.closest("a, button"))
                    {
                        return;
                    }
                    newsDragRef.current = {
                        pointerId: event.pointerId,
                        startX: event.clientX,
                        startScrollLeft: event.currentTarget.scrollLeft,
                    };
                    event.currentTarget.setPointerCapture(event.pointerId);
                }} onPointerMove={(event) =>
                {
                    const drag = newsDragRef.current;
                    if (!drag ||
                        drag.pointerId !== event.pointerId)
                    {
                        return;
                    }
                    const distance = event.clientX - drag.startX;
                    event.currentTarget.scrollLeft =
                        drag.startScrollLeft - distance;
                }} onPointerUp={(event) =>
                {
                    if (newsDragRef.current?.pointerId === event.pointerId)
                    {
                        newsDragRef.current = null;
                    }
                }} onPointerCancel={() =>
                {
                    newsDragRef.current = null;
                }} onLostPointerCapture={() =>
                {
                    newsDragRef.current = null;
                }} onFocus={() =>
                {
                    setNewsPaused(true);
                }} onBlur={(event) =>
                {
                    if (!event.currentTarget.contains(event.relatedTarget))
                    {
                        setNewsPaused(false);
                    }
                }} aria-label="Carousel berita CCS">

                    <div className="news-track">

                        {news.map((item, index) => (<article key={item.id} className="news-card reveal" style={{
                            transitionDelay: `${index * 60}ms`,
                        }}>

                            <NewsVisual image={item.image} />

                            <div className="news-card-content">

                                <div className="news-meta">
                                    <span className="news-type">
                                        BERITA
                                    </span>

                                    <span className="news-category">
                                        {item.category}
                                    </span>
                                </div>

                                <h3>{item.title}</h3>

                                <p>{item.excerpt}</p>

                                <Link href={`/artikel/${item.id}`}>
                                    Baca selengkapnya
                                    <ArrowIcon size={16} />
                                </Link>

                            </div>

                        </article>))}

                    </div>

                </div>

                <div className="news-footer">
                    <span>
                        {newsPaused
                            ? "Carousel dijeda saat kamu menjelajah."
                            : "Geser untuk membaca berita lainnya."}
                    </span>

                  <div className="news-footer-actions">
                      <Link
                          className="news-explore-button"
                          href="/artikel"
                          aria-label="Lihat semua berita"
                      >
                          <span>Semua berita</span>

                          <span className="news-explore-arrow">
                              <ArrowIcon size={16} />
                          </span>
                      </Link>
                  </div>
                </div>
            </div>
        </section>

        {/* FOOTER DITANGANI OLEH app/layout.tsx */}

    </main>);
}

