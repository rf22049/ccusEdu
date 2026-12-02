
"use client";

import Image from "next/image";
import Link from "next/link";


import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type TransitionEvent as ReactTransitionEvent,
    type MouseEvent as ReactMouseEvent,
    type KeyboardEvent as ReactKeyboardEvent
} from "react";


import {
    articles,
    articleCategories,
    formatArticleDate
} from "./articles";

import "../styles/article.css";
import type { Article } from "./articles";

type DropdownOption =
{
    value: string;
    label: string;
};

type ArticleFilterDropdownProps =
{
    label: string;
    value: string;
    options: DropdownOption[];
    onChange: (value: string) => void;
};

function ArticleFilterDropdown({
    label,
    value,
    options,
    onChange
}: ArticleFilterDropdownProps)
{
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(
        (option) => option.value === value
    );

    useEffect(() =>
    {
        function handleOutsideClick(event: PointerEvent)
        {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            )
            {
                setIsOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent)
        {
            if (event.key === "Escape")
            {
                setIsOpen(false);
            }
        }

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () =>
        {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    return (
        <div
            className={`articleDropdown${isOpen ? " is-open" : ""}`}
            ref={dropdownRef}
        >
            <button
                type="button"
                className="dropdownTrigger"
                onClick={() => setIsOpen((current) => !current)}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
            >
                <span className="dropdownTriggerContent">
                    <span className="dropdownLabel">
                        {label}
                    </span>

                    <strong>
                        {selectedOption?.label ?? "Pilih"}
                    </strong>
                </span>

                <span className="dropdownChevron" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                        <path
                            d="M6 9L12 15L18 9"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
            </button>

            {isOpen && (
                <div
                    className="dropdownMenu"
                    role="listbox"
                    aria-label={label}
                >
                    {options.map((option) =>
                    {
                        const isSelected = option.value === value;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                className={`dropdownOption${isSelected ? " is-selected" : ""}`}
                                onClick={() =>
                                {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                            >
                                <span>
                                    {option.label}
                                </span>

                                <span className="dropdownCheck">
                                    {isSelected ? "✓" : ""}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const sortOptions: DropdownOption[] = [
    {
        value: "newest",
        label: "Terbaru"
    },
    {
        value: "oldest",
        label: "Terlama"
    },
    {
        value: "alphabetical",
        label: "A–Z"
    }
];

const categoryOptions: DropdownOption[] = articleCategories.map(
    (category) => ({
        value: category,
        label: category
    })
);

function ArrowIcon()
{
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4.5 12H19.5M13 5.5L19.5 12L13 18.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}


function SpotlightIntroSlide({
    isClone = false
}: {
    isClone?: boolean;
})
{
    return (
        <div
            className={`spotlightSlide spotlightIntroSlide${isClone ? " is-clone" : ""}`}
            aria-hidden={isClone}
        >

            <div className="spotlightIntroContent">

                <span className="spotlightKicker">
                    PILIHAN UNTUKMU
                </span>

                <h1 className="spotlightIntroTitle">
                    <span>Sorotan</span>
                    <span>Minggu Ini.</span>
                </h1>

                <p>
                    Satu cerita pilihan untuk memulai
                    perjalanan mengenal teknologi
                    Carbon Capture and Storage.
                </p>

                <div className="spotlightIntroFooter">

                    <span className="spotlightIntroFooterLine" />

                    <span>
                        JELAJAHI · PELAJARI · TEMUKAN
                    </span>

                    <span className="spotlightSwipeHint">
                        ARAHKAN KURSOR KE TEPI UNTUK BERPINDAH
                    </span>
                </div>

            </div>

            {/* FLOATING COCO PRESS */}
            <div className="spotlightCoco" aria-hidden="true">

                <Image
                    src="/assets/coco_game_education/Coco_Press.png"
                    alt=""
                    fill
                    draggable={false}
                    sizes="(max-width: 700px) 45vw, 430px"
                />

            </div>

        </div>
    );
}


function SpotlightFeatureSlide({
    article,
    isClone = false
}: {
    article: Article;
    isClone?: boolean;
})
{
    return (
        <div
            className={`spotlightSlide spotlightFeatureSlide${isClone ? " is-clone" : ""}`}
            aria-hidden={isClone}
        >

            <div className="spotlightFeatureHeader">

                <span className="spotlightFeatureEyebrow">
                    BERITA PILIHAN MINGGU INI
                </span>

            </div>

            {/* ONLY ONE FEATURED NEWS */}
            <article className="spotlightCard">

                <Link
                    href={`/artikel/${article.id}`}
                    className="spotlightImage"
                    aria-label={`Baca ${article.title}`}
                    tabIndex={isClone ? -1 : undefined}
                >
                    <Image
                        src={article.image}
                        alt={isClone ? "" : article.title}
                        fill
                        draggable={false}
                        priority={!isClone}
                        sizes="(max-width: 800px) 100vw, 55vw"
                    />

                    <span className="spotlightImageOverlay" />

                    <span className="spotlightImageBadge">
                        {article.category}
                    </span>
                </Link>

                <div className="spotlightContent">

                    <div className="spotlightMeta">

                        <span className="spotlightCategory">
                            {article.category}
                        </span>

                        <span className="metaDot" />

                        <span>
                            {formatArticleDate(article.date)}
                        </span>

                    </div>

                    <h2>
                        {article.title}
                    </h2>

                    <p>
                        {article.excerpt}
                    </p>

                    <Link
                        href={`/artikel/${article.id}`}
                        className="spotlightButton"
                        tabIndex={isClone ? -1 : undefined}
                    >
                        <span>Baca berita</span>

                        <span className="actionArrow">
                            <ArrowIcon />
                        </span>
                    </Link>

                </div>

            </article>

        </div>
    );
}

export default function ArtikelPage()
{
    
const [search, setSearch] = useState("");
const [sort, setSort] = useState("newest");
const [category, setCategory] = useState("Semua Kategori");

/*
 * TRACK ORDER:
 * 0 = Clone Featured
 * 1 = Intro
 * 2 = Featured
 * 3 = Clone Intro
 *
 * Start at index 1 because the intro is the first visible slide.
 */

const [activeSpotlightSlide, setActiveSpotlightSlide] = useState(1);
const [spotlightTransitionEnabled, setSpotlightTransitionEnabled] = useState(true);
const [isSpotlightPaused, setIsSpotlightPaused] = useState(false);
const [visibleSpotlightEdge, setVisibleSpotlightEdge] = useState<
    "left" | "right" | null
>(null);

const featuredArticle = articles.find(
    (article) => article.featured
) ?? articles[0];

const spotlightCarouselRef = useRef<HTMLDivElement>(null);
const spotlightTransitionLockRef = useRef(false);
const spotlightPointerInsideRef = useRef(false);

/* ---------------------------------------------------------
   NAVIGATE SPOTLIGHT
   Every navigation moves the complete slide horizontally.
--------------------------------------------------------- */

const navigateSpotlight = useCallback((
    direction: "next" | "previous"
) =>
{
    if (spotlightTransitionLockRef.current)
    {
        return;
    }

    spotlightTransitionLockRef.current = true;

    setActiveSpotlightSlide((current) =>
    {
        if (direction === "next")
        {
            if (current === 1) return 2;
            if (current === 2) return 3;

            return current;
        }

        if (current === 1) return 0;
        if (current === 2) return 1;

        return current;
    });
}, []);

/* ---------------------------------------------------------
   CURSOR EDGE DETECTION
   The arrow appears only when the cursor approaches an edge.
--------------------------------------------------------- */

function handleSpotlightMouseMove(
    event: ReactMouseEvent<HTMLDivElement>
)
{
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = event.clientX - bounds.left;

    const edgeWidth = Math.min(
        120,
        Math.max(82, bounds.width * 0.065)
    );

    let edge: "left" | "right" | null = null;

    if (pointerX <= edgeWidth)
    {
        edge = "left";
    }
    else if (pointerX >= bounds.width - edgeWidth)
    {
        edge = "right";
    }

    setVisibleSpotlightEdge((current) =>
    {
        return current === edge ? current : edge;
    });

    if (activeSpotlightSlide === 2)
    {
        setIsSpotlightPaused(true);
    }
}

/* ---------------------------------------------------------
   CURSOR ENTER / LEAVE
--------------------------------------------------------- */

function handleSpotlightMouseEnter()
{
    spotlightPointerInsideRef.current = true;

    if (activeSpotlightSlide === 2)
    {
        setIsSpotlightPaused(true);
    }
}

function handleSpotlightMouseLeave()
{
    spotlightPointerInsideRef.current = false;

    setVisibleSpotlightEdge(null);
    setIsSpotlightPaused(false);
}

/* ---------------------------------------------------------
   TEMPORARY EDGE CONTROL CLICK
--------------------------------------------------------- */
function handleSpotlightEdgeClick(
    edge: "left" | "right"
)
{
    setIsSpotlightPaused(true);

    navigateSpotlight(
        edge === "right" ? "next" : "previous"
    );
}
/* ---------------------------------------------------------
   TOUCHPAD HORIZONTAL WHEEL
   Vertical scrolling must remain normal page scrolling.
--------------------------------------------------------- */

useEffect(() =>
{
    const carousel = spotlightCarouselRef.current;

    if (!carousel)
    {
        return;
    }

    let accumulatedDelta = 0;
    let gestureLocked = false;

    let gestureResetTimer: number | undefined;
    let accumulationResetTimer: number | undefined;

    function handleWheel(event: WheelEvent)
    {
        const shiftHorizontal =
            event.shiftKey &&
            Math.abs(event.deltaY) > Math.abs(event.deltaX);

        const horizontalDelta = shiftHorizontal
            ? event.deltaY
            : event.deltaX;

        const isHorizontalGesture =
            shiftHorizontal ||
            Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.15;

        if (!isHorizontalGesture || Math.abs(horizontalDelta) < 0.1)
        {
            return;
        }

        if (event.cancelable)
        {
            event.preventDefault();
        }

        /*
         * One touchpad gesture should produce one slide transition.
         * Ignore the momentum events until the gesture has settled.
         */

        if (gestureLocked)
        {
            window.clearTimeout(gestureResetTimer);

            gestureResetTimer = window.setTimeout(() =>
            {
                gestureLocked = false;
                accumulatedDelta = 0;
            }, 280);

            return;
        }

        accumulatedDelta += horizontalDelta;

        window.clearTimeout(accumulationResetTimer);

        accumulationResetTimer = window.setTimeout(() =>
        {
            accumulatedDelta = 0;
        }, 180);

        if (Math.abs(accumulatedDelta) < 42)
        {
            return;
        }

        if (spotlightTransitionLockRef.current)
        {
            accumulatedDelta = 0;
            return;
        }

        const direction =
            accumulatedDelta > 0 ? "next" : "previous";

        accumulatedDelta = 0;
        gestureLocked = true;

        setIsSpotlightPaused(true);
        navigateSpotlight(direction);

        gestureResetTimer = window.setTimeout(() =>
        {
            gestureLocked = false;
        }, 450);
    }

    carousel.addEventListener(
        "wheel",
        handleWheel,
        { passive: false }
    );

    return () =>
    {
        carousel.removeEventListener("wheel", handleWheel);

        window.clearTimeout(gestureResetTimer);
        window.clearTimeout(accumulationResetTimer);
    };
}, [navigateSpotlight]);

/* ---------------------------------------------------------
   AUTO SLIDE — 10 SECONDS PER SESSION
--------------------------------------------------------- */

useEffect(() =>
{
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || isSpotlightPaused)
    {
        return;
    }

    const timer = window.setTimeout(() =>
    {
        navigateSpotlight("next");
    }, 10000);

    return () =>
    {
        window.clearTimeout(timer);
    };
}, [
    activeSpotlightSlide,
    isSpotlightPaused,
    navigateSpotlight
]);

/* ---------------------------------------------------------
   HANDLE SLIDE TRANSITION END
   Reset clone positions without a visible reverse animation.
--------------------------------------------------------- */

function handleSpotlightTransitionEnd(
    event: ReactTransitionEvent<HTMLDivElement>
)
{
    if (
        event.target !== event.currentTarget ||
        event.propertyName !== "transform"
    )
    {
        return;
    }

    if (
        activeSpotlightSlide === 0 ||
        activeSpotlightSlide === 3
    )
    {
        const resetIndex =
            activeSpotlightSlide === 0 ? 2 : 1;

        setSpotlightTransitionEnabled(false);
        setActiveSpotlightSlide(resetIndex);

        window.requestAnimationFrame(() =>
        {
            window.requestAnimationFrame(() =>
            {
                setSpotlightTransitionEnabled(true);

                spotlightTransitionLockRef.current = false;

                setIsSpotlightPaused(
                    resetIndex === 2 &&
                    spotlightPointerInsideRef.current
                );
            });
        });

        return;
    }

    spotlightTransitionLockRef.current = false;

    setIsSpotlightPaused(
        activeSpotlightSlide === 2 &&
        spotlightPointerInsideRef.current
    );
}

/* ---------------------------------------------------------
   KEYBOARD NAVIGATION
--------------------------------------------------------- */

function handleSpotlightKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>
)
{
    if (
        event.target instanceof Element &&
        event.target.closest("a, button, input, select, textarea")
    )
    {
        return;
    }

    if (event.key === "ArrowRight")
    {
        event.preventDefault();
        navigateSpotlight("next");
    }

    if (event.key === "ArrowLeft")
    {
        event.preventDefault();
        navigateSpotlight("previous");
    }
}

    const filteredArticles = useMemo(() =>
    {
        const keyword = search.trim().toLowerCase();

        let result = articles.filter((article) =>
        {
            if (article.featured)
            {
                return false;
            }

            const matchesSearch =
                article.title.toLowerCase().includes(keyword) ||
                article.excerpt.toLowerCase().includes(keyword) ||
                article.category.toLowerCase().includes(keyword);

            const matchesCategory =
                category === "Semua Kategori" ||
                article.category === category;

            return matchesSearch && matchesCategory;
        });

        result = [...result];

        switch (sort)
        {
            case "alphabetical":
                result.sort((a, b) =>
                    a.title.localeCompare(b.title, "id")
                );
                break;

            case "oldest":
                result.sort((a, b) =>
                    a.date.localeCompare(b.date)
                );
                break;

            case "newest":
            default:
                result.sort((a, b) =>
                    b.date.localeCompare(a.date)
                );
                break;
        }

        return result;
    }, [search, sort, category]);

    return (
        <main className="articlePage">

            



{/* TWO-SESSION INFINITE SPOTLIGHT */}
{featuredArticle && (
    <section className="spotlightSection">

        <div className="articleContainer">

            <div
                className="spotlightCarousel"
                ref={spotlightCarouselRef}
                role="region"
                tabIndex={0}
                aria-roledescription="carousel"
                aria-label="Sorotan Mingguan"

                onMouseEnter={handleSpotlightMouseEnter}
                onMouseMove={handleSpotlightMouseMove}
                onMouseLeave={handleSpotlightMouseLeave}

                onKeyDown={handleSpotlightKeyDown}
                onDragStart={(event) => event.preventDefault()}
            >

                <div
                    className="spotlightTrack"
                    onTransitionEnd={handleSpotlightTransitionEnd}
                    style={{
                        transform: `translate3d(-${activeSpotlightSlide * 25}%, 0, 0)`,
                        transition: spotlightTransitionEnabled
                            ? undefined
                            : "none"
                    }}
                >

                    {/* CLONE FEATURE — START */}
                    <SpotlightFeatureSlide
                        article={featuredArticle}
                        isClone
                    />

                    {/* SESSION 01 — INTRO */}
                    <SpotlightIntroSlide />

                    {/* SESSION 02 — ONE FEATURED NEWS */}
                    <SpotlightFeatureSlide
                        article={featuredArticle}
                    />

                    {/* CLONE INTRO — END */}
                    <SpotlightIntroSlide
                        isClone
                    />

                </div>

                {/* LEFT EDGE CONTROL */}
                <button
                    type="button"
                    className={`spotlightEdgeButton is-left${visibleSpotlightEdge === "left" ? " is-visible" : ""}`}
                    onClick={() => handleSpotlightEdgeClick("left")}
                    aria-label="Sorotan sebelumnya"
                    aria-hidden={visibleSpotlightEdge !== "left"}
                    tabIndex={visibleSpotlightEdge === "left" ? 0 : -1}
                >
                    <ArrowIcon />
                </button>

                {/* RIGHT EDGE CONTROL */}
                <button
                    type="button"
                    className={`spotlightEdgeButton is-right${visibleSpotlightEdge === "right" ? " is-visible" : ""}`}
                    onClick={() => handleSpotlightEdgeClick("right")}
                    aria-label="Sorotan berikutnya"
                    aria-hidden={visibleSpotlightEdge !== "right"}
                    tabIndex={visibleSpotlightEdge === "right" ? 0 : -1}
                >
                    <ArrowIcon />
                </button>

            </div>

        </div>

    </section>
)}





            {/* ARTICLE SEARCH & FILTER */}
            <section className="gallerySection" id="article-gallery">

                <div className="articleContainer">

                    <div className="toolbar">

                        <label className="searchBox">

                            <span className="searchIcon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <circle
                                        cx="10.8"
                                        cy="10.8"
                                        r="6.8"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    />

                                    <path
                                        d="M16 16L21 21"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>

                            <input
                                type="search"
                                placeholder="Cari berita, topik, atau kategori..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                aria-label="Cari berita"
                            />

                            {search && (
                                <button
                                    type="button"
                                    className="clearSearch"
                                    onClick={() => setSearch("")}
                                    aria-label="Hapus pencarian"
                                >
                                    ×
                                </button>
                            )}

                        </label>

                        <div className="filterGroup">

                            <ArticleFilterDropdown
                                label="Urutkan berdasarkan"
                                value={sort}
                                options={sortOptions}
                                onChange={setSort}
                            />

                            <ArticleFilterDropdown
                                label="Kategori berita"
                                value={category}
                                options={categoryOptions}
                                onChange={setCategory}
                            />

                        </div>

                    </div>

                    <div className="galleryInfo" aria-live="polite">

                        <span>
                            Menampilkan
                            <strong>{filteredArticles.length}</strong>
                            berita
                        </span>

                        {(search || category !== "Semua Kategori" || sort !== "newest") && (
                            <button
                                type="button"
                                className="resetFilters"
                                onClick={() =>
                                {
                                    setSearch("");
                                    setCategory("Semua Kategori");
                                    setSort("newest");
                                }}
                            >
                                Atur ulang filter
                            </button>
                        )}

                    </div>

                    {/* ARTICLE CARDS */}
                    {filteredArticles.length > 0 ? (
                        <div className="articleGrid">

                            {filteredArticles.map((article, index) => (
                                <article
                                    key={article.id}
                                    className="articleCard"
                                >

                                    <Link
                                        href={`/artikel/${article.id}`}
                                        className="cardImage"
                                        aria-label={`Baca ${article.title}`}
                                    >
                                        <Image
                                            src={article.image}
                                            alt={article.title}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        />

                                        <span className="cardNumber">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="cardCategory">
                                            {article.category}
                                        </span>
                                    </Link>

                                    <div className="cardContent">

                                        <div className="articleMeta">
                                            <span>
                                                {formatArticleDate(article.date)}
                                            </span>
                                        </div>

                                        <h2>
                                            <Link href={`/artikel/${article.id}`}>
                                                {article.title}
                                            </Link>
                                        </h2>

                                        <p>
                                            {article.excerpt}
                                        </p>

                                        <div className="cardFooter">

                                            <Link
                                                href={`/artikel/${article.id}`}
                                                className="cardReadLink"
                                            >
                                                <span>Baca berita</span>

                                                <span className="actionArrow">
                                                    <ArrowIcon />
                                                </span>
                                            </Link>

                                        </div>

                                    </div>

                                </article>
                            ))}

                        </div>
                    ) : (
                        <div className="emptyState">

                            <span className="emptyIcon">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <circle
                                        cx="10.8"
                                        cy="10.8"
                                        r="6.8"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />

                                    <path
                                        d="M16 16L21 21"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>

                            <h2>
                                Berita tidak ditemukan.
                            </h2>

                            <p>
                                Kami belum menemukan berita yang cocok.
                                Coba kata kunci atau kategori lainnya.
                            </p>

                            <button
                                type="button"
                                className="emptyResetButton"
                                onClick={() =>
                                {
                                    setSearch("");
                                    setCategory("Semua Kategori");
                                    setSort("newest");
                                }}
                            >
                                Tampilkan semua berita

                                <span className="actionArrow">
                                    <ArrowIcon />
                                </span>
                            </button>

                        </div>
                    )}

                </div>

            </section>

        </main>
    );
}
