"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import SiteSelect from "@/components/site-select";
import { recordResourceDownload } from "@/lib/analytics";
import { getResourceFile } from "@/lib/resource-files";
import {
  type DownloadableMaterial,
  type ResourceCategory,
  type ResourceFormat,
} from "@/lib/site-content";
import { useSiteContent } from "@/lib/use-site-content";

const categories: Record<ResourceCategory, string> = {
  modul: "Modul",
  infografik: "Infografik",
  video: "Video",
};

const formats: Record<ResourceFormat, string> = {
  pdf: "PDF",
  ppt: "PPT",
  mp4: "MP4",
};

const staticModuleResource: DownloadableMaterial = {
  slug: "modul-dasar-ccus",
  title: "Modul Dasar CCS 2026",
  description: "Materi pembelajaran dasar tentang penangkapan dan penyimpanan karbon (CCS).",
  category: "modul",
  format: "pdf",
  topics: "carbon capture storage ccs konsep dasar emisi karbon",
  filename: "Uperaisal 2026 Modul CCS-1.pdf",
};

export default function MaterialsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [format, setFormat] = useState("all");
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, { url: string; name: string }>>({});
  const [fileError, setFileError] = useState("");
  const { resources } = useSiteContent();
  useEffect(() => {
    let cancelled = false;
    Promise.all(resources.map(async (resource) => {
      const file = await getResourceFile(resource.slug);
      return file ? { slug: resource.slug, file } : null;
    }))
      .then((files) => {
        if (cancelled) return;
        const nextFiles: Record<string, { url: string; name: string }> = {};
        files.forEach((entry) => {
          if (!entry) return;
          nextFiles[entry.slug] = { url: entry.file.url, name: entry.file.name };
        });
        setUploadedFiles(nextFiles);
        setFileError("");
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setFileError(error instanceof Error ? error.message : "File materi tidak dapat dibaca.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [resources]);
  const availableResources = useMemo(() => {
    const savedModule = resources.find((resource) => resource.slug === staticModuleResource.slug);
    const moduleResource = savedModule
      ? { ...savedModule, ...staticModuleResource }
      : staticModuleResource;
    const otherAvailableResources = resources.filter((resource) => (
      resource.slug !== staticModuleResource.slug
      && (
        Boolean(uploadedFiles[resource.slug])
        || !resource.filename.toLocaleLowerCase("id").includes("placeholder")
      )
    ));
    return [moduleResource, ...otherAvailableResources];
  }, [resources, uploadedFiles]);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("id");
    return availableResources.filter((material) => (
      (category === "all" || material.category === category)
      && (format === "all" || material.format === format)
      && `${material.title} ${material.description} ${material.topics}`.toLocaleLowerCase("id").includes(term)
    ));
  }, [availableResources, category, format, search]);

  return (
    <main className="materials-page" data-materials-page>
      <div className="container materials-shell">
        <header className="materials-heading">
          <div className="materials-heading-copy">
            <span className="materials-kicker">PUSAT UNDUHAN</span>
            <h1>Materi &amp; Modul</h1>
            <p>
              Akses materi pembelajaran CCS dalam beragam format, siap
              diunduh dan dipelajari kapan saja.
            </p>
          </div>
          
          <div className="materials-heading-art" aria-hidden="true">

              <Image
                  className="materials-professor-image"
                  src="/assets/coco_game_education/Profesor_Coco.png"
                  alt=""
                  width={320}
                  height={320}
                  priority
              />

              {/* BUBBLES EMITTING FROM THE VIAL */}
              <div className="materials-vial-bubbles">

                  <span className="materials-vial-bubble bubble-one" />
                  <span className="materials-vial-bubble bubble-two" />
                  <span className="materials-vial-bubble bubble-three" />
                  <span className="materials-vial-bubble bubble-four" />
                  <span className="materials-vial-bubble bubble-five" />

              </div>

          </div>
        </header>

        <section className="materials-catalog" aria-label="Katalog materi CCS">
          <div className="materials-toolbar">
            <label className="materials-search">
              <span className="sr-only">Cari materi</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
                <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                placeholder="Cari materi, modul, atau topik..."
                autoComplete="off"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div className="materials-filter">
              <SiteSelect
                ariaLabel="Filter kategori"
                value={category}
                options={[
                  { value: "all", label: "Semua Kategori" },
                  ...Object.entries(categories).map(([value, label]) => ({ value, label })),
                ]}
                onChange={setCategory}
              />
            </div>
            <div className="materials-filter">
              <SiteSelect
                ariaLabel="Filter format"
                value={format}
                options={[
                  { value: "all", label: "Semua Format" },
                  ...Object.entries(formats).map(([value, label]) => ({ value, label })),
                ]}
                onChange={setFormat}
              />
            </div>
          </div>
          <p className="materials-info-notice" role="note"></p>
          {fileError && <p className="materials-info-notice" role="alert">{fileError}</p>}
          <p className="materials-result-count" aria-live="polite">
            Menampilkan {filtered.length} dari {availableResources.length} materi
          </p>
          <div className={`materials-grid${filtered.length === 1 ? " is-single-result" : ""}`}>
            
            
          {filtered.map((material) =>
          {
              const uploadedFile = uploadedFiles[material.slug];

              /*
              * FILE SOURCE
              * Admin upload uses the existing API.
              * Static files use the public downloads directory.
              */

              const downloadUrl =
                  uploadedFile?.url
                  ?? `/downloads/materials/${encodeURIComponent(material.filename)}`;

              /*
              * READER SOURCE
              * Uploaded PDF requests inline delivery.
              */

              const readerSource = uploadedFile
                  ? `${uploadedFile.url}${uploadedFile.url.includes("?") ? "&" : "?"}inline=1`
                  : downloadUrl;

              const readerUrl =
                  `/materi-modul/baca?src=${encodeURIComponent(readerSource)}`
                  + `&title=${encodeURIComponent(material.title)}`
                  + `&slug=${encodeURIComponent(material.slug)}`;

              const isPdf = material.format === "pdf";

              return (
                  <article
                      className="material-download-card"
                      data-material-card
                      data-category={material.category}
                      data-format={material.format}
                      key={material.slug}
                  >

                      {/* WHOLE CARD CLICK AREA — PDF ONLY */}
                      {isPdf && (
                          <Link
                              className="material-card-hitarea"
                              href={readerUrl}
                              aria-label={`Baca ${material.title}`}
                          >
                              <span className="sr-only">
                                  Baca {material.title}
                              </span>
                          </Link>
                      )}

                      {/* CARD VISUAL CONTENT */}
                      <div className="material-card-visual">
                        <div className={`material-card-art material-card-art-${material.category}`}>

                            {material.coverImage ? (
                              <img
                                  className="material-card-image is-cover-upload"
                                  src={material.coverImage}
                                  alt={`Sampul ${material.title}`}
                                  width={600}
                                  height={340}
                                  loading="lazy"
                                  decoding="async"
                              />
                            ) : material.category === "modul" ? (
                                <img
                                    className="material-card-image"
                                    src="/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_04.png"
                                    alt=""
                                    width={220}
                                    height={126}
                                    loading="lazy"
                                    decoding="async"
                                />
                            ) : material.category === "infografik" ? (
                                <img
                                    className="material-card-image"
                                    src="/images/ccus_edu_asset_library/ccus_process_nature/ccus_process_nature_06.png"
                                    alt=""
                                    width={220}
                                    height={126}
                                    loading="lazy"
                                    decoding="async"
                                />
                            ) : (
                                <img
                                    className="material-card-image"
                                    src="/images/ccus_edu_asset_library/coco_game_education/coco_game_education_03.png"
                                    alt=""
                                    width={220}
                                    height={126}
                                    loading="lazy"
                                    decoding="async"
                                />
                            )}

                            <span className="material-format-badge">
                                {material.format.toUpperCase()}
                            </span>
                        </div>

                          <div className="material-card-body">

                              <div className="material-card-meta">

                                  <span className="material-category-badge">
                                      {categories[material.category]}
                                  </span>

                                  <span
                                      className={`material-availability-badge${uploadedFile ? " is-uploaded" : ""}`}
                                  >
                                      {uploadedFile ? "Diunggah" : "Tersedia"}
                                  </span>

                              </div>

                              <h2>{material.title}</h2>

                              <p>{material.description}</p>

                          </div>

                      </div>

                      {/* FILE INFORMATION AND ACTIONS */}
                      <div className="material-card-footer">

                          <span className="material-file-note">
                              {uploadedFile?.name ?? material.filename}
                          </span>

                          <div className="material-card-actions">

                              {/* READ BUTTON */}
                              {isPdf && (
                                  <Link
                                      className="material-read-button"
                                      href={readerUrl}
                                  >
                                      Baca PDF
                                  </Link>
                              )}

                              {/* DOWNLOAD BUTTON */}
                              <a
                                  className="material-download-button"
                                  href={downloadUrl}
                                  download={uploadedFile?.name ?? material.filename}
                                  aria-label={`Unduh ${material.title}`}
                                  onClick={() => recordResourceDownload(material.slug)}
                              >
                                  <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      aria-hidden="true"
                                  >
                                      <path
                                          d="M12 3v12m0 0 5-5m-5 5-5-5M4 17v3h16v-3"
                                          stroke="currentColor"
                                          strokeWidth="2.2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                      />
                                  </svg>
                              </a>

                          </div>

                      </div>

                  </article>
              );
          })}
          </div>
          {filtered.length === 0 && (
            <p className="materials-empty-state">
              Tidak ada materi yang cocok. Coba ubah kata kunci atau filter.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
