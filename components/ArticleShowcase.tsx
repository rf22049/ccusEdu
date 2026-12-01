"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import Link from "next/link";

const contents = [
  {
    category: "DASAR CCS",
    readTime: "5 menit membaca",
    title: "CCS dan Perannya dalam Mendorong Masa Depan Rendah Karbon",
    description: "Mengenal peran CCS dalam mempercepat transisi menuju emisi rendah.",
    href: "/belajar-ccs",
    visual: "earth",
    number: "01",
  },
  {
    category: "TEKNOLOGI",
    readTime: "4 menit membaca",
    title: "Teknologi Penangkapan Karbon untuk Sektor Industri",
    description: "Mengenal teknologi penangkapan CO₂ dari proses industri.",
    href: "/belajar-ccs/carbon-capture",
    visual: "industry",
    number: "02",
  },
  {
    category: "LINGKUNGAN",
    readTime: "3 menit membaca",
    title: "Penyimpanan Karbon sebagai Bagian dari Solusi Iklim",
    description: "Memahami penyimpanan karbon untuk solusi iklim jangka panjang.",
    href: "/belajar-ccs",
    visual: "leaf",
    number: "03",
  },
  {
    category: "PEMANFAATAN",
    readTime: "6 menit membaca",
    title: "Pemanfaatan CO₂: Mengubah Emisi Menjadi Produk Bernilai",
    description: "Mengolah CO₂ menjadi bahan dan produk yang bermanfaat.",
    href: "/belajar-ccs",
    visual: "molecule",
    number: "04",
  },
  {
    category: "MASA DEPAN",
    readTime: "4 menit membaca",
    title: "Peluang Pengembangan Teknologi CCS di Indonesia",
    description: "Melihat peluang CCS untuk masa depan energi yang lebih bersih.",
    href: "/belajar-ccs",
    visual: "future",
    number: "05",
  },
];

function ArrowIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M4 12h15m-6-7 7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EditorialVisual({
  type,
  number,
}: {
  type: string;
  number: string;
}) {
  return (
    <div className={`ccus-news-visual visual-${type}`} aria-hidden="true">
      {type === "earth" && (
        <svg viewBox="0 0 240 180">
          <circle cx="120" cy="88" r="57" className="globe" />
          <path d="M83 48c15-10 25-8 31 1l-8 13-17 5-8 15 12 9 5 17 16 8 4 19M137 35l-5 20 13 12-5 15 18 10 8 18-15 12-7 22M63 87h114M120 31c-20 19-28 38-28 57s8 38 28 57M120 31c20 19 28 38 28 57s-8 38-28 57" />
          <circle cx="120" cy="88" r="69" className="orbit" />
        </svg>
      )}
      {type === "industry" && (
        <svg viewBox="0 0 240 180">
          <path d="M43 143V91l38 20V91l38 20V72h39v71z" className="building" />
          <path d="M132 72V35h15v37M158 72V22h15v50" className="chimney" />
          <path d="M136 26c-8-9 5-13 0-21M163 14c-8-9 5-13 0-21" className="smoke" />
          <path d="M55 124h12m15 0h12m15 0h12m-56-17h12m15 0h12" className="window" />
          <path d="M30 145h180" className="ground" />
        </svg>
      )}
      {type === "leaf" && (
        <svg viewBox="0 0 240 180">
          <path d="M120 145V69" className="stem" />
          <path d="M120 91C73 91 57 65 61 36c38-2 59 16 59 55Z" className="leaf-one" />
          <path d="M120 112c2-44 28-67 65-65 2 37-22 62-65 65Z" className="leaf-two" />
          <path d="M120 91 77 48m43 64 42-43" className="vein" />
          <path d="M87 146h66" className="ground" />
        </svg>
      )}
      {type === "molecule" && (
        <svg viewBox="0 0 240 180">
          <path d="m83 83 37-23 39 23-1 43-38 21-38-22z" className="molecule-line" />
          <circle cx="83" cy="83" r="17" className="node node-a" />
          <circle cx="120" cy="60" r="17" className="node node-b" />
          <circle cx="159" cy="83" r="17" className="node node-c" />
          <circle cx="120" cy="126" r="17" className="node node-d" />
          <circle cx="82" cy="125" r="11" className="node node-e" />
        </svg>
      )}
      {type === "future" && (
        <svg viewBox="0 0 240 180">
          <circle cx="120" cy="86" r="53" className="future-orbit" />
          <circle cx="120" cy="86" r="34" className="future-core" />
          <path d="M120 23v25m0 76v25M57 86h25m76 0h25M75 41l18 18m54 54 18 18m0-90-18 18M93 113l-18 18" className="future-rays" />
          <path d="m105 87 11 11 22-25" className="future-check" />
        </svg>
      )}
      <span className="ccus-news-index">{number}</span>
      <span className="ccus-news-caption">CCS EDU <i /> KNOWLEDGE SERIES</span>
    </div>
  );
}

