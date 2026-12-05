import Link from "next/link";

type GameEmbedProps = {
  title: string;
  kicker: string;
  src: string;
};

export default function GameEmbed({ title, kicker, src }: GameEmbedProps) {
  return (
    <main className="game-embed-page">
      <div className="game-embed-shell">
        <div className="game-embed-toolbar">
          <Link className="game-embed-back" href="/permainan">
            <span aria-hidden="true">←</span> Semua permainan
          </Link>
          <div>
            <span className="game-embed-kicker">{kicker}</span>
            <h1>{title}</h1>
          </div>
        </div>
        <div className="game-embed-frame">
          <iframe
            src={src}
            title={title}
            allow="autoplay"
            allowFullScreen
          />
        </div>
      </div>
    </main>
  );
}
