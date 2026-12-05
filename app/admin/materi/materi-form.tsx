
import SiteSelect from "@/components/site-select";
import type { LearningMaterial } from "@/lib/materials";


type MateriFormProps = {
    material: LearningMaterial;
    onChange: (patch: Partial<LearningMaterial>) => void;
};


export default function MateriForm({
    material,
    onChange,
}: MateriFormProps)
{
    const categories = Array.from(
        new Set([
            material.category,
            "Pengenalan",
            "Penangkapan",
            "Pemanfaatan",
            "Penyimpanan",
        ])
    );


    return (
        <div className="admin-materi-form-grid">


            {/* CATEGORY */}
            <div className="admin-materi-field">
                <span>
                    Label/Kategori
                </span>

                <SiteSelect
                    ariaLabel="Label/Kategori"
                    className="admin-materi-select"
                    value={material.category}
                    options={categories.map((category) => ({
                        value: category,
                        label: category,
                    }))}
                    onChange={(category) =>
                        onChange({ category })
                    }
                />
            </div>


            {/* SLUG */}
            <label className="admin-materi-field">
                <span>
                    Jabatan/Kode
                </span>

                <input
                    value={material.slug}
                    readOnly
                />

                <small>
                    Kode unik materi yang digunakan pada URL.
                </small>
            </label>


            {/* TITLE */}
            <label className="admin-materi-field">
                <span>
                    Judul Materi
                </span>

                <input
                    value={material.title}
                    onChange={(event) =>
                        onChange({
                            title: event.target.value,
                        })
                    }
                    placeholder="Masukkan judul materi..."
                />
            </label>


            {/* SHORT TITLE */}
            <label className="admin-materi-field">
                <span>
                    Nama Singkat
                </span>

                <input
                    value={material.short_title}
                    onChange={(event) =>
                        onChange({
                            short_title: event.target.value,
                        })
                    }
                    placeholder="Masukkan nama singkat..."
                />
            </label>


            {/* DURATION */}
            <label className="admin-materi-field">
                <span>
                    Durasi
                </span>

                <input
                    value={material.duration}
                    onChange={(event) =>
                        onChange({
                            duration: event.target.value,
                        })
                    }
                    placeholder="Contoh: 5 menit"
                />
            </label>
            
            <div className="admin-materi-field">

                <span>
                    Status Publikasi
                </span>

                <SiteSelect
                    ariaLabel="Status Publikasi"
                    className="admin-materi-select"
                    value={material.status ?? "published"}
                    options={[
                        {
                            value: "draft",
                            label: "Draft",
                        },
                        {
                            value: "published",
                            label: "Published",
                        },
                    ]}
                    onChange={(status) =>
                        onChange({
                            status: status as "draft" | "published",
                        })
                    }
                />

                <small>
                    Draft hanya terlihat oleh Admin. Published
                    dapat diakses oleh siswa.
                </small>
            </div>

            {/* DESCRIPTION */}
            <label className="admin-materi-field admin-materi-field-full">
                <span>
                    Deskripsi Singkat
                </span>

                <textarea
                    rows={4}
                    value={material.description}
                    onChange={(event) =>
                        onChange({
                            description: event.target.value,
                        })
                    }
                    placeholder="Tuliskan gambaran singkat mengenai materi..."
                />

                <small>
                    Deskripsi ini digunakan untuk memperkenalkan
                    materi kepada pengunjung.
                </small>
            </label>
        </div>
    );
}
