import Image from "next/image";
import Link from "next/link";

export default function SiteFooter()
{
    return (
        <footer className="site-footer" id="tentang">
            <div className="footer-decoration" aria-hidden="true">
                <span />
                <span />
            </div>

            <div className="container footer-content">
                <div className="footer-brand">
                    <Link
                        className="brand brand-light"
                        href="/#beranda"
                    >
                        <span className="brand-mark">
                            <Image
                                src="/images/logo_ccs.png"
                                alt="Logo CCUS Edu"
                                width={48}
                                height={48}
                            />
                        </span>

                        <span className="brand-copy">
                            <strong>CCUS Edu</strong>
                            <small>Jelajahi · Pelajari · Temukan</small>
                        </span>
                    </Link>

                    <p>
                        Wadah pembelajaran interaktif untuk mengenal teknologi penangkapan, pemanfaatan, dan penyimpanan karbon demi masa depan yang lebih berkelanjutan.
                    </p>

                    <span className="footer-tagline">
                        Pengetahuan Hari Ini, Bumi Lestari Esok Hari
                        <span>🌱</span>
                    </span>
                </div>

                <div className="footer-column">
                    <strong>Jelajahi</strong>

                    <Link href="/belajar-ccs">
                        Belajar CCS
                    </Link>

                    <Link href="/materi-modul">
                        Materi &amp; Modul
                    </Link>

                    <Link href="/#ccs-global">
                        CCS di Dunia
                    </Link>
                </div>

                <div className="footer-column">
                    <strong>Lainnya</strong>

                    <Link href="/uji-pemahaman">
                        Uji Pemahaman
                    </Link>

                    <Link href="/#game">
                        Game &amp; Kuis
                    </Link>

                    <Link href="/tentang-kami">
                        Tentang Kami
                    </Link>

                    <a href="mailto:ccusedu@universitaspertamina.ac.id">
                        Kontak &amp; Aspirasi
                    </a>
                </div>

                <div className="footer-column social-column">
                    <strong>Ikuti Kami</strong>

                    <p>
                        Temukan informasi dan perkembangan terbaru
                        dari CCUS Edu.
                    </p>

                    <span className="footer-social-status">
                        MEDIA SOSIAL SEGERA HADIR
                    </span>
                </div>
            </div>

            <div className="container footer-bottom">
                <span>
                    © 2026 CCUS Edu. All rights reserved.
                </span>

                <span>
                    Explore · Learn · Discover
                </span>

                <Link
                    className="footer-admin-link"
                    href="/admin"
                    aria-label="Buka pengelola konten"
                >
                    Admin
                </Link>
            </div>
        </footer>
    );
}