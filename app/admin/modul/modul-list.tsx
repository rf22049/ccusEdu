"use client";

import {
    useMemo,
    useState,
} from "react";

import type {
    DownloadableMaterial,
    ResourceCategory,
} from "@/lib/site-content";


type ModulListProps = {
    resources: DownloadableMaterial[];
    selectedSlug: string;
    onSelect: (slug: string) => void;
    onRequestDelete: (slugs: string[]) => void;
};

type CategoryFilter = "all" | ResourceCategory;


const CATEGORY_FILTERS: {
    value: CategoryFilter;
    label: string;
}[] = [
    { value: "all", label: "Semua" },
    { value: "modul", label: "Modul" },
    { value: "infografik", label: "Infografik" },
    { value: "video", label: "Video" },
];


function getCategoryLabel(category: ResourceCategory)
{
    const labels: Record<ResourceCategory, string> = {
        modul: "Modul",
        infografik: "Infografik",
        video: "Video",
    };

    return labels[category];
}


export default function ModulList({
    resources,
    selectedSlug,
    onSelect,
    onRequestDelete,
}: ModulListProps)
{
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] =
        useState<CategoryFilter>("all");

    const resourceSelectionKey = JSON.stringify(
    resources.map((resource) => resource.slug)
);


const existingSlugs = useMemo(
    () => new Set(
        resources.map((resource) => resource.slug)
    ),
    [resources]
);


const [selectionState, setSelectionState] = useState<{
    resourceKey: string;
    slugs: string[];
}>(() => ({
    resourceKey: resourceSelectionKey,
    slugs: [],
}));


const selectedForDeletion =
    selectionState.resourceKey === resourceSelectionKey
        ? selectionState.slugs
        : [];


const [isSelectionMode, setIsSelectionMode] =
    useState(false);