export default function ArticleShowcase() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const dragRef = useRef({ x: 0, scroll: 0, moved: false });
  const pauseRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = firstGroupRef.current;
    if (!viewport || !group) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let frame = 0;
    let previous = 0;
    const speed = 24;

    const tick = (time: number) => {
      if (!previous) previous = time;
      const delta = Math.min(time - previous, 40);
      previous = time;

      const loopWidth = group.getBoundingClientRect().width;
      if (loopWidth > 0 && !pauseRef.current && !draggingRef.current) {
        viewport.scrollLeft += (speed * delta) / 1000;
        if (viewport.scrollLeft >= loopWidth) {
          viewport.scrollLeft -= loopWidth;
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    draggingRef.current = true;
    dragRef.current = {
      x: event.clientX,
      scroll: viewport.scrollLeft,
      moved: false,
    };
    viewport.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    const group = firstGroupRef.current;
    if (!viewport || !group || !draggingRef.current) return;

    const distance = event.clientX - dragRef.current.x;
    if (Math.abs(distance) > 5) dragRef.current.moved = true;

    const loopWidth = group.getBoundingClientRect().width;
    if (!loopWidth) return;

    const next = dragRef.current.scroll - distance;
    viewport.scrollLeft = ((next % loopWidth) + loopWidth) % loopWidth;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const renderCards = (duplicate = false) =>
    contents.map((item) => (
      <article
        className="ccus-news-card"
        key={`${duplicate ? "loop-" : ""}${item.number}`}
        aria-hidden={duplicate || undefined}
      >
        <EditorialVisual type={item.visual} number={item.number} />
        <div className="ccus-news-body">
          <div className="ccus-news-meta">
            <span className="ccus-news-type">BERITA</span>
            <span className="ccus-news-separator">/</span>
            <span>{item.category}</span>
            <span className="ccus-news-dot">·</span>
            <span>{item.readTime}</span>
          </div>

          <h3>{item.title}</h3>
          <p>{item.description}</p>

          <Link
            href={item.href}
            className="ccus-news-read"
            tabIndex={duplicate ? -1 : 0}
            draggable={false}
          >
            <span>Baca selengkapnya</span>
            <ArrowIcon />
          </Link>
        </div>
      </article>
    ));

  return (
    <section className="ccus-news-section" id="berita" aria-label="Berita CCUS">
      <div className="ccus-news-heading">
        <div className="ccus-news-heading-copy">
          <span className="ccus-news-kicker">KABAR &amp; PERKEMBANGAN</span>
          <h2>Berita CCS</h2>
          <p>
            Ikuti informasi terbaru seputar teknologi penangkapan,
            pemanfaatan, dan penyimpanan karbon.
          </p>
        </div>

        <Link href="/artikel" className="ccus-news-explore">
          <span>Jelajahi Berita</span>
          <span className="ccus-news-explore-icon">
            <ArrowIcon size={19} />
          </span>
        </Link>
      </div>

      <div
        className="ccus-news-viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => (pauseRef.current = true)}
        onPointerLeave={() => (pauseRef.current = false)}
        onFocus={() => (pauseRef.current = true)}
        onBlur={() => (pauseRef.current = false)}
        onClickCapture={(event) => {
          if (dragRef.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            dragRef.current.moved = false;
          }
        }}
        role="region"
        aria-label="Daftar berita CCUS, geser untuk melihat berita lainnya"
        tabIndex={0}
      >
        <div className="ccus-news-track">
          <div className="ccus-news-group" ref={firstGroupRef}>
            {renderCards()}
          </div>
          <div className="ccus-news-group" aria-hidden="true">
            {renderCards(true)}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .ccus-news-section {
          --news-ink: #153f34;
          --news-muted: #75877e;
          --news-green: #087b59;
          --news-line: #dce9df;

          width: min(1290px, calc(100% - 64px));
          max-width: 1290px;
          margin-inline: auto;
          padding: 30px 0 54px;
          box-sizing: border-box;
          color: var(--news-ink);
        }

        .ccus-news-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 28px;
          margin-bottom: 26px;
        }

        .ccus-news-heading-copy {
          min-width: 0;
          max-width: 820px;
        }

        .ccus-news-kicker {
          display: inline-block;
          margin-bottom: 12px;
          color: #11815f;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .15em;
        }

        .ccus-news-heading h2 {
          margin: 0;
          color: var(--news-ink);
          font-size: clamp(34px, 3.4vw, 46px);
          font-weight: 650;
          line-height: 1.12;
          letter-spacing: -.045em;
        }

        .ccus-news-heading-copy > p {
          max-width: 720px;
          margin: 12px 0 0;
          color: var(--news-muted);
          font-size: 15px;
          line-height: 1.65;
        }

        .ccus-news-explore {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-width: 178px;
          height: 48px;
          padding: 6px 6px 6px 17px;
          box-sizing: border-box;
          border: 1px solid #d5e8dc;
          border-radius: 999px;
          background: #f8fbf8;
          color: #075c46;
          font-size: 12px;
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 6px 18px rgba(20, 75, 55, .055);
          transition: background .2s ease, transform .2s ease, box-shadow .2s ease;
        }

        .ccus-news-explore:hover {
          transform: translateY(-2px);
          background: #eff7f1;
          box-shadow: 0 10px 22px rgba(20, 75, 55, .09);
        }

        .ccus-news-explore-icon {
          display: grid;
          flex: 0 0 34px;
          width: 34px;
          height: 34px;
          place-items: center;
          border-radius: 50%;
          background: #087b59;
          color: #fff;
          transition: transform .2s ease;
        }

        .ccus-news-explore {
  height: 48px;
  min-height: 48px;
  min-width: 178px;
  padding: 6px 6px 6px 17px;
  gap: 12px;
  box-sizing: border-box;
}

.ccus-news-explore-icon {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
}

        .ccus-news-explore:hover .ccus-news-explore-icon {
          transform: translateX(2px);
        }

        .ccus-news-viewport {
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 5px 1px 18px;
          box-sizing: border-box;
          cursor: grab;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          overscroll-behavior-x: contain;
          mask-image: linear-gradient(to right, transparent, #000 1.2%, #000 98.8%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, #000 1.2%, #000 98.8%, transparent);
        }

        .ccus-news-viewport::-webkit-scrollbar { display: none; }
        .ccus-news-viewport:active { cursor: grabbing; }
        .ccus-news-viewport:focus-visible {
          outline: 2px solid rgba(8, 123, 89, .35);
          outline-offset: 4px;
          border-radius: 14px;
        }

        .ccus-news-track {
          display: flex;
          flex-flow: row nowrap;
          align-items: stretch;
          width: max-content;
        }

        .ccus-news-group {
          display: flex;
          flex: 0 0 auto;
          flex-flow: row nowrap;
          align-items: stretch;
          gap: 18px;
          padding-right: 18px;
        }

        .ccus-news-card {
          display: flex;
          flex: 0 0 clamp(290px, 27vw, 360px);
          width: clamp(290px, 27vw, 360px);
          min-width: 0;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid var(--news-line);
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 10px 28px rgba(27, 75, 56, .055);
          transition: transform .22s ease, box-shadow .22s ease;
        }

        .ccus-news-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 34px rgba(27, 75, 56, .09);
        }

        .ccus-news-visual {
          position: relative;
          display: grid;
          flex: 0 0 164px;
          height: 164px;
          overflow: hidden;
          place-items: center;
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 105%, rgba(255,255,255,.65), transparent 58%),
            linear-gradient(135deg, #dcefe4, #b5ddcc);
        }

        .ccus-news-visual::before {
          position: absolute;
          z-index: -1;
          inset: 10px;
          border: 1px solid rgba(255,255,255,.45);
          border-radius: 14px;
          content: "";
        }

        .ccus-news-visual::after {
          position: absolute;
          z-index: -1;
          right: -54px;
          bottom: -112px;
          width: 220px;
          height: 220px;
          border: 1px solid rgba(255,255,255,.35);
          border-radius: 50%;
          box-shadow: 0 0 0 18px rgba(255,255,255,.08), 0 0 0 38px rgba(255,255,255,.05);
          content: "";
        }

        .ccus-news-visual svg {
          width: 190px;
          height: 142px;
          overflow: visible;
          filter: drop-shadow(0 7px 8px rgba(31, 93, 68, .08));
        }

        .visual-industry {
          background: radial-gradient(ellipse at 50% 105%, rgba(255,255,255,.6), transparent 58%), linear-gradient(135deg, #e2eee5, #b8d8ca);
        }
        .visual-leaf {
          background: radial-gradient(ellipse at 50% 105%, rgba(255,255,255,.65), transparent 58%), linear-gradient(135deg, #eaf1dc, #c9e0b8);
        }
        .visual-molecule {
          background: radial-gradient(ellipse at 50% 105%, rgba(255,255,255,.6), transparent 58%), linear-gradient(135deg, #dcefeb, #b5d9d0);
        }
        .visual-future {
          background: radial-gradient(ellipse at 50% 105%, rgba(255,255,255,.6), transparent 58%), linear-gradient(135deg, #e0ece8, #b8d5cb);
        }

        .ccus-news-visual .globe { fill: #4caa83; stroke: #247b61; stroke-width: 1.5; }
        .ccus-news-visual .orbit { fill: none; stroke: rgba(255,255,255,.82); stroke-width: 1.3; stroke-dasharray: 4 5; }
        .visual-earth svg path:not(.orbit) { fill: none; stroke: #e7fff0; stroke-width: 1.6; stroke-linecap: round; }
        .ccus-news-visual .building { fill: #5b8977; stroke: #356c58; stroke-width: 2; }
        .ccus-news-visual .chimney { fill: #edf5e8; stroke: #568d77; stroke-width: 2; }
        .ccus-news-visual .smoke { fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; }
        .ccus-news-visual .window { fill: none; stroke: #d9f1e3; stroke-width: 3; stroke-linecap: round; }
        .ccus-news-visual .ground { fill: none; stroke: rgba(34,105,77,.55); stroke-width: 2; stroke-linecap: round; }
        .ccus-news-visual .stem, .ccus-news-visual .vein { fill: none; stroke: #397c55; stroke-width: 3; stroke-linecap: round; }
        .ccus-news-visual .leaf-one { fill: #7fbf65; stroke: #4d9855; stroke-width: 1.5; }
        .ccus-news-visual .leaf-two { fill: #a4d66e; stroke: #5d9c50; stroke-width: 1.5; }
        .ccus-news-visual .molecule-line { fill: none; stroke: #418f7b; stroke-width: 5; stroke-linecap: round; }
        .ccus-news-visual .node { stroke: rgba(255,255,255,.85); stroke-width: 2; }
        .ccus-news-visual .node-a, .ccus-news-visual .node-d { fill: #4b9f83; }
        .ccus-news-visual .node-b, .ccus-news-visual .node-e { fill: #8acb9c; }
        .ccus-news-visual .node-c { fill: #6baeb0; }
        .ccus-news-visual .future-orbit { fill: none; stroke: #559a84; stroke-width: 2; stroke-dasharray: 5 5; }
        .ccus-news-visual .future-core { fill: #6bb48c; stroke: #3c8a6b; stroke-width: 2; }
        .ccus-news-visual .future-rays { fill: none; stroke: #57947c; stroke-width: 3; stroke-linecap: round; }
        .ccus-news-visual .future-check { fill: none; stroke: #fff; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }

        .ccus-news-index {
          position: absolute;
          top: 14px;
          right: 17px;
          color: rgba(18,75,55,.68);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .12em;
        }

        .ccus-news-caption {
          position: absolute;
          bottom: 13px;
          left: 17px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: rgba(18,75,55,.62);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: .14em;
        }

        .ccus-news-caption i {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: currentColor;
        }

        .ccus-news-body {
          display: flex;
          min-height: 224px;
          flex: 1;
          flex-direction: column;
          align-items: flex-start;
          padding: 19px 21px 20px;
          box-sizing: border-box;
        }

        .ccus-news-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
          color: #82948a;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: .035em;
        }

        .ccus-news-type {
          color: #087b59;
          font-weight: 900;
          letter-spacing: .08em;
        }

        .ccus-news-separator, .ccus-news-dot { color: #a4b8ad; }

        .ccus-news-card h3 {
          margin: 13px 0 7px;
          color: var(--news-ink);
          font-size: 18px;
          font-weight: 650;
          line-height: 1.38;
          letter-spacing: -.025em;
        }

        .ccus-news-body > p {
          margin: 0;
          color: #7b8982;
          font-size: 12px;
          line-height: 1.6;
        }

        .ccus-news-read {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          width: fit-content;
          margin-top: auto;
          padding-top: 17px;
          color: #087b59;
          font-size: 11px;
          font-weight: 750;
          line-height: 1;
          text-decoration: none;
          transition: gap .18s ease, color .18s ease;
        }

        .ccus-news-read svg {
          display: block;
          width: 15px;
          height: 15px;
          flex: 0 0 15px;
        }

        .ccus-news-read:hover { gap: 11px; color: #06694c; }

        .ccus-news-explore:focus-visible, .ccus-news-read:focus-visible {
          outline: 3px solid rgba(8,123,89,.35);
          outline-offset: 4px;
        }

        html.dark .ccus-news-card, [data-theme="dark"] .ccus-news-card {
          background: #14251f;
          border-color: #29463a;
        }
        html.dark .ccus-news-heading h2, html.dark .ccus-news-card h3,
        [data-theme="dark"] .ccus-news-heading h2, [data-theme="dark"] .ccus-news-card h3 {
          color: #e4f1e9;
        }
        html.dark .ccus-news-heading-copy > p, html.dark .ccus-news-body > p,
        [data-theme="dark"] .ccus-news-heading-copy > p, [data-theme="dark"] .ccus-news-body > p {
          color: #a7bcb0;
        }
        html.dark .ccus-news-explore, [data-theme="dark"] .ccus-news-explore {
          background: #1b382d;
          border-color: #355c49;
          color: #d8eee1;
        }

        @media (max-width: 900px) {
          .ccus-news-card { flex-basis: 330px; width: 330px; }
        }

        @media (max-width: 700px) {
          .ccus-news-section { padding: 26px 20px 42px; }
          .ccus-news-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 17px;
            margin-bottom: 20px;
          }
          .ccus-news-heading h2 { font-size: 32px; }
          .ccus-news-heading-copy > p { font-size: 14px; }
          .ccus-news-card { flex-basis: min(84vw, 330px); width: min(84vw, 330px); }
          .ccus-news-body { min-height: 215px; padding: 18px 19px 19px; }
          .ccus-news-visual { height: 154px; flex-basis: 154px; }
          .ccus-news-visual svg { width: 180px; height: 134px; }
          .ccus-news-group { gap: 14px; padding-right: 14px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ccus-news-card, .ccus-news-explore, .ccus-news-explore-icon, .ccus-news-read {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
