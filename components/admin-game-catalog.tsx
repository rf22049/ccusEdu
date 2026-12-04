"use client";

import Image from "next/image";
import { useState } from "react";
import { saveResourceFile } from "@/lib/resource-files";
import type { GameListing } from "@/lib/site-content";

type Props = {
  games: GameListing[];
  onChange: (games: GameListing[]) => void;
  onStatus: (message: string) => void;
};

export default function AdminGameCatalog({ games, onChange, onStatus }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeIndex = games.length ? Math.min(selectedIndex, games.length - 1) : 0;
  const selectedGame = games[activeIndex];

  function updateGame(patch: Partial<GameListing>) {
    onChange(games.map((game, index) => (
      index === activeIndex ? { ...game, ...patch } : game
    )));
  }

  function addGame() {
    if (games.length >= 100) {
      onStatus("Jumlah permainan maksimum tercapai.");
      return;
    }
    let id = `game-${Date.now().toString(36)}`;
    while (games.some((game) => game.id === id)) id = `${id}-new`;
    const newGame: GameListing = {
      id,
      category: "CCS GAME",
      title: "Permainan Baru",
      description: "Tambahkan deskripsi permainan.",
      image: null,
      imageAlt: "Ilustrasi permainan",
      href: `/permainan/${id}`,
      action: "Mainkan Permainan",
      enabled: false,
    };
    onChange([...games, newGame]);
    setSelectedIndex(games.length);
    onStatus("Permainan ditambahkan. Lengkapi detailnya, lalu simpan perubahan.");
  }

  function deleteGame() {
    if (!selectedGame || !window.confirm(`Hapus "${selectedGame.title}" dari katalog?`)) return;
    const nextGames = games.filter((_, index) => index !== activeIndex);
    onChange(nextGames);
    setSelectedIndex(Math.max(0, Math.min(activeIndex, nextGames.length - 1)));
    onStatus("Permainan dihapus dari draf. Simpan perubahan untuk menerbitkannya.");
  }

  function moveGame(direction: -1 | 1) {
    const nextIndex = activeIndex + direction;
    if (nextIndex < 0 || nextIndex >= games.length) return;
    const nextGames = [...games];
    [nextGames[activeIndex], nextGames[nextIndex]] = [nextGames[nextIndex], nextGames[activeIndex]];
    onChange(nextGames);
    setSelectedIndex(nextIndex);
  }

  async function uploadArtwork(file: File) {
    if (!selectedGame) return;
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const allowedTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };
    if (!allowedTypes[extension]
      || (file.type && file.type !== allowedTypes[extension])
      || file.size < 1
      || file.size > 15 * 1024 * 1024) {
      onStatus("Pilih gambar PNG, JPG, atau WEBP berukuran maksimum 15 MB.");
      return;
    }
    const slug = `game-card-${selectedGame.id}`;
    try {
      await saveResourceFile(slug, file);
      updateGame({ image: `/api/resources/${slug}?inline=1`, imageAlt: selectedGame.title });
      onStatus("Ilustrasi tersimpan. Simpan katalog untuk menerbitkan perubahan.");
    } catch (error) {
      onStatus(error instanceof Error ? error.message : "Ilustrasi permainan gagal diunggah.");
    }
  }

  if (!selectedGame) {
    return (
      <section className="admin-game-layout">
        <aside className="admin-category-card">
          <h2>Katalog Permainan</h2>
          <p className="admin-empty">Belum ada permainan dalam katalog.</p>
          <button type="button" className="admin-button primary" onClick={addGame}>Tambah Permainan</button>
        </aside>
        <div className="admin-editor-card admin-empty-editor">
          <p>Tambahkan permainan untuk mengelola kartu katalog.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-game-layout">
      <aside className="admin-category-card">
        <div className="admin-game-list-heading">
          <h2>Katalog Permainan</h2>
          <button type="button" className="admin-button primary" onClick={addGame}>Tambah</button>
        </div>
        {games.map((game, index) => (
          <button
            type="button"
            className={index === activeIndex ? "active" : ""}
            aria-pressed={index === activeIndex}
            key={game.id}
            onClick={() => setSelectedIndex(index)}
          >
            <span>{game.title}</span>
            <b>{game.enabled ? "Aktif" : "Nonaktif"}</b>
          </button>
        ))}
        <p className="admin-game-help">
          Katalog hanya menautkan ke rute permainan yang sudah tersedia. Membuat gameplay atau rute baru tetap memerlukan kode.
        </p>
      </aside>

      <div className="admin-editor-card admin-game-editor">
        <div className="admin-editor-topline">
          <strong>DETAIL PERMAINAN · {selectedGame.id}</strong>
        </div>
        <div className="admin-form-grid">
          <label>
            <span>Judul Permainan</span>
            <input maxLength={140} value={selectedGame.title} onChange={(event) => updateGame({ title: event.target.value })} />
          </label>
          <label>
            <span>Kategori</span>
            <input maxLength={80} value={selectedGame.category} onChange={(event) => updateGame({ category: event.target.value })} />
          </label>
          <label className="full">
            <span>Deskripsi</span>
            <textarea maxLength={1200} rows={3} value={selectedGame.description} onChange={(event) => updateGame({ description: event.target.value })} />
          </label>
          <label>
            <span>Rute Permainan</span>
            <input maxLength={112} value={selectedGame.href} onChange={(event) => updateGame({ href: event.target.value })} />
          </label>
          <label>
            <span>Teks Tombol</span>
            <input maxLength={120} value={selectedGame.action} onChange={(event) => updateGame({ action: event.target.value })} />
          </label>
          <label className="full">
            <span>Path gambar (kosongkan untuk placeholder)</span>
            <input
              maxLength={500}
              value={selectedGame.image ?? ""}
              placeholder="/games/nama-permainan/gambar.png"
              onChange={(event) => updateGame({ image: event.target.value || null })}
            />
          </label>
          <label className="full">
            <span>Teks alternatif gambar</span>
            <input maxLength={180} value={selectedGame.imageAlt} onChange={(event) => updateGame({ imageAlt: event.target.value })} />
          </label>
          <label className="admin-game-upload full">
            <span>Unggah gambar kartu (PNG, JPG, WEBP; maksimum 15 MB)</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadArtwork(file);
                event.target.value = "";
              }}
            />
          </label>
          {selectedGame.image && (
            <div className="admin-game-preview full">
              <Image src={selectedGame.image} alt={selectedGame.imageAlt} width={600} height={400} unoptimized />
            </div>
          )}
          <label className="admin-game-enabled full">
            <input type="checkbox" checked={selectedGame.enabled} onChange={(event) => updateGame({ enabled: event.target.checked })} />
            <span>Tampilkan permainan di situs</span>
          </label>
        </div>
        <div className="admin-editor-footer">
          <small>Rute harus diawali <code>/permainan/</code>; hanya aset dari situs ini yang diizinkan.</small>
          <button type="button" className="admin-button secondary" disabled={activeIndex === 0} onClick={() => moveGame(-1)}>Naik</button>
          <button type="button" className="admin-button secondary" disabled={activeIndex === games.length - 1} onClick={() => moveGame(1)}>Turun</button>
          <button type="button" className="admin-button danger" onClick={deleteGame}>Hapus dari katalog</button>
        </div>
      </div>
    </section>
  );
}