function updateSelectedForDeletion(
    update: (current: string[]) => string[]
)
{
    setSelectionState((current) =>
    {
        const validCurrent =
            current.resourceKey === resourceSelectionKey
                ? current.slugs.filter(
                    (slug) => existingSlugs.has(slug)
                )
                : [];

        return {
            resourceKey: resourceSelectionKey,
            slugs: update(validCurrent),
        };
    });
}

    const filteredResources = useMemo(() =>
    {
        const keyword = search.trim().toLocaleLowerCase("id");

        return resources.filter((resource) =>
        {
            const matchesCategory =
                categoryFilter === "all"
                || resource.category === categoryFilter;

            const searchableText = [
                resource.title,
                resource.filename,
                resource.description,
                resource.topics,
            ]
                .join(" ")
                .toLocaleLowerCase("id");

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            return matchesCategory && matchesSearch;
        });
    }, [resources, search, categoryFilter]);


    const allVisibleSelected =
        filteredResources.length > 0
        && filteredResources.every((resource) =>
            selectedForDeletion.includes(resource.slug)
        );


   function toggleSelected(slug: string)
    {
        updateSelectedForDeletion((current) =>
            current.includes(slug)
                ? current.filter((item) => item !== slug)
                : [...current, slug]
        );
    }


    function toggleSelectAll()
    {
        if (allVisibleSelected)
        {
            const visibleSlugs = new Set(
                filteredResources.map(
                    (resource) => resource.slug
                )
            );

            updateSelectedForDeletion((current) =>
                current.filter(
                    (slug) => !visibleSlugs.has(slug)
                )
            );

            return;
        }

        updateSelectedForDeletion((current) =>
        {
            const next = new Set(current);

            filteredResources.forEach((resource) =>
            {
                next.add(resource.slug);
            });

            return Array.from(next);
        });
    }

    function exitSelectionMode()
    {
        setIsSelectionMode(false);

        updateSelectedForDeletion(() => []);
    }

    return (
        <aside className="admin-modul-library">

            <div className="admin-modul-library-heading">

                <div>
                    <h2>Pustaka File</h2>

                    <p>
                        Pilih berkas yang ingin dikelola.
                    </p>
                </div>

                <span className="admin-modul-count">
                    {resources.length}
                </span>

            </div>

            <div className="admin-modul-library-tools">

                {/* ==========================================
                    SEARCH
                ========================================== */}
                <div className="admin-modul-search">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="10.8"
                            cy="10.8"
                            r="6.8"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        />

                        <path
                            d="m16 16 4.5 4.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        />
                    </svg>

                    <input
                        type="search"
                        aria-label="Cari modul"
                        placeholder="Cari modul atau nama file..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                {/* ==========================================
                    CATEGORY + SELECT BUTTON
                ========================================== */}
                <div className="admin-modul-filter-row">
                    <button
                        type="button"
                        className={[
                            "admin-modul-selection-start",
                            isSelectionMode ? "is-active" : "",
                        ].filter(Boolean).join(" ")}
                        aria-pressed={isSelectionMode}
                        title={
                            isSelectionMode
                                ? "Tekan kembali untuk keluar dari mode pilih"
                                : "Pilih beberapa modul"
                        }
                        onClick={() =>
                        {
                            if (isSelectionMode)
                            {
                                exitSelectionMode();
                            }
                            else
                            {
                                setIsSelectionMode(true);
                            }
                        }}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M8 5h12M8 12h12M8 19h12"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                            />

                            <rect
                                x="3"
                                y="3"
                                width="3"
                                height="4"
                                rx="1"
                                fill="currentColor"
                            />

                            <rect
                                x="3"
                                y="10"
                                width="3"
                                height="4"
                                rx="1"
                                fill="currentColor"
                            />

                            <rect
                                x="3"
                                y="17"
                                width="3"
                                height="4"
                                rx="1"
                                fill="currentColor"
                            />
                        </svg>

                        <span>
                            Pilih Modul
                        </span>
                    </button>

                    <div className="admin-modul-filter">
                        {CATEGORY_FILTERS.map((filter) => (
                            <button
                                type="button"
                                key={filter.value}
                                className={
                                    categoryFilter === filter.value
                                        ? "is-active"
                                        : ""
                                }
                                aria-pressed={
                                    categoryFilter === filter.value
                                }
                                onClick={() =>
                                    setCategoryFilter(filter.value)
                                }
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ==========================================
                    SELECTION TOOLBAR
                ========================================== */}
                {isSelectionMode && (
                    <div className="admin-modul-selection-panel">
                        <label className="admin-modul-select-all">
                            <input
                                type="checkbox"
                                checked={allVisibleSelected}
                                onChange={toggleSelectAll}
                                aria-label="Pilih semua modul"
                            />
                            <span>
                                Pilih semua
                            </span>
                        </label>

                        <button
                            type="button"
                            className="admin-modul-bulk-delete"
                            disabled={selectedForDeletion.length === 0}
                            onClick={() =>
                                onRequestDelete(selectedForDeletion)
                            }
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            Hapus Pilihan
                        </button>
                    </div>
                )}
            </div>

            <div className="admin-modul-library-list">
                <div className="admin-modul-list-caption">
                    <span>DAFTAR BERKAS</span>

                    <span>
                        {filteredResources.length} ditemukan
                    </span>
                </div>


                {filteredResources.map((resource) => (
                    <div
                        key={resource.slug}
                        className={[
                            "admin-modul-library-item",
                            selectedSlug === resource.slug ? "is-active" : "",
                            isSelectionMode ? "is-selecting" : "",
                            selectedForDeletion.includes(resource.slug)
                                ? "is-checked"
                                : "",
                        ].filter(Boolean).join(" ")}
                    >
                        {isSelectionMode && (
                            <label
                                className="admin-modul-item-checkbox"
                                aria-label={`Pilih ${resource.title}`}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedForDeletion.includes(
                                        resource.slug
                                    )}
                                    onChange={() =>
                                        toggleSelected(resource.slug)
                                    }
                                />
                            </label>
                        )}


                        <button
                            type="button"
                            className="admin-modul-item-select"
                            aria-pressed={
                                selectedSlug === resource.slug
                            }
                            onClick={() =>
                                onSelect(resource.slug)
                            }
                        >

                            <span
                                className={`admin-modul-format-icon is-${resource.format}`}
                            >
                                {resource.format.toUpperCase()}
                            </span>


                            <span className="admin-modul-item-copy">
                                <strong>
                                    {resource.title || "Tanpa Judul"}
                                </strong>

                                <small>
                                    {resource.filename
                                        || "Nama file belum tersedia"}
                                </small>

                                <span className="admin-modul-item-category">
                                    {getCategoryLabel(resource.category)}
                                </span>
                            </span>


                            <svg
                                className="admin-modul-item-chevron"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="m9 18 6-6-6-6"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>

                        </button>


                        <button
                            type="button"
                            className="admin-modul-item-delete"
                            aria-label={`Hapus ${resource.title}`}
                            title={`Hapus ${resource.title}`}
                            onClick={() =>
                                onRequestDelete([resource.slug])
                            }
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                    </div>
                ))}


                {filteredResources.length === 0 && (
                    <div className="admin-modul-list-empty">
                        <span>
                            {search
                                ? "Tidak ada hasil pencarian."
                                : "Belum ada berkas dalam kategori ini."}
                        </span>

                        <small>
                            Coba kata kunci atau kategori lain.
                        </small>
                    </div>
                )}
            </div>
        </aside>
    );
}
