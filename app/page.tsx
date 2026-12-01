import SiteFooter from "@/components/site-footer";
import HeroVideoBackground from "@/components/HeroVideoBackground";
import CCSScrollJourney from "@/components/CCSScrollJourney";
import HomepageGamePreview from "@/components/HomepageGamePreview";
import HomepageExploreGrid from "@/components/HomepageExploreGrid";
import ArticleShowcase from "@/components/ArticleShowcase";

export default function Home()
{
    return (
        <>
            <main id="beranda" className="ccus-homepage">

                {/* 01 — HERO */}
                <HeroVideoBackground />

                {/* 02 — CARBON JOURNEY */}
                <CCSScrollJourney />

                {/* 03 — GAME PREVIEW */}
                <HomepageGamePreview />

                {/* 04 — JELAJAHI DUNIA CCS */}
                <HomepageExploreGrid />

                {/* 05 — BERITA CCS */}
                <section
                    className="ccus-home-news"
                    id="artikel"
                    aria-label="Informasi dan berita CCS"
                >
                    <ArticleShowcase />
                </section>
            </main>
            <SiteFooter />
        </>
    );
}