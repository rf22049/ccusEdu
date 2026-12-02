
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import {
    articles,
    formatArticleDate
} from "../articles";

import "../../styles/article-detail.css";

type ArticleDetailProps =
{
    params: Promise<{
        id: string;
    }>;
};

function HorizontalArrow()
{
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4.5 12H19.5M13 5.5L19.5 12L13 18.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function generateStaticParams()
{
    return articles.map((article) => ({
        id: String(article.id)
    }));
}

export async function generateMetadata(
    { params }: ArticleDetailProps
): Promise<Metadata>
{
    const { id } = await params;

    const article = articles.find(
        (item) => item.id === Number(id)
    );

    if (!article)
    {
        return {
            title: "Artikel Tidak Ditemukan | CCS"
        };
    }

    return {
        title: `${article.title} | CCS`,
        description: article.excerpt
    };
}

export default async function ArticleDetailPage(
    { params }: ArticleDetailProps
)
{
    const { id } = await params;

    const article = articles.find(
        (item) => item.id === Number(id)
    );

    if (!article)
    {
        notFound();
    }

    const sameCategoryArticles = articles.filter(
        (item) =>
            item.id !== article.id &&
            item.category === article.category
    );

    const otherArticles = articles.filter(
        (item) =>
            item.id !== article.id &&
            !sameCategoryArticles.some(
                (related) => related.id === item.id
            )
    );

    const displayedRelatedArticles = [
        ...sameCategoryArticles,
        ...otherArticles
    ].slice(0, 3);

    return (
        <main className="articleDetailPage">

            {/* ARTICLE HEADER */}
            <section className="detailHeader">
                <div className="detailContainer">

                    <div className="detailMeta">

                        <span className="detailCategory">
                            {article.category}
                        </span>

                        <span className="detailMetaDot" />

                        <span>
                            {formatArticleDate(article.date)}
                        </span>

                    </div>

                    <h1 className="detailTitle">
                        {article.title}
                    </h1>

                    <p className="detailExcerpt">
                        {article.excerpt}
                    </p>

                </div>
            </section>

            {/* ARTICLE COVER */}
            <section className="detailCoverSection">
                <div className="detailCover">

                    <Image
                        src={article.image}
                        alt={article.title}
                        fill
                        priority
                        sizes="(max-width: 900px) 100vw, 1200px"
                    />

                    <span className="detailCoverLabel">
                        CCS <span /> INSIGHT
                    </span>

                </div>
            </section>

            {/* ARTICLE CONTENT */}
            <section className="detailBodySection">
                <div className="detailContainer">

                    <div className="detailLayout">

                        {/* ARTICLE CONTENTS */}
                        <aside className="detailSidebar">

                            <div className="detailSidebarHeader">

                                <span className="detailSidebarOverline">
                                    ARTICLE GUIDE
                                </span>

                                <strong>
                                    Dalam artikel ini
                                </strong>

                                <span className="detailSidebarCount">
                                    {String(article.sections.length).padStart(2, "0")} BAGIAN
                                </span>

                            </div>

                            <nav aria-label="Daftar isi artikel">

                                {article.sections.map((section, index) => (
                                    <a
                                        key={section.heading}
                                        href={`#section-${index + 1}`}
                                        className="detailSidebarLink"
                                    >
                                        <span className="detailSidebarNumber">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="detailSidebarText">
                                            {section.heading}
                                        </span>

                                        <span className="detailSidebarIndicator" />
                                    </a>
                                ))}

                            </nav>

                        </aside>

                        {/* MAIN ARTICLE */}
                        <article className="detailContent">

                            <div className="detailIntroduction">

                                <span className="detailIntroductionAccent" />

                                <p>
                                    {article.excerpt}
                                </p>

                            </div>

                            {article.sections.map((section, index) => (
                                <section
                                    key={section.heading}
                                    className="detailSection"
                                    id={`section-${index + 1}`}
                                >
                                    <span className="detailSectionNumber">
                                        BAGIAN {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <h2>
                                        {section.heading}
                                    </h2>

                                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                                        <p key={paragraphIndex}>
                                            {paragraph}
                                        </p>
                                    ))}

                                    {section.points && (
                                        <ul>
                                            {section.points.map((point, pointIndex) => (
                                                <li key={pointIndex}>
                                                    {point}
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                </section>
                            ))}

                            {/* ARTICLE ENDING */}
                            <div className="detailEnd">

                                <span className="detailEndIcon">
                                    CCS
                                </span>

                                <div>

                                    <strong>
                                        Terus jelajahi pengetahuan CCS.
                                    </strong>

                                    <p>
                                        Temukan pembahasan lainnya dan
                                        perluas pemahamanmu mengenai
                                        teknologi rendah karbon.
                                    </p>

                                </div>

                            </div>

                        </article>

                    </div>

                </div>
            </section>

            {/* RELATED ARTICLES */}
            <section className="relatedSection">
                <div className="detailContainer">

                    <div className="relatedHeading">

                        <div>

                            <span className="relatedEyebrow">
                                LANJUTKAN MEMBACA
                            </span>

                            <h2>
                                Artikel lainnya.
                            </h2>

                            <p>
                                Temukan wawasan baru dari berbagai
                                topik seputar teknologi CCS.
                            </p>

                        </div>

                        <Link
                            href="/artikel"
                            className="relatedAllButton"
                        >
                            <span>
                                Lihat semua artikel
                            </span>

                            <span className="relatedAllArrow">
                                <HorizontalArrow />
                            </span>
                        </Link>

                    </div>

                    <div className="relatedGrid">

                        {displayedRelatedArticles.map((relatedArticle, index) => (
                            <Link
                                key={relatedArticle.id}
                                href={`/artikel/${relatedArticle.id}`}
                                className="relatedCard"
                            >
                                <div className="relatedImage">

                                    <Image
                                        src={relatedArticle.image}
                                        alt={relatedArticle.title}
                                        fill
                                        sizes="(max-width: 700px) 100vw, 33vw"
                                    />

                                    <span className="relatedImageNumber">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                </div>

                                <div className="relatedContent">

                                    <span className="relatedCategory">
                                        {relatedArticle.category}
                                    </span>

                                    <h3>
                                        {relatedArticle.title}
                                    </h3>

                                    <span className="relatedRead">

                                        <span>
                                            Baca artikel
                                        </span>

                                        <span className="relatedReadArrow">
                                            <HorizontalArrow />
                                        </span>

                                    </span>

                                </div>

                            </Link>
                        ))}

                    </div>

                </div>
            </section>

        </main>
    );
}
