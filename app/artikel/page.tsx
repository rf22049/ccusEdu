
"use client";

import Image from "next/image";
import Link from "next/link";

import {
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
                    <span className="spotlightKickerDot" />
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
                        KLIK UNTUK MELANJUTKAN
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

                    <span className="spotlightImageNumber">
                        01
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

    const [activeSpotlightSlide, setActiveSpotlightSlide] = useState(0);
    const [spotlightTransitionEnabled, setSpotlightTransitionEnabled] = useState(true);

    const featuredArticle = articles.find(
        (article) => article.featured
    );

    /* ---------------------------------------------------------
    SPOTLIGHT NAVIGATION
    No drag. No visible navigation buttons.
    Manual navigation through cursor click or keyboard.
    --------------------------------------------------------- */

    function advanceSpotlight()
    {
        setActiveSpotlightSlide((current) =>
        {
            if (current >= 2)
            {
                return current;
            }

            return current + 1;
        });
    }

    function handleSpotlightClick(
        event: ReactMouseEvent<HTMLDivElement>
    )
    {
        const target = event.target;

        if (!(target instanceof Element))
        {
            return;
        }

        // Article links must retain their original action.
        if (target.closest("a, button"))
        {
            return;
        }

        // Only the intro slide and its article heading advance the carousel.
        if (!target.closest(".spotlightIntroSlide, .spotlightFeatureHeader"))
        {
            return;
        }

        advanceSpotlight();
    }

    /* ---------------------------------------------------------
    AUTO SLIDE — 10 SECONDS PER SESSION
    --------------------------------------------------------- */

    useEffect(() =>
    {
        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (prefersReducedMotion)
        {
            return;
        }

        const timer = window.setTimeout(() =>
        {
            setActiveSpotlightSlide((current) =>
            {
                return current < 2 ? current + 1 : current;
            });
        }, 10000);

        return () =>
        {
            window.clearTimeout(timer);
        };
    }, [activeSpotlightSlide]);

    /* ---------------------------------------------------------
    RESET THE CLONE WITHOUT AN ANIMATED REVERSE MOVEMENT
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

        if (activeSpotlightSlide !== 2)
        {
            return;
        }

        setSpotlightTransitionEnabled(false);
        setActiveSpotlightSlide(0);

        // Wait for the reset position to be painted before
        // restoring the transition for the next cycle.
        window.requestAnimationFrame(() =>
        {
            window.requestAnimationFrame(() =>
            {
                setSpotlightTransitionEnabled(true);
            });
        });
    }

    /* ---------------------------------------------------------
    KEYBOARD NAVIGATION
    --------------------------------------------------------- */

    function handleSpotlightKeyDown(
        event: ReactKeyboardEvent<HTMLDivElement>
    )
    {
        if (event.key === "ArrowRight")
        {
            event.preventDefault();
            advanceSpotlight();
        }

        if (event.key === "ArrowLeft")
        {
            event.preventDefault();

            setActiveSpotlightSlide((current) =>
            {
                if (current === 1) return 0;
                if (current === 2) return 1;

                return 0;
            });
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
                role="region"
                tabIndex={0}
                aria-roledescription="carousel"
                aria-label="Sorotan Mingguan"
                onClick={handleSpotlightClick}
                onKeyDown={handleSpotlightKeyDown}
                onDragStart={(event) => event.preventDefault()}
            >

                <div
                    className="spotlightTrack"
                    onTransitionEnd={handleSpotlightTransitionEnd}
                    style={{
                        transform: `translate3d(-${activeSpotlightSlide * (100 / 3)}%, 0, 0)`,
                        transition: spotlightTransitionEnabled
                            ? undefined
                            : "none"
                    }}
                >

                    {/* SESSION 01 — INTRO */}
                    <SpotlightIntroSlide />

                    {/* SESSION 02 — FEATURE ARTICLE */}
                    <SpotlightFeatureSlide
                        article={featuredArticle}
                    />

                    {/* CLONE INTRO — INFINITE LOOP */}
                    <SpotlightIntroSlide
                        isClone
                    />

                </div>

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
