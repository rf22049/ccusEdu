
import type { LearningMaterial } from "@/lib/materials";


type MateriListProps = {
    materials: LearningMaterial[];
    selectedSlug: string;
    onSelect: (slug: string) => void;
};


export default function MateriList({
    materials,
    selectedSlug,
    onSelect,
}: MateriListProps)
{
    return (
        <aside className="admin-materi-library">


            {/* LIBRARY HEADING */}

            <div className="admin-materi-library-heading">
                <div>
                    <h2>
                        Daftar Materi
                    </h2>

                    <p>
                        Pilih materi untuk mengelola kontennya.
                    </p>

                </div>


                <span className="admin-materi-library-count">
                    {materials.length}
                </span>

            </div>


            {/* LIST CAPTION */}

            <div className="admin-materi-library-caption">

                <span>
                    MATERI PEMBELAJARAN
                </span>

                <span>
                    {materials.length} tersedia
                </span>

            </div>


            {/* MATERIAL ITEMS */}

            <div className="admin-materi-library-list">

                {materials.map((material) => (
                    <button
                        type="button"
                        key={material.slug}
                        className={
                            selectedSlug === material.slug
                                ? "admin-materi-library-item is-active"
                                : "admin-materi-library-item"
                        }
                        aria-pressed={
                            selectedSlug === material.slug
                        }
                        onClick={() => onSelect(material.slug)}
                    >

                        <span className="admin-materi-item-number">
                            {String(material.number).padStart(2, "0")}
                        </span>


                        <span className="admin-materi-item-copy">

                            <strong>
                                {material.short_title || material.title}
                            </strong>

                            <small>
                                {material.category}
                                {" · "}
                                {material.duration}
                            </small>

                            <span
                                className={
                                    material.status === "draft"
                                        ? "admin-materi-status is-draft"
                                        : "admin-materi-status is-published"
                                }
                            >
                                {material.status === "draft"
                                    ? "Draft"
                                    : "Published"}
                            </span>
                        </span>


                        <svg
                            className="admin-materi-item-chevron"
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
                ))}


                {materials.length === 0 && (
                    <div className="admin-materi-library-empty">

                        <span>
                            Belum ada materi.
                        </span>

                        <small>
                            Tambahkan materi baru untuk memulai.
                        </small>
                    </div>
                )}
            </div>
        </aside>
    );
}
