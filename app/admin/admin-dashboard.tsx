"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import SiteSelect from "@/components/site-select";
import AdminGameCatalog from "@/components/admin-game-catalog";
import AdminCertificatesPanel from "@/components/admin-certificates-panel";
import {
  isAdminAnalyticsSummary,
  type AdminAnalyticsSummary,
} from "@/lib/analytics";
import { deleteResourceFile, getResourceFile, saveResourceFile } from "@/lib/resource-files";
import {
  type QuizQuestion,
  type ResourceCategory,
  type ResourceFormat,
  type SiteContent,
  getDefaultSiteContent,
} from "@/lib/site-content";
import type { Article, ArticleSection } from "@/lib/news-content";
import {
  resetSiteContent,
  saveSiteContent,
  useSiteContent,
  useSiteContentLoaded,
} from "@/lib/use-site-content";

type AdminView = "ringkasan" | "konten" | "berita" | "soal" | "hasil" | "permainan" | "sertifikat";

const ADMIN_VIEWS: { id: AdminView; label: string }[] = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "konten", label: "Kelola Konten" },
  { id: "berita", label: "Kelola Berita" },
  { id: "soal", label: "Bank Soal" },
  { id: "hasil", label: "Hasil Uji" },
  { id: "permainan", label: "Permainan" },
  { id: "sertifikat", label: "Sertifikat" },
];

const ADMIN_VIEW_CONTENT: Record<AdminView, { kicker: string; title: string; description: string }> = {
  ringkasan: {
    kicker: "PANEL ADMINISTRATOR",
    title: "Aktivitas Belajar & Retensi Pelajar",
    description: "Pantau perkembangan konten, tingkat penyelesaian, dan unduhan materi.",
  },
  konten: {
    kicker: "EDITOR KONTEN",
    title: "Kelola Konten & Pantau Belajar CCUS Edu",
    description: "Edit materi pembelajaran, tambahkan gambar dan video, serta kelola file unduhan.",
  },
  berita: {
    kicker: "EDITOR BERITA",
    title: "Kelola Berita Situs",
    description: "Edit artikel yang tampil di halaman Berita dan bagian berita di beranda.",
  },
  soal: {
    kicker: "BANK SOAL",
    title: "Kelola Soal Pilihan Ganda CCUS",
    description: "Tambah, edit, dan periksa soal pilihan ganda serta pembahasan.",
  },
  hasil: {
    kicker: "HASIL PEMAHAMAN",
    title: "Analitik Uji Pemahaman & Bank Soal",
    description: "Ringkasan hasil pengerjaan, tingkat kemahiran, dan soal dengan skor terendah.",
  },
  permainan: {
    kicker: "KATALOG PERMAINAN",
    title: "Kelola Permainan",
    description: "Atur kartu permainan, urutan, ilustrasi, tautan, dan ketersediaan di situs.",
  },
  sertifikat: {
    kicker: "SERTIFIKAT EVALUASI",
    title: "Kelola Sertifikat",
    description: "Telusuri sertifikat yang diterbitkan dan kelola desain sertifikat untuk unduhan berikutnya.",
  },
};

const EMPTY_ANALYTICS: AdminAnalyticsSummary = {
  totalPageViews: 0,
  totalVisitors: 0,
  activeVisitors: 0,
  activeSessions: 0,
  durationCount: 0,
  averageDuration: 0,
  retainedVisitors: 0,
  retentionRate: 0,
  quizCount: 0,
  evaluationCount: 0,
  averageScore: 0,
  topPages: [],
  questionPerformance: [],
  downloadsBySlug: {},
  quizHistory: [],
  lessonProgress: {},
};

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v15h4.5A2.5 2.5 0 0 1 20 20.5z" /></>,
    quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9a2.4 2.4 0 1 1 3.8 2c-1.1.7-1.5 1.2-1.5 2.3" /><circle cx="12" cy="16.5" r=".7" fill="currentColor" /></>,
    chart: <><path d="M5 20V10m7 10V4m7 16v-7" /><path d="M3 20h18" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.5-3.5 2.3-5.3 5.5-5.3s5 1.8 5.5 5.3" /><circle cx="17" cy="9" r="2" /><path d="M15.5 14c3 0 4.7 1.7 5 4.7" /></>,
    download: <><path d="M12 3v12m0 0 5-5m-5 5-5-5" /><path d="M5 21h14" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  };
  return <svg className="admin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function getManagedMediaSlugs(content: SiteContent) {
  const slugs = new Set<string>();
  const addResourcePath = (path: string) => {
    const match = /^\/api\/resources\/([^/?]+)(?:\?|$)/.exec(path);
    if (match && /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(match[1])) {
      slugs.add(match[1]);
    }
  };
  content.lessons.forEach((lesson) => {
    lesson.slides.forEach((slide) => {
      if (slide.imageFileSlug) slugs.add(slide.imageFileSlug);
      if (slide.videoFileSlug) slugs.add(slide.videoFileSlug);
    });
  });
  content.news.forEach((article) => addResourcePath(article.image));
  content.games.forEach((game) => {
    if (game.image) addResourcePath(game.image);
  });
  return slugs;
}

export default function AdminDashboard({ username }: { username: string }) {
  return (
    <Suspense fallback={<main className="admin-page"><div className="container admin-shell" /></main>}>
      <AdminDashboardContent username={username} />
    </Suspense>
  );
}

