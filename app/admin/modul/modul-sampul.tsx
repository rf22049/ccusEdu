
"use client";

import type {
    DownloadableMaterial,
} from "@/lib/site-content";


type ModulSampulProps = {
    resource: DownloadableMaterial;
    isUploadingCover: boolean;
    onUploadCover: (file: File) => void;
};


export default function ModulSampul({
    resource,
    isUploadingCover,
    onUploadCover,
}: ModulSampulProps)
{
    return (
        <section className="admin-modul-preview">

            <div className="admin-modul-section-heading">
                <div>
                    <span className="admin-modul-eyebrow">
                        PUBLICATION COVER
                    </span>

                    <h3>Sampul Modul</h3>
                </div>
            </div>


            <div className="admin-modul-cover-preview">

                {resource.coverImage ? (
                    <img
                        src={resource.coverImage}
                        alt={`Sampul ${resource.title}`}
                    />
                ) : (
                    <div className="admin-modul-cover-placeholder">

                        <span>CCS EDU</span>

                        <strong>
                            {resource.title || "Sampul Modul"}
                        </strong>

                        <small>
                            Belum ada sampul
                        </small>

                    </div>
                )}

            </div>


            <label className="admin-modul-cover-upload">

                <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    disabled={isUploadingCover}
                    onChange={(event) =>
                    {
                        const file =
                            event.currentTarget.files?.[0];

                        if (file)
                        {
                            onUploadCover(file);
                        }

                        event.currentTarget.value = "";
                    }}
                />

                <span>
                    {isUploadingCover
                        ? "Mengunggah sampul..."
                        : resource.coverImage
                            ? "Ganti Sampul"
                            : "Upload Sampul"}
                </span>

            </label>


            <p className="admin-modul-cover-note">
                JPG, PNG, atau WEBP. Maksimal 15 MB.
                Gambar akan memenuhi area sampul pada katalog publik.
            </p>

        </section>
    );
}
