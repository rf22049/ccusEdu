"use client";

import { useState } from "react";
import Link from "next/link";

const folders = [
  {
    number: "01 / DASAR",
    title: "Mengenal CCS",
    description:
      "Mulai dari pengertian, perbedaan, dan alasan teknologi ini dikembangkan.",
    href: "/belajar-ccs",
    action: "Mulai belajar",
    tone: "sage",
    symbol: "01",
  },
  {
    number: "02 / PROSES",
    title: "Bagaimana CCS Bekerja?",
    description:
      "Ikuti perjalanan CO₂ dari proses penangkapan hingga penyimpanan.",
    href: "/belajar-ccs",
    action: "Pelajari proses",
    tone: "mint",
    symbol: "02",
  },
  {
    number: "03 / LATIHAN",
    title: "Uji Pemahamanmu",
    description:
      "Periksa pemahamanmu melalui pertanyaan singkat seputar CCS.",
    href: "/uji-pemahaman",
    action: "Coba kuis",
    tone: "blue",
    symbol: "03",
  },
];

export default function LearningFolderStack() {
  const [activeFolder, setActiveFolder] = useState(0);

  return (
    <div className="learning-stack" aria-label="Pilihan materi CCS">
      {folders.map((folder, index) => {
        const isActive = activeFolder === index;

        return (
          <article
            key={folder.number}
            className={`learning-stack-card folder-${folder.tone} ${
              isActive ? "is-active" : ""
            }`}
            data-position={index}
            style={{ zIndex: isActive ? 5 : index + 1 }}
          >
            <button
              type="button"
              className="folder-select"
              onClick={() => setActiveFolder(index)}
              aria-pressed={isActive}
              aria-label={`Pilih ${folder.title}`}
            >
              <span className="folder-tab">
                <span className="folder-leaf" aria-hidden="true">
                  <svg viewBox="0 0 40 40">
                    <path d="M20 34V18" />
                    <path d="M20 25C9 25 7 17 8 9c9 0 14 5 12 16Z" />
                    <path d="M20 21C19 11 25 5 34 5c1 9-5 15-14 16Z" />
                  </svg>
                </span>
                <span className="folder-tab-number">{folder.symbol}</span>
              </span>

              <span className="folder-paper">
                <span className="folder-paper-kicker">
                  ARSIP PEMBELAJARAN · CCS EDU
                </span>

                <span className="folder-paper-number">
                  {folder.number}
                </span>

                <span className="folder-paper-title">
                  {folder.title}
                </span>

                <span className="folder-paper-description">
                  {folder.description}
                </span>

                <span className="folder-paper-hint">
                  {isActive ? "DOKUMEN TERPILIH" : "KLIK UNTUK MEMILIH"}
                </span>
              </span>
            </button>

            {isActive && (
              <Link href={folder.href} className="folder-open-link">
                {folder.action}
                
                <span aria-hidden="true">→</span>

              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