function AdminDashboardContent({ username }: { username: string }) {
  const liveContent = useSiteContent();
  const isContentLoaded = useSiteContentLoaded();
  const [draftContent, setDraftContent] = useState<SiteContent | null>(null);
  const content = draftContent ?? liveContent;
  function setContent(update: React.SetStateAction<SiteContent>) {
    setDraftContent((current) => (
      typeof update === "function" ? update(current ?? liveContent) : update
    ));
  }
  const router = useRouter();
  const [analyticsSummary, setAnalyticsSummary] = useState<AdminAnalyticsSummary | null>(null);
  const [analyticsError, setAnalyticsError] = useState("");
  const searchParams = useSearchParams();
  useEffect(() => {
    let cancelled = false;
    async function loadAnalytics() {
      try {
        const response = await fetch("/api/admin/analytics", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!response.ok) {
          throw new Error(`Analitik global gagal dimuat (HTTP ${response.status}).`);
        }
        const result: unknown = await response.json();
        if (!isAdminAnalyticsSummary(result)) {
          throw new Error("Respons analitik global tidak valid.");
        }
        if (!cancelled) {
          setAnalyticsSummary(result);
          setAnalyticsError("");
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Analitik admin tidak dapat dimuat.", error);
          setAnalyticsError(error instanceof Error ? error.message : "Analitik global gagal dimuat.");
        }
      }
    }

    void loadAnalytics();
    const timer = window.setInterval(() => void loadAnalytics(), 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [router]);

  const summary = analyticsSummary ?? EMPTY_ANALYTICS;
  const quizResults = summary.quizHistory;
  const averageScore = summary.averageScore;
  const viewParam = searchParams.get("view");
  const view: AdminView = viewParam === "konten"
    || viewParam === "berita"
    || viewParam === "soal"
    || viewParam === "hasil"
    || viewParam === "permainan"
    || viewParam === "sertifikat"
    || viewParam === "ringkasan"
    ? viewParam
    : "ringkasan";
  const setView = (nextView: AdminView) => router.push(`/admin?view=${nextView}`);
  const editorSection: "lessons" | "resources" = searchParams.get("section") === "resources" ? "resources" : "lessons";
  const setEditorSection = (section: "lessons" | "resources", slug?: string) => {
    const items = section === "resources" ? content.resources : content.lessons;
    const params = new URLSearchParams({ view: "konten", section });
    const targetSlug = slug ?? items[0]?.slug;
    if (targetSlug) params.set("item", targetSlug);
    router.push(`/admin?${params.toString()}`);
  };
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState(0);
  const [questionCategory, setQuestionCategory] = useState("all");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [resultsCategory, setResultsCategory] = useState("all");
  const [status, setStatus] = useState("");
  const [storedFileNames, setStoredFileNames] = useState<Record<string, string>>({});

  async function save() {
    try {
      const previousMediaSlugs = getManagedMediaSlugs(liveContent);
      const retainedMediaSlugs = getManagedMediaSlugs(content);
      await saveSiteContent(content);
      setDraftContent(null);
      const removedMediaSlugs = Array.from(previousMediaSlugs)
        .filter((slug) => !retainedMediaSlugs.has(slug));
      const cleanupResults = await Promise.allSettled(
        removedMediaSlugs.map((slug) => deleteResourceFile(slug)),
      );
      const cleanupFailed = cleanupResults.some((result) => result.status === "rejected");
      setStatus(cleanupFailed
        ? "Perubahan tersimpan, tetapi sebagian berkas media lama gagal dihapus."
        : "Perubahan berhasil disimpan.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Perubahan gagal disimpan.");
    }
  }

  async function reset() {
    if (!window.confirm("Kembalikan semua konten ke pengaturan bawaan?")) return;
    try {
      const previousMediaSlugs = getManagedMediaSlugs(content);
      const defaultMediaSlugs = getManagedMediaSlugs(getDefaultSiteContent());
      await resetSiteContent();
      setDraftContent(null);
      const cleanupResults = await Promise.allSettled(
        Array.from(previousMediaSlugs)
          .filter((slug) => !defaultMediaSlugs.has(slug))
          .map((slug) => deleteResourceFile(slug)),
      );
      setStatus(cleanupResults.some((result) => result.status === "rejected")
        ? "Konten bawaan dipulihkan, tetapi sebagian berkas media lama gagal dihapus."
        : "Konten bawaan berhasil dipulihkan.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Konten bawaan gagal dipulihkan.");
    }
  }

  async function signOut() {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error(`Keluar gagal (HTTP ${response.status}).`);
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Sesi admin tidak dapat diakhiri.");
    }
  }

  const lessons = content.lessons;
  const resources = content.resources;
  const questions = content.questions;
  const selectedSummaryLesson = lessons.find(
    (lesson) => lesson.slug === searchParams.get("lesson"),
  ) ?? lessons[0];
  const selectedSummaryProgress = selectedSummaryLesson
    ? summary.lessonProgress[selectedSummaryLesson.slug]
    : undefined;
  function selectSummaryLesson(slug: string) {
    router.push(`/admin?view=ringkasan&lesson=${encodeURIComponent(slug)}`);
  }
  const sectionItems = editorSection === "resources" ? resources : lessons;
  const selectedSlug = searchParams.get("item");
  const selectedItemIndex = sectionItems.findIndex((item) => item.slug === selectedSlug);
  const selectedIndex = selectedItemIndex >= 0 ? selectedItemIndex : 0;
  const questionCategories = content.questionCategories;
  const categoryLabels = new Map(questionCategories.map((category) => [category.id, category.name]));
  const lessonIndex = Math.min(selectedIndex, lessons.length - 1);
  const activeLesson = lessons[Math.max(0, lessonIndex)];
  const activeSlideIndex = activeLesson?.slides.length
    ? Math.min(selectedSlide, activeLesson.slides.length - 1)
    : 0;
  const resourceIndex = Math.min(selectedIndex, resources.length - 1);
  const activeResource = resources[Math.max(0, resourceIndex)];
  const activeNews = content.news.find((article) => article.id === Number(selectedSlug))
    ?? content.news[0];
  const activeNewsIndex = activeNews
    ? content.news.findIndex((article) => article.id === activeNews.id)
    : -1;
  const activeResourceSlug = activeResource?.slug;
  const storedFileName = editorSection === "resources" && activeResourceSlug
    ? storedFileNames[activeResourceSlug] ?? ""
    : "";
  const filteredQuestions = questionCategory === "all"
    ? questions
    : questions.filter((question) => question.category === questionCategory);
  const preferredQuestion = questions[selectedQuestion];
  const preferredQuestionIndex = preferredQuestion ? filteredQuestions.indexOf(preferredQuestion) : -1;
  const questionIndex = preferredQuestionIndex >= 0
    ? questions.indexOf(preferredQuestion)
    : filteredQuestions.length
      ? questions.indexOf(filteredQuestions[0])
      : -1;
  const activeQuestion = questions[questionIndex];
  const progressValues = lessons.map((lesson) => summary.lessonProgress[lesson.slug]?.percent ?? 0);
  const topPages = summary.topPages.map((page) => [page.path, page.visits] as const);
  const questionResults = new Map(summary.questionPerformance.map((result) => [
    result.question,
    { correct: result.correct, total: result.attempts },
  ]));
  const questionPerformance = questions
    .map((question, index) => {
      const result = questionResults.get(question.question) ?? { correct: 0, total: 0 };
      return {
        question,
        index,
        correctRate: result.total ? Math.round((result.correct / result.total) * 100) : null,
        attempts: result.total,
      };
    })
    .sort((first, second) => (first.correctRate ?? 101) - (second.correctRate ?? 101));
  const visibleQuestionPerformance = resultsCategory === "all"
    ? questionPerformance
    : questionPerformance.filter(({ question }) => question.category === resultsCategory);
  const completedLessons = lessons.filter(
    (lesson) => (summary.lessonProgress[lesson.slug]?.completedUsers ?? 0) > 0,
  ).length;
  const averageProgress = lessons.length
    ? Math.round(progressValues.reduce((total, value) => total + value, 0) / lessons.length)
    : 0;

  function showNextFilteredQuestion() {
    if (!activeQuestion || filteredQuestions.length === 0) return;
    const activeFilteredIndex = filteredQuestions.indexOf(activeQuestion);
    const nextQuestion = filteredQuestions[(activeFilteredIndex + 1) % filteredQuestions.length];
    setSelectedQuestion(questions.indexOf(nextQuestion));
  }

  function addQuestion() {
    const question: QuizQuestion = {
      category: questionCategory === "all"
        ? questionCategories[0]?.id ?? "basics"
        : questionCategory,
      question: "Pertanyaan baru",
      options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
      correctIndex: 0,
      explanation: "Tambahkan pembahasan untuk pertanyaan ini.",
    };
    setContent((current) => ({ ...current, questions: [...current.questions, question] }));
    setSelectedQuestion(questions.length);
    setStatus("Soal baru ditambahkan. Lengkapi lalu simpan perubahan.");
  }

  function addQuestionCategory() {
    const name = newCategoryName.trim();
    if (!name) {
      setStatus("Isi nama kategori terlebih dahulu.");
      return;
    }
    const existing = questionCategories.find((category) => category.name.toLocaleLowerCase("id") === name.toLocaleLowerCase("id"));
    if (existing) {
      setQuestionCategory(existing.id);
      setStatus("Kategori dengan nama tersebut sudah ada.");
      return;
    }
    const id = `custom-${window.crypto.randomUUID()}`;
    setContent((current) => ({
      ...current,
      questionCategories: [...current.questionCategories, { id, name }],
    }));
    setQuestionCategory(id);
    setNewCategoryName("");
    setStatus(`Kategori "${name}" berhasil dibuat. Tambahkan soal ke kategori ini.`);
  }

  function updateActiveNews(patch: Partial<Article>) {
      if (!activeNews) return;
      setContent((current) => ({
        ...current,
        news: current.news.map((article) => (
          article.id === activeNews.id
            ? { ...article, ...patch }
            : patch.featured ? { ...article, featured: false } : article
        )),
      }));
  }

  function updateNewsSection(sectionIndex: number, patch: Partial<ArticleSection>) {
      if (!activeNews) return;
      updateActiveNews({
        sections: activeNews.sections.map((section, index) => (
          index === sectionIndex ? { ...section, ...patch } : section
        )),
      });
  }

  function addNewsSection() {
      if (!activeNews) return;
      updateActiveNews({
        sections: [...activeNews.sections, { heading: "Bagian Baru", paragraphs: [""] }],
      });
  }

  function deleteNewsSection(sectionIndex: number) {
      if (!activeNews || activeNews.sections.length <= 1) {
        setStatus("Berita harus memiliki setidaknya satu bagian.");
        return;
      }
      updateActiveNews({
        sections: activeNews.sections.filter((_, index) => index !== sectionIndex),
      });
  }

  function addNewsArticle() {
      const id = Math.max(0, ...content.news.map((article) => article.id)) + 1;
      const today = new Date();
      const article: Article = {
        id,
        title: "Berita Baru",
        excerpt: "",
        category: "Teknologi",
        date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
        image: "/assets/homepage-carbon-journey/02_capture/carbon_capture_unit.png",
        sections: [{ heading: "Pendahuluan", paragraphs: ["Tulis isi berita di sini."] }],
      };
      setContent((current) => ({ ...current, news: [...current.news, article] }));
      router.push(`/admin?view=berita&item=${id}`);
      setStatus("Berita baru ditambahkan. Lengkapi isi lalu simpan.");
  }

  function deleteNewsArticle() {
      if (!activeNews || content.news.length <= 1) {
        setStatus("Situs harus memiliki setidaknya satu berita.");
        return;
      }
      if (!window.confirm(`Hapus berita "${activeNews.title}"?`)) return;
      const nextNews = content.news.filter((article) => article.id !== activeNews.id);
      setContent((current) => ({ ...current, news: nextNews }));
      router.push(`/admin?view=berita&item=${nextNews[0].id}`);
      setStatus("Berita dihapus dari draf. Simpan perubahan untuk menerapkannya.");
  }

  async function uploadNewsImage(file: File) {
      if (!activeNews) return;
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setStatus("Sampul berita harus berupa JPG, PNG, atau WEBP.");
        return;
      }
      if (file.size < 1 || file.size > 15 * 1024 * 1024) {
        setStatus("Ukuran gambar maksimum 15 MB.");
        return;
      }
      try {
        const slug = `article-${activeNews.id}-cover`;
        await saveResourceFile(slug, file);
        updateActiveNews({ image: `/api/resources/${slug}?inline=1` });
        setStatus("Sampul diunggah bersama. Simpan berita untuk menerapkannya.");
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Sampul berita gagal diunggah.");
      }
  }

  async function uploadLessonMedia(kind: "image" | "video", file: File) {
      if (!activeLesson) return;
      const allowedMimeTypes = kind === "image"
        ? ["image/jpeg", "image/png", "image/webp"]
        : ["video/mp4"];
      if (!allowedMimeTypes.includes(file.type)) {
        setStatus(kind === "image"
          ? "Gambar slide harus berupa JPG, PNG, atau WEBP."
          : "Video slide harus berupa MP4.");
        return;
      }
      if (file.size < 1 || file.size > 15 * 1024 * 1024) {
        setStatus("Ukuran media maksimum 15 MB.");
        return;
      }
      const slug = `lesson-${activeLesson.slug}-slide-${activeSlideIndex}-${kind}`;
      const field = kind === "image" ? "imageFileSlug" : "videoFileSlug";
      try {
        await saveResourceFile(slug, file);
        setContent((current) => ({
          ...current,
          lessons: current.lessons.map((lesson, lessonPosition) => (
            lessonPosition === lessonIndex
              ? {
                  ...lesson,
                  slides: lesson.slides.map((slide, slidePosition) => (
                    slidePosition === activeSlideIndex ? { ...slide, [field]: slug } : slide
                  )),
                }
              : lesson
          )),
        }));
        setStatus(`${kind === "image" ? "Gambar" : "Video"} diunggah bersama. Simpan materi untuk menerapkannya.`);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Media materi gagal diunggah.");
      }
  }

  function removeLessonMedia(kind: "image" | "video") {
      if (!activeLesson) return;
      const field = kind === "image" ? "imageFileSlug" : "videoFileSlug";
      setContent((current) => ({
        ...current,
        lessons: current.lessons.map((lesson, lessonPosition) => (
          lessonPosition === lessonIndex
            ? {
                ...lesson,
                slides: lesson.slides.map((slide, slidePosition) => {
                  if (slidePosition !== activeSlideIndex) return slide;
                  const nextSlide = { ...slide };
                  delete nextSlide[field];
                  return nextSlide;
                }),
              }
            : lesson
        )),
      }));
      setStatus("Media dihapus dari draf. Simpan materi untuk menerapkan perubahan.");
  }

  function deleteQuestion() {
    if (questions.length <= 1) {
      setStatus("Bank soal harus memiliki setidaknya satu soal.");
      return;
    }
    if (!window.confirm("Hapus soal ini dari bank soal?")) return;
    const nextQuestions = questions.filter((_, index) => index !== questionIndex);
    setContent((current) => ({ ...current, questions: nextQuestions }));
    setSelectedQuestion(Math.min(questionIndex, nextQuestions.length - 1));
    setStatus("Soal dihapus dari draf. Simpan perubahan untuk menerapkannya.");
  }

  async function uploadResource(file: File) {
    if (!activeResource) return;
    const expectedExtensions = activeResource.format === "ppt" ? [".ppt", ".pptx"] : [`.${activeResource.format}`];
    if (!expectedExtensions.some((extension) => file.name.toLowerCase().endsWith(extension))) {
      setStatus(`Format berkas harus ${activeResource.format.toUpperCase()}.`);
      return;
    }
    try {
      await saveResourceFile(activeResource.slug, file);
      setStoredFileNames((current) => ({ ...current, [activeResource.slug]: file.name }));
      setContent((current) => ({
        ...current,
        resources: current.resources.map((resource, index) => (
          index === resourceIndex ? { ...resource, filename: file.name } : resource
        )),
      }));
      setStatus(`Berkas ${file.name} tersimpan dan tersedia untuk semua pengguna.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Berkas tidak dapat disimpan.");
    }
  }

  function addResource() {
    const slug = `resource-${window.crypto.randomUUID()}`;
    const resource = {
      slug,
      title: "Materi Baru",
      description: "",
      category: "modul" as ResourceCategory,
      format: "pdf" as ResourceFormat,
      topics: "",
      filename: "",
    };
    setContent((current) => ({ ...current, resources: [...current.resources, resource] }));
    setEditorSection("resources", slug);
    setStatus("Materi baru ditambahkan. Lengkapi detail dan unggah file.");
  }

  async function deleteResource() {
    if (!activeResource || !window.confirm(`Hapus "${activeResource.title}"?`)) return;
    const nextResources = resources.filter((_, index) => index !== resourceIndex);
    const nextContent = { ...content, resources: nextResources };
    try {
      await saveSiteContent(nextContent);
      setDraftContent(null);
      setEditorSection("resources", nextResources[Math.max(0, resourceIndex - 1)]?.slug);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Materi tidak dapat dihapus.");
      return;
    }
    try {
      await deleteResourceFile(activeResource.slug);
      setStatus("Materi dan file berhasil dihapus.");
    } catch (error) {
      setStatus(`Materi dihapus, tetapi file gagal dihapus: ${error instanceof Error ? error.message : "kesalahan tidak diketahui."}`);
    }
  }

  const downloadsBySlug = new Map(Object.entries(summary.downloadsBySlug));
  useEffect(() => {
    let cancelled = false;
    if (editorSection !== "resources" || !activeResourceSlug) return;
    getResourceFile(activeResourceSlug)
      .then((file) => {
        if (!cancelled) {
          setStoredFileNames((current) => ({ ...current, [activeResourceSlug]: file?.name ?? "" }));
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setStatus(error instanceof Error ? error.message : "Berkas tidak dapat dibaca.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeResourceSlug, editorSection]);

  if (!isContentLoaded) {
    return (
      <main className="admin-page">
        <div className="container admin-shell">
          <p className="admin-data-scope" role="status">Memuat konten bersama...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="container admin-shell">
        <section className="admin-hero">
          <span className="admin-kicker">{ADMIN_VIEW_CONTENT[view].kicker} · {username}</span>
          <div className="admin-hero-row">
            <div>
              <h1>{ADMIN_VIEW_CONTENT[view].title}</h1>
              <p>{ADMIN_VIEW_CONTENT[view].description}</p>
            </div>
            <div className="admin-hero-actions">
              {view === "soal" && <button type="button" className="admin-button primary" onClick={addQuestion}>Tambah Soal Baru</button>}
              {view === "konten" && <button type="button" className="admin-button secondary" onClick={() => void reset()}>Reset Konten</button>}
              {view === "konten" && editorSection === "resources" && <button type="button" className="admin-button secondary" onClick={addResource}>Tambah Materi</button>}
              {view === "berita" && <button type="button" className="admin-button primary" onClick={addNewsArticle}>Tambah Berita</button>}
              {view === "berita" && activeNews && <button type="button" className="admin-button danger" onClick={deleteNewsArticle}>Hapus Berita</button>}
              {view === "permainan" && <button type="button" className="admin-button primary" onClick={() => void save()}>Simpan Katalog</button>}
              <button type="button" className="admin-button secondary" onClick={() => void signOut()} title={`Keluar dari akun ${username}`}>Keluar</button>
            </div>
          </div>
          {view === "ringkasan" && (
            <div className="admin-metrics">
              <div className="admin-metric"><span><Icon name="users" /> Pengunjung Aktif · semua pengguna</span><strong>{summary.activeVisitors}</strong><small>{summary.activeSessions} sesi · 30 menit</small></div>
              <div className="admin-metric"><span><Icon name="clock" /> Rata-rata Durasi</span><strong>{Math.floor(summary.averageDuration / 60)}m {summary.averageDuration % 60}d</strong><small>{summary.durationCount} durasi tercatat</small></div>
              <div className="admin-metric"><span><Icon name="chart" /> Retensi Pengunjung</span><strong>{summary.retentionRate}%</strong><small>{summary.totalVisitors} pengunjung · 30 hari</small></div>
              <div className="admin-metric"><span><Icon name="quiz" /> Percobaan Kuis</span><strong>{summary.quizCount}</strong><small>30 hari terakhir</small></div>
              <p className="admin-data-scope">Data seluruh pengguna · diperbarui otomatis setiap 30 detik</p>
            </div>
          )}
          {view === "konten" && (
            <div className="admin-mini-metrics">
              <span><Icon name="book" /> {lessons.length} Materi Aktif</span>
              <span><Icon name="download" /> {resources.length} Modul/Tautan</span>
              <span><Icon name="quiz" /> {questions.length} Soal Uji</span>
            </div>
          )}
          {view === "soal" && (
            <div className="admin-mini-metrics">
              <span><Icon name="quiz" /> {questions.length} Total Soal</span>
              <span><Icon name="users" /> {summary.quizCount} Percobaan Tercatat</span>
              <span><Icon name="chart" /> Rata-rata {averageScore}%</span>
            </div>
          )}
          {view === "hasil" && (
            <div className="admin-mini-metrics">
              <span><Icon name="quiz" /> {summary.quizCount} Total Percobaan</span>
              <span><Icon name="users" /> {summary.evaluationCount} Mode Evaluasi</span>
              <span><Icon name="chart" /> {averageScore}% Rata-rata</span>
            </div>
          )}
          {view === "permainan" && (
            <div className="admin-mini-metrics">
              <span><Icon name="quiz" /> {content.games.length} Permainan</span>
              <span><Icon name="users" /> {content.games.filter((game) => game.enabled).length} Ditampilkan</span>
            </div>
          )}
        </section>
        <nav className="admin-view-nav" aria-label="Navigasi panel admin">
          {ADMIN_VIEWS.map(({ id, label }) => (
            <Link
              className={view === id ? "active" : ""}
              aria-current={view === id ? "page" : undefined}
              href={`/admin?view=${id}`}
              key={id}
            >
              {label}
            </Link>
          ))}
        </nav>
        {analyticsSummary === null && !analyticsError && (
          <p className="admin-data-scope" role="status">Memuat analitik global...</p>
        )}
        {analyticsError && <p className="admin-data-error" role="alert">{analyticsError}</p>}

        {view === "ringkasan" && (
          <section className="admin-dashboard-grid">
            <aside className="admin-status-card">
              <h2>Ringkasan Materi</h2>
              {lessons.map((lesson, index) => {
                const percentage = progressValues[index] ?? 0;
                return (
                  <button type="button" className={lesson.slug === selectedSummaryLesson?.slug ? "active" : ""} aria-pressed={lesson.slug === selectedSummaryLesson?.slug} key={lesson.slug} onClick={() => selectSummaryLesson(lesson.slug)}>
                    <span>{lesson.short_title}</span><strong>{percentage}%</strong>
                  </button>
                );
              })}
            </aside>
            <div className="admin-progress-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>{selectedSummaryLesson?.title ?? "Progress Belajar CCUS"}</h2>
                    <p>{selectedSummaryLesson?.description ?? "Rata-rata progress pengguna selama 30 hari terakhir."} Data progress dihitung dari aktivitas 30 hari terakhir.</p>
                  </div>
                  <span>{selectedSummaryLesson?.category ?? "Semua materi"}</span>
                </div>
                {selectedSummaryLesson && (
                  <div className="admin-mini-metrics" aria-live="polite">
                    <span><Icon name="chart" /> Rata-rata {selectedSummaryProgress?.percent ?? 0}%</span>
                    <span><Icon name="users" /> {selectedSummaryProgress?.completedUsers ?? 0} selesai dari {selectedSummaryProgress?.totalUsers ?? 0} pengguna tercatat</span>
                  </div>
                )}
              {lessons.map((lesson, index) => {
                const percent = progressValues[index] ?? 0;
                return (
                  <div className="admin-progress-row" key={lesson.slug}>
                    <span>{index + 1}. {lesson.short_title}</span><strong>{percent}%</strong>
                    <div><span style={{ width: `${percent}%` }} /></div>
                  </div>
                );
              })}
            </div>
            <div className="admin-table-card">
              <h2>Halaman Paling Sering Dikunjungi</h2>
              <p>Kunjungan seluruh pengguna selama 30 hari terakhir.</p>
              <div className="admin-table">
                {topPages.map(([path, count]) => (
                  <div key={path}><span>{path}</span><strong>{count}</strong><small>kunjungan</small></div>
                ))}
                {topPages.length === 0 && <p className="admin-empty">Belum ada kunjungan tercatat.</p>}
              </div>
            </div>
            <aside className="admin-download-card">
              <h2>Unduhan Materi & Modul</h2><p>Unduhan melalui katalog oleh semua pengguna.</p>
              {resources.map((resource) => (
                <div key={resource.slug}><span><strong>{resource.title}</strong><small>{resource.format.toUpperCase()}</small></span><b>{downloadsBySlug.get(resource.slug) ?? 0}</b></div>
              ))}
              <Link className="admin-card-button" href="/admin?view=konten&section=resources">Kelola File Unduhan <span>→</span></Link>
            </aside>
          </section>
        )}

        {view === "konten" && (
          <section className="admin-content-layout">
            <aside className="admin-sidebar">
              <h2>Editor Konten</h2>
              <button type="button" className={editorSection === "lessons" ? "active" : ""} onClick={() => { setEditorSection("lessons"); setSelectedSlide(0); }}><Icon name="book" /> Pengaturan Materi</button>
              <button type="button" className={editorSection === "resources" ? "active" : ""} onClick={() => setEditorSection("resources")}><Icon name="download" /> Materi & Modul</button>
              <div className="admin-completion"><strong>Progress Semua Pengguna</strong><b>{averageProgress}%</b><div><span style={{ width: `${averageProgress}%` }} /></div><small>{completedLessons} materi pernah diselesaikan</small></div>
            </aside>

            {editorSection === "lessons" && activeLesson ? (
              <div className="admin-content-main">
                <div className="admin-card-heading admin-content-heading">
                  <div><span>{activeLesson.category}</span><h2>{activeLesson.number}. {activeLesson.title}</h2></div>
                </div>
                <div className="admin-editor-card">
                  <div className="admin-editor-topline"><strong>MATERI {String(activeLesson.number).padStart(2, "0")} / {activeLesson.category}</strong></div>
                  <div className="admin-form-grid">
                    <div className="admin-form-select"><span>Label/Kategori</span><SiteSelect ariaLabel="Label/Kategori" value={activeLesson.category} options={Array.from(new Set([activeLesson.category, "Pengenalan", "Penangkapan", "Pemanfaatan", "Penyimpanan"])).map((category) => ({ value: category, label: category }))} onChange={(category) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, category } : item) }))} /></div>
                    <label><span>Jabatan/Kode</span><input value={activeLesson.slug} readOnly /></label>
                    <label><span>Judul Materi</span><input value={activeLesson.title} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, title: event.target.value } : item) }))} /></label>
                    <label><span>Durasi</span><input value={activeLesson.duration} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, duration: event.target.value } : item) }))} /></label>
                    <label className="full"><span>Deskripsi Singkat</span><textarea rows={2} value={activeLesson.description} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, description: event.target.value } : item) }))} /></label>
                  </div>

                  <div className="admin-slide-tabs">
                    {activeLesson.slides.map((slide, index) => (
                      <button type="button" className={activeSlideIndex === index ? "active" : ""} onClick={() => setSelectedSlide(index)} key={slide.title}>Slide {index + 1}</button>
                    ))}
                    <button type="button" onClick={() => setStatus("Penambahan slide baru menyusul.")}>+ Tambah Slide</button>
                  </div>
                  {activeLesson.slides[activeSlideIndex] && (
                    <div className="admin-slide-fields">
                      <label><span>Judul Bagian Slide</span><input value={activeLesson.slides[activeSlideIndex].title} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, slides: item.slides.map((slide, slideIndex) => slideIndex === activeSlideIndex ? { ...slide, title: event.target.value } : slide) } : item) }))} /></label>
                      <label><span>Teks Penjelasan Utama</span><textarea rows={4} value={activeLesson.slides[activeSlideIndex].body} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, slides: item.slides.map((slide, slideIndex) => slideIndex === activeSlideIndex ? { ...slide, body: event.target.value } : slide) } : item) }))} /></label>
                      <div className="admin-takeaway"><span>Poin/Panduan Pembelajaran</span><input value={activeLesson.slides[activeSlideIndex].takeaway} onChange={(event) => setContent((current) => ({ ...current, lessons: current.lessons.map((item, index) => index === lessonIndex ? { ...item, slides: item.slides.map((slide, slideIndex) => slideIndex === activeSlideIndex ? { ...slide, takeaway: event.target.value } : slide) } : item) }))} /></div>
                      <div className="admin-lesson-media-fields">
                        <div>
                          <label>
                            <span>Gambar slide (JPG, PNG, atau WEBP; maks. 15 MB)</span>
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) void uploadLessonMedia("image", file);
                                event.currentTarget.value = "";
                              }}
                            />
                          </label>
                          {activeLesson.slides[activeSlideIndex].imageFileSlug && (
                            <div className="admin-media-preview">
                              <Image
                                src={`/api/resources/${activeLesson.slides[activeSlideIndex].imageFileSlug}?inline=1`}
                                alt={`Gambar untuk ${activeLesson.slides[activeSlideIndex].title}`}
                                width={480}
                                height={270}
                                unoptimized
                              />
                              <button type="button" className="admin-button danger" onClick={() => removeLessonMedia("image")}>Hapus Gambar</button>
                            </div>
                          )}
                        </div>
                        <div>
                          <label>
                            <span>Video slide MP4 (maks. 15 MB)</span>
                            <input
                              type="file"
                              accept=".mp4,video/mp4"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) void uploadLessonMedia("video", file);
                                event.currentTarget.value = "";
                              }}
                            />
                          </label>
                          {activeLesson.slides[activeSlideIndex].videoFileSlug && (
                            <div className="admin-media-preview">
                              <video
                                controls
                                preload="metadata"
                                src={`/api/resources/${activeLesson.slides[activeSlideIndex].videoFileSlug}?inline=1`}
                              >
                                Browser ini tidak mendukung pemutaran video.
                              </video>
                              <button type="button" className="admin-button danger" onClick={() => removeLessonMedia("video")}>Hapus Video</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="admin-editor-footer"><small>Slide {activeSlideIndex + 1} dari {activeLesson.slides.length}</small><button type="button" className="admin-button primary" onClick={save}>Simpan Perubahan</button></div>
                </div>

                <div className="admin-resource-strip">
                  <div><strong>Kelola File Materi & Modul</strong><p>Cetak atau unduh file sesuai kategori.</p></div>
                  <div className="admin-resource-cards">
                    {resources.map((resource) => (
                      <button type="button" key={resource.slug} onClick={() => setEditorSection("resources", resource.slug)}><b>{resource.format.toUpperCase()}</b><strong>{resource.title}</strong><span>Lihat & Edit</span></button>
                    ))}
                  </div>
                </div>
              </div>
            ) : activeResource ? (
              <div className="admin-content-main">
                <div className="admin-card-heading"><div><span>BERKAS UNDUHAN</span><h2>{activeResource.title}</h2></div><button type="button" className="admin-button secondary" onClick={deleteResource}>Hapus Materi</button></div>
                <div className="admin-editor-card">
                  <div className="admin-form-grid">
                    <label><span>Judul File</span><input value={activeResource.title} onChange={(event) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, title: event.target.value } : item) }))} /></label>
                    <label><span>Nama Berkas</span><input value={activeResource.filename} onChange={(event) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, filename: event.target.value } : item) }))} /></label>
                    <div className="admin-form-select"><span>Kategori</span><SiteSelect ariaLabel="Kategori materi" value={activeResource.category} options={[{ value: "modul", label: "Modul" }, { value: "infografik", label: "Infografik" }, { value: "video", label: "Video" }]} onChange={(category) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, category: category as ResourceCategory } : item) }))} /></div>
                    <div className="admin-form-select"><span>Format</span><SiteSelect ariaLabel="Format file" value={activeResource.format} options={[{ value: "pdf", label: "PDF" }, { value: "ppt", label: "PPT" }, { value: "mp4", label: "MP4" }]} onChange={(format) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, format: format as ResourceFormat } : item) }))} /></div>
                    <label className="full"><span>Deskripsi</span><textarea rows={4} value={activeResource.description} onChange={(event) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, description: event.target.value } : item) }))} /></label>
                    <label className="full"><span>Kata kunci/topik pencarian</span><input value={activeResource.topics} onChange={(event) => setContent((current) => ({ ...current, resources: current.resources.map((item, index) => index === resourceIndex ? { ...item, topics: event.target.value } : item) }))} /></label>
                  </div>
                  <div className="admin-upload-row">
                    <label><span>Unggah file {activeResource.format === "ppt" ? ".ppt atau .pptx" : `.${activeResource.format}`} (maks. 15 MB)</span><input type="file" accept={activeResource.format === "ppt" ? ".ppt,.pptx" : `.${activeResource.format}`} onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadResource(file);
                      event.currentTarget.value = "";
                    }} /></label>
                    <p>{storedFileName ? `Tersimpan untuk semua pengguna: ${storedFileName}` : "Belum ada file yang diunggah."} File akan tersedia bagi semua pengunjung.</p>
                  </div>
                  <div className="admin-editor-footer">
                    <small>Perubahan metadata belum disimpan.</small>
                    <button type="button" className="admin-button primary" onClick={save}>Simpan Materi</button>
                  </div>
                  <div className="admin-resource-cards large">
                    {resources.map((resource, index) => <button type="button" className={resourceIndex === index ? "active" : ""} onClick={() => setEditorSection("resources", resource.slug)} key={resource.slug}><b>{resource.format.toUpperCase()}</b><strong>{resource.title}</strong><span>{resource.filename || "Belum ada file"}</span></button>)}
                  </div>
                </div>
              </div>
            ) : <div className="admin-content-main"><div className="admin-editor-card"><p>Belum ada materi. Gunakan “Tambah Materi” untuk membuat item baru.</p></div></div>}
          </section>
        )}

        {view === "berita" && (
          <section className="admin-content-layout admin-news-layout">
            <aside className="admin-sidebar">
              <h2>Daftar Berita</h2>
              {content.news.map((article) => (
                <button
                  type="button"
                  className={article.id === activeNews?.id ? "active" : ""}
                  key={article.id}
                  onClick={() => router.push(`/admin?view=berita&item=${article.id}`)}
                >
                  <Icon name="book" />
                  <span>{article.title}</span>
                </button>
              ))}
            </aside>

            {activeNews ? (
              <div className="admin-content-main">
                <div className="admin-card-heading">
                  <div>
                    <span>BERITA {String(activeNewsIndex + 1).padStart(2, "0")} · ID {activeNews.id}</span>
                    <h2>{activeNews.title}</h2>
                  </div>
                </div>
                <div className="admin-editor-card">
                  <div className="admin-form-grid">
                    <label className="full">
                      <span>Judul Berita</span>
                      <input value={activeNews.title} onChange={(event) => updateActiveNews({ title: event.target.value })} />
                    </label>
                    <label>
                      <span>Kategori</span>
                      <input value={activeNews.category} onChange={(event) => updateActiveNews({ category: event.target.value })} />
                    </label>
                    <label>
                      <span>Tanggal Terbit</span>
                      <input type="date" value={activeNews.date} onChange={(event) => updateActiveNews({ date: event.target.value })} />
                    </label>
                    <label className="full">
                      <span>Ringkasan Berita</span>
                      <textarea rows={3} value={activeNews.excerpt} onChange={(event) => updateActiveNews({ excerpt: event.target.value })} />
                    </label>
                    <label className="admin-featured-toggle">
                      <input
                        type="checkbox"
                        checked={activeNews.featured ?? false}
                        onChange={(event) => updateActiveNews({ featured: event.target.checked })}
                      />
                      <span>Tampilkan sebagai berita pilihan</span>
                    </label>
                  </div>

                  <div className="admin-news-cover">
                    <Image
                      src={activeNews.image}
                      alt={`Sampul ${activeNews.title}`}
                      width={480}
                      height={270}
                      unoptimized
                    />
                    <div className="admin-upload-row">
                      <label>
                        <span>Unggah sampul berita (JPG, PNG, atau WEBP; maks. 15 MB)</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) void uploadNewsImage(file);
                            event.currentTarget.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="admin-news-sections">
                    <div className="admin-card-heading">
                      <div><h3>Isi Berita</h3><p>Gunakan baris kosong untuk memisahkan paragraf.</p></div>
                      <button type="button" className="admin-button secondary" onClick={addNewsSection}>Tambah Bagian</button>
                    </div>
                    {activeNews.sections.map((section, sectionIndex) => (
                      <article className="admin-news-section-editor" key={`${section.heading}-${sectionIndex}`}>
                        <div className="admin-card-heading">
                          <strong>Bagian {String(sectionIndex + 1).padStart(2, "0")}</strong>
                          <button type="button" className="admin-button danger" onClick={() => deleteNewsSection(sectionIndex)}>Hapus Bagian</button>
                        </div>
                        <label>
                          <span>Judul Bagian</span>
                          <input value={section.heading} onChange={(event) => updateNewsSection(sectionIndex, { heading: event.target.value })} />
                        </label>
                        <label>
                          <span>Paragraf</span>
                          <textarea
                            rows={6}
                            value={section.paragraphs.join("\n\n")}
                            onChange={(event) => updateNewsSection(sectionIndex, {
                              paragraphs: event.target.value.split(/\n\s*\n/),
                            })}
                          />
                        </label>
                        <label>
                          <span>Poin penting (satu per baris, opsional)</span>
                          <textarea
                            rows={3}
                            value={section.points?.join("\n") ?? ""}
                            onChange={(event) => updateNewsSection(sectionIndex, {
                              points: event.target.value.split("\n").filter((point) => point.trim()),
                            })}
                          />
                        </label>
                      </article>
                    ))}
                  </div>

                  <div className="admin-editor-footer">
                    <small>Perubahan berita belum disimpan.</small>
                    <button type="button" className="admin-button primary" onClick={save}>Simpan Berita</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="admin-content-main">
                <div className="admin-editor-card"><p>Belum ada berita untuk diedit.</p></div>
              </div>
            )}
          </section>
        )}

        {view === "soal" && (
          <section className="admin-bank-layout">
            <aside className="admin-category-card">
              <h2>Kategori Soal</h2>
              <button type="button" className={questionCategory === "all" ? "active" : ""} onClick={() => setQuestionCategory("all")}><span>Semua Kategori</span><b>{questions.length}</b></button>
              {questionCategories.map((category) => (
                <button type="button" className={questionCategory === category.id ? "active" : ""} onClick={() => {
                  setQuestionCategory(category.id);
                  const firstQuestionIndex = questions.findIndex((question) => question.category === category.id);
                  if (firstQuestionIndex >= 0) setSelectedQuestion(firstQuestionIndex);
                }} key={category.id}><span>{category.name}</span><b>{questions.filter((question) => question.category === category.id).length}</b></button>
              ))}
              <form className="admin-new-category" onSubmit={(event) => { event.preventDefault(); addQuestionCategory(); }}>
                <label htmlFor="admin-new-category-name">Buat kategori baru</label>
                <input id="admin-new-category-name" value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} placeholder="Contoh: Transportasi CO₂" />
                <button type="submit" className="admin-button secondary">+ Tambah Kategori</button>
              </form>
            </aside>
            <div className="admin-question-editor">
              <section className="admin-editor-card admin-quiz-settings-card">
                <div>
                  <h2>Pengaturan Uji Pemahaman</h2>
                  <p>Atur apakah urutan pilihan jawaban diacak untuk semua peserta.</p>
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={content.randomizeAnswers ?? false}
                    onChange={(event) => setContent((current) => ({
                      ...current,
                      randomizeAnswers: event.target.checked,
                    }))}
                  />
                  <span>Acak urutan pilihan jawaban</span>
                </label>
                <button type="button" className="admin-button primary" onClick={save}>Simpan Pengaturan</button>
              </section>
              {activeQuestion && (
                <>
                  <div className="admin-card-heading"><div><span>{categoryLabels.get(activeQuestion.category) ?? "Tanpa kategori"}</span><h2>Edit Soal</h2></div><b className="admin-live-badge">Draf aktif</b></div>
                  <div className="admin-editor-card">
                    <div className="admin-form-grid">
                      <div className="admin-form-select"><span>Kategori Materi</span><SiteSelect ariaLabel="Kategori Materi" value={activeQuestion.category} options={questionCategories.map((category) => ({ value: category.id, label: category.name }))} onChange={(nextCategory) => {
                        setQuestionCategory(nextCategory);
                        setContent((current) => ({ ...current, questions: current.questions.map((item, index) => index === questionIndex ? { ...item, category: nextCategory } : item) }));
                      }} /></div>
                      <label className="full"><span>Pertanyaan</span><textarea rows={3} value={activeQuestion.question} onChange={(event) => setContent((current) => ({ ...current, questions: current.questions.map((item, index) => index === questionIndex ? { ...item, question: event.target.value } : item) }))} /></label>
                    </div>
                    <div className="admin-options-editor">
                      {activeQuestion.options.map((option, index) => (
                        <label className={activeQuestion.correctIndex === index ? "correct" : ""} key={index}>
                          <input type="radio" checked={activeQuestion.correctIndex === index} onChange={() => setContent((current) => ({ ...current, questions: current.questions.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, correctIndex: index } : item) }))} />
                          <b>{String.fromCharCode(65 + index)}</b>
                          <input value={option} onChange={(event) => setContent((current) => ({ ...current, questions: current.questions.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, options: item.options.map((value, optionIndex) => optionIndex === index ? event.target.value : value) } : item) }))} />
                          {activeQuestion.correctIndex === index && <small>Benar</small>}
                        </label>
                      ))}
                    </div>
                    <label className="admin-explanation"><span>Pembahasan/Butir Latihan</span><textarea rows={3} value={activeQuestion.explanation} onChange={(event) => setContent((current) => ({ ...current, questions: current.questions.map((item, index) => index === questionIndex ? { ...item, explanation: event.target.value } : item) }))} /></label>
                    <div className="admin-editor-footer"><small>{filteredQuestions.length} soal pada kategori ini</small><button type="button" className="admin-button danger" onClick={deleteQuestion}>Hapus Soal</button><button type="button" className="admin-button secondary" onClick={showNextFilteredQuestion}>Soal Berikutnya</button><button type="button" className="admin-button primary" onClick={save}>Simpan Soal</button></div>
                  </div>
                  <div className="admin-question-table">
                    <div className="admin-card-heading"><div><h2>Soal · {questionCategory === "all" ? "Semua Kategori" : categoryLabels.get(questionCategory) ?? "Kategori"}</h2></div></div>
                    {filteredQuestions.map((question, index) => {
                      const globalIndex = questions.indexOf(question);
                      const result = questionResults.get(question.question);
                      const correctRate = result?.total ? Math.round((result.correct / result.total) * 100) : null;
                      return (
                        <button type="button" className={selectedQuestion === globalIndex ? "active" : ""} key={`${globalIndex}-${question.question}`} onClick={() => setSelectedQuestion(globalIndex)}>
                          <span>{String(index + 1).padStart(2, "0")}</span><strong>{question.question}</strong><b>{correctRate === null ? "—" : `${correctRate}% Benar`}</b><small>{result?.total ? `${result.total}x` : "Belum ada data"}</small>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              {!activeQuestion && (
                <div className="admin-editor-card admin-empty-editor">
                  <p>Kategori ini belum memiliki soal.</p>
                  <button type="button" className="admin-button primary" onClick={addQuestion}>Tambah soal ke kategori ini</button>
                </div>
              )}
            </div>
          </section>
        )}

        {view === "hasil" && (
          <section className="admin-results-layout">
            <aside className="admin-category-card">
              <h2>Filter Kategori</h2>
              {[
                ["all", "Semua Materi", questions.length],
                ...questionCategories.map((category) => [
                  category.id,
                  category.name,
                  questions.filter((question) => question.category === category.id).length,
                ]),
              ].map(([value, label, count]) => (
                <button type="button" className={resultsCategory === value ? "active" : ""} key={String(value)} onClick={() => setResultsCategory(String(value))}><span>{label}</span><b>{count}</b></button>
              ))}
              <div className="admin-difficulty"><strong>Rata-rata Nilai</strong><b>{averageScore}%</b><div><span style={{ width: `${averageScore}%` }} /></div><small>{summary.quizCount} percobaan tercatat</small></div>
            </aside>
            <div className="admin-results-main">
              <div className="admin-result-metrics">
                <div><span>Total Percobaan</span><strong>{summary.quizCount}</strong><small>30 hari terakhir</small></div>
                <div><span>Percobaan Evaluasi</span><strong>{summary.evaluationCount}</strong><small>Mode bernilai</small></div>
                <div><span>Rata-rata Nilai</span><strong>{averageScore}%</strong><small>{summary.quizCount ? "Semua mode" : "Belum ada data"}</small></div>
              </div>
              <div className="admin-top-answers">
                <div className="admin-card-heading"><div><h2>Analitik Butir Soal</h2><p>Jawaban benar dari seluruh pengguna selama 30 hari terakhir.</p></div></div>
                {visibleQuestionPerformance.map(({ question, index, correctRate, attempts }) => (
                  <div className="admin-answer-row" key={`${index}-${question.question}`}><b>{String(index + 1).padStart(2, "0")}</b><div><strong>{question.question}</strong><div><span style={{ width: `${correctRate ?? 0}%` }} /></div></div><small>{correctRate === null ? "Belum ada data" : `${correctRate}% Benar · ${attempts}x`}</small><button type="button" onClick={() => { setSelectedQuestion(index); setView("soal"); }}>Edit Soal</button></div>
                ))}
                {visibleQuestionPerformance.length === 0 && <p className="admin-empty">Belum ada soal dalam kategori ini.</p>}
              </div>
              <div className="admin-history-card">
                <h2>Riwayat Percobaan</h2>
                {quizResults.slice(0, 10).map((result, index) => (
                  <div key={`${result.at}-${index}`}><strong>Pengunjung anonim</strong><span>{result.total} soal</span><span>{result.mode === "evaluation" ? "Evaluasi" : "Latihan"}</span><small>{new Date(result.at).toLocaleString("id-ID")}</small><b>{result.score}%</b></div>
                ))}
                {summary.quizCount === 0 && <p className="admin-empty">Belum ada percobaan kuis yang tercatat.</p>}
              </div>
            </div>
          </section>
        )}
        {view === "permainan" && (
          <AdminGameCatalog
            games={content.games}
            onChange={(games) => setContent((current) => ({ ...current, games }))}
            onStatus={setStatus}
          />
        )}
        {view === "sertifikat" && <AdminCertificatesPanel />}
        {status && <div className="admin-toast" role="status">{status}</div>}
      </div>
    </main>
  );
}
