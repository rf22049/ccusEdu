
"use client";
import type { ChangeEvent } from "react";

type MateriCoverEditorProps = {
    coverFileSlug?: string;
    isUploading: boolean;
    onUpload: (file: File) => void;
    onRemove: () => void;
};



export default function MateriCoverEditor({
    coverFileSlug,
    isUploading,
    onUpload,
    onRemove,
}: MateriCoverEditorProps)
{
    function handleFileChange(
        event: ChangeEvent<HTMLInputElement>
    )
    {
        const file = event.currentTarget.files?.[0];

        if (file)
        {
            onUpload(file);
        }

        event.currentTarget.value = "";
    }

    return (
        <section className="admin-materi-cover-editor">

            <div className="admin-materi-cover-heading">

                <div>
                    <span>
                        MATERIAL PRESENTATION
                    </span>

                    <h3>
                        Cover Materi
                    </h3>

                    <p>
                        Gambar utama yang ditampilkan sebelum
                        siswa membuka konten pembelajaran.
                    </p>
                </div>

                <span className="admin-materi-cover-format">
                    JPG · PNG · WEBP
                </span>

            </div>


            <div className="admin-materi-cover-preview">

                {coverFileSlug ? (
                    <img
                        src={`/api/resources/${encodeURIComponent(coverFileSlug)}?inline=1`}
                        alt="Cover materi"
                    />
                ) : (
                    <div className="admin-materi-cover-placeholder">

                        <span>
                            CCS EDU
                        </span>

                        <strong>
                            Cover Materi
                        </strong>

                        <small>
                            Belum ada cover yang diunggah
                        </small>

                    </div>
                )}

            </div>


            <div className="admin-materi-cover-actions">

                <label className="admin-materi-cover-upload-button">

                    <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        disabled={isUploading}
                        onChange={handleFileChange}
                    />

                    <span>
                        {isUploading
                            ? "Mengunggah..."
                            : coverFileSlug
                                ? "Ganti Cover"
                                : "Upload Cover"}
                    </span>

                </label>


                {coverFileSlug && (
                    <button
                        type="button"
                        className="admin-materi-cover-remove"
                        disabled={isUploading}
                        onClick={onRemove}
                    >
                        Hapus Cover
                    </button>
                )}

            </div>


            <small className="admin-materi-cover-note">
                Maksimal 15 MB. Gambar akan digunakan pada
                katalog Belajar CCS dan halaman pembelajaran.
            </small>

        </section>
    );
}
