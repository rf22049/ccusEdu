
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

            {/* MAIN FOOTER NAVIGATION */}
            <div className="container footer-content">

                {/* EXPLORE */}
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

                    <Link href="/artikel">
                        Berita
                    </Link>

                </div>

                {/* MORE */}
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

                </div>
 
                {/* CONTACT */}
                <div className="footer-column footer-contact-column">

                    <strong>Ikuti Kami</strong>

                    <div className="footer-contact-list">

                        {/* EMAIL */}
                        <div className="footer-contact-item">

                            <span className="footer-contact-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="2.5"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />
                                    <path
                                        d="M4 7L12 13L20 7"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>

                            <a href="mailto:ccusedu@universitaspertamina.ac.id">
                                ccusedu@universitaspertamina.ac.id
                            </a>

                        </div>

                        {/* ADDRESS */}
                        <div className="footer-contact-item">

                            <span className="footer-contact-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M19 10C19 15.2 12 21 12 21S5 15.2 5 10A7 7 0 1 1 19 10Z"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <circle
                                        cx="12"
                                        cy="10"
                                        r="2.3"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />
                                </svg>
                            </span>

                            <a
                                href="https://www.google.com/maps/search/?api=1&query=Universitas+Pertamina+Jl.+Teuku+Nyak+Arief+Simprug+Jakarta"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Jl. Teuku Nyak Arief, Simprug,
                                Kebayoran Lama, Jakarta 12220
                            </a>

                        </div>

                        {/* PHONE */}
                        <div className="footer-contact-item">

                            <span className="footer-contact-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M7.2 3.5L10 7.1L8.2 9.2C9.3 11.4 11 13.1 13.2 14.2L15.3 12.4L18.9 15.2L18 18.4C17.8 19.3 17 19.9 16.1 19.8C9.4 19.1 4.9 14.6 4.2 7.9C4.1 7 4.7 6.2 5.6 6L7.2 3.5Z"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </span>

                            <span className="footer-contact-values">

                                <a href="tel:+622150857540">
                                    (021) 5085 7540
                                </a>

                                <a href="tel:+6281211499919">
                                    +62 812-1149-9919
                                </a>

                            </span>

                        </div>

                    </div>

                </div>
                
            </div>

            {/* INSTITUTIONAL LOGOS */}
            <div className="footer-logo-wrap">

                <div
                    className="footer-logo-strip"
                    role="group"
                    aria-label="Identitas dan mitra CCS Edu"
                >

                    {/* 01 — CCS EDU */}
                    <span className="footer-logo-item footer-logo-ccusedu">
                        <Image
                            src="/images/CCS_Logo.png"
                            alt="CCS Edu"
                            width={190}
                            height={90}
                        />
                    </span>

                    {/* 02 — CCS */}
                    <span className="footer-logo-item footer-logo-ccs">
                        <Image
                            src="/images/logo_ccs.png"
                            alt="Logo CCS"
                            width={85}
                            height={85}
                        />
                    </span>

                    {/* 03 — UNIVERSITAS PERTAMINA */}
                    <span className="footer-logo-item footer-logo-uper">
                        <Image
                            src="/images/Logo_Uper.webp"
                            alt="Universitas Pertamina"
                            width={120}
                            height={90}
                        />
                    </span>

                    {/* 04 — DEKADE */}
                    <span className="footer-logo-item footer-logo-dekade">
                        <Image
                            src="/images/Logo_Dekade.png"
                            alt="Logo Periode Dekade"
                            width={150}
                            height={90}
                        />
                    </span>

                    {/* 05 — DIKTISAINTEK */}
                    <span className="footer-logo-item footer-logo-dikti">
                        <Image
                            src="/images/logo_dikti.png"
                            alt="Diktisaintek Berdampak"
                            width={180}
                            height={90}
                        />
                    </span>

                </div>

            </div>

            {/* COPYRIGHT & ADMIN */}
            <div className="container footer-bottom">

                <span>
                    © 2026 CCUS Edu. All rights reserved.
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
