
export default function LessonLoading()
{
    return (
        <main
            className="lesson-page lesson-loading-page"
            aria-busy="true"
            aria-label="Memuat materi pembelajaran"
        >
            <div className="container lesson-breadcrumb">
                <span className="lesson-skeleton lesson-skeleton-crumb" />
                <span className="lesson-skeleton lesson-skeleton-crumb short" />
            </div>

            <section className="container lesson-hero lesson-loading-hero">
                <div className="lesson-loading-copy">
                    <span className="lesson-skeleton lesson-skeleton-kicker" />

                    <span className="lesson-skeleton lesson-skeleton-title" />

                    <span className="lesson-skeleton lesson-skeleton-description" />
                    <span className="lesson-skeleton lesson-skeleton-description short" />

                    <div className="lesson-loading-meta">
                        <span className="lesson-skeleton lesson-skeleton-meta" />
                        <span className="lesson-skeleton lesson-skeleton-meta" />
                    </div>
                </div>

                <div className="lesson-loading-art">
                    <span className="lesson-skeleton lesson-skeleton-illustration" />
                </div>
            </section>

            <section className="container lesson-workspace">
                <aside className="lesson-sidebar lesson-loading-sidebar">
                    <div className="lesson-sidebar-heading">
                        <div className="lesson-sidebar-heading-copy">
                            <span className="lesson-skeleton lesson-skeleton-label" />
                            <span className="lesson-skeleton lesson-skeleton-heading" />
                        </div>
                    </div>

                    <div className="lesson-toc">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                className="lesson-loading-toc-item"
                                key={item}
                            >
                                <span className="lesson-skeleton lesson-skeleton-index" />
                                <span className="lesson-skeleton lesson-skeleton-toc-title" />
                            </div>
                        ))}
                    </div>

                    <div className="lesson-sidebar-footer">
                        <span className="lesson-skeleton lesson-skeleton-progress-label" />

                        <span className="lesson-skeleton lesson-skeleton-progress-value" />

                        <span className="lesson-skeleton lesson-skeleton-progress-track" />

                        <span className="lesson-skeleton lesson-skeleton-progress-caption" />
                    </div>
                </aside>

                <div className="lesson-content-card lesson-loading-content">
                    <div className="lesson-content-top">
                        <span className="lesson-skeleton lesson-skeleton-slide-count" />

                        <div className="lesson-loading-buttons">
                            <span className="lesson-skeleton lesson-skeleton-button" />
                            <span className="lesson-skeleton lesson-skeleton-button next" />
                        </div>
                    </div>

                    <div className="lesson-loading-slide">
                        <span className="lesson-skeleton lesson-skeleton-kicker" />

                        <span className="lesson-skeleton lesson-skeleton-slide-title" />

                        <span className="lesson-skeleton lesson-skeleton-text" />
                        <span className="lesson-skeleton lesson-skeleton-text" />
                        <span className="lesson-skeleton lesson-skeleton-text short" />

                        <span className="lesson-skeleton lesson-skeleton-takeaway" />
                    </div>
                </div>
            </section>
        </main>
    );
}
