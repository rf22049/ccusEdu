import "../../styles/article-detail.css";

export default function ArticleLoading() {
  return (
    <main className="articleDetailPage" aria-busy="true">
      <section className="detailBodySection">
        <div className="detailContainer">
          <p>Memuat berita...</p>
        </div>
      </section>
    </main>
  );
}
