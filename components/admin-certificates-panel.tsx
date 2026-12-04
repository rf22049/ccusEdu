"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type CertificateRecord = {
  id: string;
  certificateNumber: string;
  recipientName: string;
  score: number;
  issuedAt: string;
};

type CertificateList = {
  certificates: CertificateRecord[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

type TemplateMetadata = {
  custom: boolean;
  name: string;
  size: number;
  updatedAt: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCertificateList(value: unknown): value is CertificateList {
  return isRecord(value)
    && Array.isArray(value.certificates)
    && value.certificates.every((certificate) => (
      isRecord(certificate)
      && typeof certificate.id === "string"
      && typeof certificate.certificateNumber === "string"
      && typeof certificate.recipientName === "string"
      && typeof certificate.score === "number"
      && typeof certificate.issuedAt === "string"
    ))
    && typeof value.page === "number"
    && typeof value.pageSize === "number"
    && typeof value.total === "number"
    && typeof value.pageCount === "number";
}

function isTemplateMetadata(value: unknown): value is TemplateMetadata {
  return isRecord(value)
    && typeof value.custom === "boolean"
    && typeof value.name === "string"
    && typeof value.size === "number"
    && (value.updatedAt === null || typeof value.updatedAt === "string");
}

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.error === "string") return body.error;
  } catch {
    console.error("Respons kesalahan admin sertifikat tidak dapat dibaca.");
  }
  return fallback;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function AdminCertificatesPanel() {
  const router = useRouter();
  const [list, setList] = useState<CertificateList | null>(null);
  const [page, setPage] = useState(1);
  const [refreshCount, setRefreshCount] = useState(0);
  const [draftQuery, setDraftQuery] = useState("");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [template, setTemplate] = useState<TemplateMetadata | null>(null);
  const [templateError, setTemplateError] = useState("");
  const [templateStatus, setTemplateStatus] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);
  const templateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadCertificates() {
      setIsLoading(true);
      setListError("");
      try {
        const params = new URLSearchParams({ page: String(page) });
        if (query) params.set("q", query);
        const response = await fetch(`/api/admin/certificates?${params.toString()}`, { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, "Daftar sertifikat gagal dimuat."));
        }
        const result: unknown = await response.json();
        if (!isCertificateList(result)) throw new Error("Respons daftar sertifikat tidak valid.");
        if (!cancelled) setList(result);
      } catch (error) {
        if (!cancelled) setListError(error instanceof Error ? error.message : "Daftar sertifikat gagal dimuat.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadCertificates();
    return () => {
      cancelled = true;
    };
  }, [page, query, refreshCount, router]);

  useEffect(() => {
    let cancelled = false;
    async function loadTemplate() {
      setTemplateError("");
      try {
        const response = await fetch("/api/admin/certificate-template", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!response.ok) {
          throw new Error(await getErrorMessage(response, "Template sertifikat gagal dimuat."));
        }
        const result: unknown = await response.json();
        if (!isTemplateMetadata(result)) throw new Error("Respons template sertifikat tidak valid.");
        if (!cancelled) setTemplate(result);
      } catch (error) {
        if (!cancelled) setTemplateError(error instanceof Error ? error.message : "Template sertifikat gagal dimuat.");
      }
    }

    void loadTemplate();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function uploadTemplate() {
    if (!selectedFile) {
      setTemplateStatus("Pilih file PNG terlebih dahulu.");
      return;
    }
    setIsSavingTemplate(true);
    setTemplateStatus("");
    try {
      const form = new FormData();
      form.set("file", selectedFile);
      const response = await fetch("/api/admin/certificate-template", {
        method: "PUT",
        body: form,
      });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Template sertifikat gagal disimpan."));
      }
      const result: unknown = await response.json();
      if (!isTemplateMetadata(result)) throw new Error("Respons template sertifikat tidak valid.");
      setTemplate(result);
      setSelectedFile(null);
      if (templateInputRef.current) templateInputRef.current.value = "";
      setPreviewVersion(Date.now());
      setTemplateStatus("Template sertifikat berhasil diperbarui.");
    } catch (error) {
      setTemplateStatus(error instanceof Error ? error.message : "Template sertifikat gagal disimpan.");
    } finally {
      setIsSavingTemplate(false);
    }
  }

  async function resetTemplate() {
    if (!window.confirm("Pulihkan template sertifikat bawaan?")) return;
    setIsSavingTemplate(true);
    setTemplateStatus("");
    try {
      const response = await fetch("/api/admin/certificate-template", { method: "DELETE" });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Template bawaan gagal dipulihkan."));
      }
      const result: unknown = await response.json();
      if (!isTemplateMetadata(result)) throw new Error("Respons template sertifikat tidak valid.");
      setTemplate(result);
      setSelectedFile(null);
      if (templateInputRef.current) templateInputRef.current.value = "";
      setPreviewVersion(Date.now());
      setTemplateStatus("Template bawaan berhasil dipulihkan.");
    } catch (error) {
      setTemplateStatus(error instanceof Error ? error.message : "Template bawaan gagal dipulihkan.");
    } finally {
      setIsSavingTemplate(false);
    }
  }

  const previewUrl = `/api/admin/certificate-template?preview=1&v=${previewVersion}`;

  return (
    <section className="admin-certificate-layout">
      <div className="admin-certificate-list-card">
        <div className="admin-card-heading">
          <div>
            <h2>Sertifikat Terbit</h2>
            <p>Data penerima, nilai, dan nomor sertifikat yang diterbitkan.</p>
          </div>
          <div className="admin-certificate-list-actions">
            <span>{list?.total ?? "—"} sertifikat</span>
            <button type="button" className="admin-button secondary" onClick={() => setRefreshCount((count) => count + 1)}>
              Muat ulang
            </button>
          </div>
        </div>

        <form
          className="admin-certificate-search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setQuery(draftQuery.trim());
          }}
        >
          <label>
            <span>Cari nama atau nomor sertifikat</span>
            <input maxLength={120} value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} />
          </label>
          <button type="submit" className="admin-button primary">Cari</button>
        </form>

        {listError && <p className="admin-data-error" role="alert">{listError}</p>}
        {isLoading && <p className="admin-data-scope" role="status">Memuat daftar sertifikat...</p>}
        {!isLoading && !listError && list?.certificates.length === 0 && (
          <p className="admin-empty">Tidak ada sertifikat yang cocok.</p>
        )}
        {list && list.certificates.length > 0 && (
          <div className="admin-certificate-table" aria-label="Daftar sertifikat">
            {list.certificates.map((certificate) => (
              <article className="admin-certificate-row" key={certificate.id}>
                <div>
                  <strong>{certificate.recipientName}</strong>
                  <span>{certificate.certificateNumber}</span>
                </div>
                <div>
                  <b>{certificate.score}%</b>
                  <time dateTime={certificate.issuedAt}>
                    {new Date(certificate.issuedAt).toLocaleDateString("id-ID")}
                  </time>
                </div>
                <a
                  className="admin-certificate-download"
                  href={`/api/certificates/${encodeURIComponent(certificate.id)}`}
                >
                  Unduh PDF
                </a>
              </article>
            ))}
          </div>
        )}

        {list && list.pageCount > 1 && (
          <div className="admin-certificate-pagination">
            <button type="button" className="admin-button secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Sebelumnya
            </button>
            <span>Halaman {list.page} dari {list.pageCount}</span>
            <button type="button" className="admin-button secondary" disabled={page >= list.pageCount} onClick={() => setPage(page + 1)}>
              Berikutnya
            </button>
          </div>
        )}
      </div>

      <aside className="admin-certificate-template-card">
        <div className="admin-card-heading">
          <div>
            <h2>Template Sertifikat</h2>
            <p>Ganti desain PDF; perubahan berlaku untuk unduhan berikutnya.</p>
          </div>
        </div>
        <Image
          src={previewUrl}
          alt="Pratinjau template sertifikat aktif"
          width={2000}
          height={1414}
          unoptimized
          className="admin-certificate-preview"
        />
        {templateError && <p className="admin-data-error" role="alert">{templateError}</p>}
        {template && (
          <p className="admin-certificate-template-meta">
            {template.custom ? "Template kustom" : "Template bawaan"} · {template.name} · {formatBytes(template.size)}
          </p>
        )}
        <label className="admin-certificate-file">
          <span>Unggah PNG lanskap (maks. 10 MB)</span>
          <input
            ref={templateInputRef}
            type="file"
            accept="image/png,.png"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
          />
        </label>
        {selectedFile && <p className="admin-certificate-template-meta">Dipilih: {selectedFile.name}</p>}
        {templateStatus && <p className="admin-certificate-status" role="status">{templateStatus}</p>}
        <div className="admin-certificate-template-actions">
          <button type="button" className="admin-button primary" disabled={isSavingTemplate || !selectedFile} onClick={() => void uploadTemplate()}>
            {isSavingTemplate ? "Menyimpan..." : "Simpan Template"}
          </button>
          <button type="button" className="admin-button secondary" disabled={isSavingTemplate || !template?.custom} onClick={() => void resetTemplate()}>
            Pulihkan Bawaan
          </button>
        </div>
        <small>Template baru digunakan untuk semua PDF yang diunduh setelah perubahan, termasuk sertifikat yang sudah diterbitkan.</small>
      </aside>
    </section>
  );
}
