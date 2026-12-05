"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
    Suspense,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";

function subscribeTheme(onChange: () => void) {
  window.addEventListener("ccus-theme-change", onChange);
  window.addEventListener("storage", onChange);
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", onChange);
  return () => {
    window.removeEventListener("ccus-theme-change", onChange);
    window.removeEventListener("storage", onChange);
    window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change", onChange);
  };
}

function getThemeSnapshot(): Theme {
  const savedTheme = window.localStorage.getItem("ccus-theme");
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

const links = [
  { href: "/#beranda", label: "Beranda", active: (path: string) => path === "/" },
  { href: "/belajar-ccus", label: "Belajar CCS", active: (path: string) => path.startsWith("/belajar-ccus") },
  { href: "/materi-modul", label: "Materi & Modul", active: (path: string) => path.startsWith("/materi-modul") },
  { href: "/artikel", label: "Berita", active: (path: string) => path.startsWith("/artikel"), },
  { href: "/permainan", label: "Permainan", active:(path: string) => path.startsWith("/permainan"),},
  { href: "/uji-pemahaman", label: "Uji Pemahaman", active: (path: string) => path === "/uji-pemahaman" },
  { href: "/tentang-kami", label: "Tentang Kami", active: (path: string) => path === "/tentang-kami" },
];

function isAdminViewActive(path: string, search: string, view: string) {
  const activeView = new URLSearchParams(search).get("view") ?? "ringkasan";
  return path === "/admin" && activeView === view;
}

const adminLinks = [
    {
        href: "/",
        label: "Situs Utama",
        active: () => false,
    },
    {
        href: "/admin?view=ringkasan",
        label: "Ringkasan",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "ringkasan"),
    },
    {
        href: "/admin/materi",
        label: "Kelola Materi",
        active: (path: string) => path === "/admin/materi",
    },
    {
        href: "/admin/modul",
        label: "Kelola Modul",
        active: (path: string) => path === "/admin/modul",
    },
    {
        href: "/admin?view=berita",
        label: "Kelola Berita",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "berita"),
    },
    {
        href: "/admin?view=soal",
        label: "Kelola Soal",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "soal"),
    },
    {
        href: "/admin?view=hasil",
        label: "Hasil Uji",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "hasil"),
    },

    {
        href: "/admin?view=permainan",
        label: "Kelola Permainan",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "permainan"),
    },

    {
        href: "/admin?view=sertifikat",
        label: "Sertifikat",
        active: (path: string, search: string) =>
            isAdminViewActive(path, search, "sertifikat"),
    },
];

export default function SiteHeader() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [menuOpen, setMenuOpen] = useState(false);
  const navbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
      if (!menuOpen) return;

      function handleOutsideClick(event: PointerEvent)
      {
          if (
              navbarRef.current
              && event.target instanceof Node
              && !navbarRef.current.contains(event.target)
          )
          {
              setMenuOpen(false);
          }
      }

      function handleEscape(event: KeyboardEvent)
      {
          if (event.key === "Escape")
          {
              setMenuOpen(false);
          }
      }

      document.addEventListener("pointerdown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);

      return () =>
      {
          document.removeEventListener("pointerdown", handleOutsideClick);
          document.removeEventListener("keydown", handleEscape);
      };
  }, [menuOpen]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem("ccus-theme", nextTheme);
    window.dispatchEvent(new Event("ccus-theme-change"));
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
    "content",
    nextTheme === "dark" ? "#0B263B" : "#F4FAFC"
);
    document.documentElement.dataset.theme = nextTheme;
  }

  return (
    <header className="site-header">
      <nav
          ref={navbarRef}
          className="navbar container"
          aria-label="Navigasi utama"
      >
        
      <Link
          className="brand institution-brand-logos"
          href="/#beranda"
          aria-label="Universitas Pertamina, Dekade, dan Diktisaintek"
      >
          {/* 01 — UNIVERSITAS PERTAMINA */}
          <span className="institution-logo-frame uper-logo-frame">
              <Image
                  src="/images/Logo_Uper.webp"
                  alt="Universitas Pertamina"
                  width={100}
                  height={70}
                  priority
              />
          </span>

          {/* 02 — LOGO DEKADE */}
          <span className="institution-logo-frame dekade-logo-frame">
              <Image
                  src="/images/Logo_Dekade.png"
                  alt="Logo Periode Dekade"
                  width={160}
                  height={70}
                  priority
              />
          </span>

          {/* 03 — DIKTISAINTEK */}
          <span className="institution-logo-frame dikti-logo-frame">
              <Image
                  src="/images/logo_dikti.png"
                  alt="Diktisaintek Berdampak"
                  width={180}
                  height={65}
                  priority
              />
          </span>
      </Link>

        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <Suspense fallback={<NavigationLinks pathname="" search="" menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />}>
          <ActiveNavigationLinks menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
        </Suspense>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
            aria-pressed={theme === "dark"}
            onClick={toggleTheme}
          >
            <span className="theme-toggle-thumb" aria-hidden="true">
              <svg className="theme-icon theme-icon-sun" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <svg className="theme-icon theme-icon-moon" viewBox="0 0 24 24" fill="none">
                <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z" fill="currentColor" />
              </svg>
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}

function ActiveNavigationLinks({
  menuOpen,
  onNavigate,
}: {
  menuOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return (
    <NavigationLinks
      pathname={pathname}
      search={searchParams.toString()}
      menuOpen={menuOpen}
      onNavigate={onNavigate}
    />
  );
}

function NavigationLinks({
  pathname,
  search,
  menuOpen,
  onNavigate,
}: {
  pathname: string;
  search: string;
  menuOpen: boolean;
  onNavigate: () => void;
}) {
  const isAdmin = pathname.startsWith("/admin");
  const activeLinks = isAdmin ? adminLinks : links;
  return (
    <div
        id="site-navigation"
        className={`nav-links${menuOpen ? " is-open" : ""}`}
    >
      {activeLinks.map((link) => {
        const active = link.active(pathname, search);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`nav-link${active ? " active" : ""}`}
            href={link.href}
            key={link.label}
            onClick={onNavigate}
            prefetch={isAdmin ? false : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
