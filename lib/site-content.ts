import {
    getLessonSlides,
    learningMaterials,
    type ContentBlock,
    type LearningMaterial,
    INTERACTION_KINDS,
} from "@/lib/materials";

import { defaultNews, type Article } from "@/lib/news-content";

export type ResourceCategory = "modul" | "infografik" | "video";
export type ResourceFormat = "pdf" | "ppt" | "mp4";
export type QuizCategory = string;

export type QuestionCategory = {
  id: string;
  name: string;
};

export type DownloadableMaterial = {
    slug: string;
    title: string;
    description: string;
    category: ResourceCategory;
    format: ResourceFormat;
    topics: string;
    filename: string;
    coverImage?: string;
};

export type QuizQuestion = {
  category: QuizCategory;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type GameListing = {
  id: string;
  category: string;
  title: string;
  description: string;
  image: string | null;
  imageAlt: string;
  href: string;
  action: string;
  enabled: boolean;
};

export type SiteContent = {
  lessons: LearningMaterial[];
  resources: DownloadableMaterial[];
  questions: QuizQuestion[];
  questionCategories: QuestionCategory[];
  news: Article[];
  games: GameListing[];
  randomizeAnswers?: boolean;
};

const defaultQuestionCategories: QuestionCategory[] = [
  { id: "basics", name: "Konsep Dasar CCUS" },
  { id: "process", name: "Rantai Proses" },
];

const defaultSiteContent: SiteContent = {
  lessons: learningMaterials,
  news: defaultNews,
  games: [
    {
      id: "commander",
      category: "CCS STRATEGY SIMULATION",
      title: "Misi Karbon: CCS Commander",
      description: "Pimpin proyek CCS Nusantara, ambil keputusan di setiap tahap, dan seimbangkan anggaran, penyimpanan CO₂, kepercayaan publik, serta tekanan reservoir.",
      image: "/games/misi-karbon-ccs/Assets/Generated/ccs-crest.svg",
      imageAlt: "Lencana permainan Misi Karbon: CCS Commander",
      href: "/permainan/misi-karbon-ccs",
      action: "Mainkan Misi Karbon",
      enabled: true,
    },
    {
      id: "driller",
      category: "CCS EXPLORATION GAME",
      title: "CO₂ Deep Journey: CCS Driller",
      description: "Jelajahi dunia bawah tanah, bor menuju reservoir, dan pelajari penyimpanan CO₂ melalui permainan interaktif.",
      image: null,
      imageAlt: "Ilustrasi permainan CCS Driller",
      href: "/permainan/ccs-driller",
      action: "Mainkan CCS Driller",
      enabled: true,
    },
  ],
  questionCategories: defaultQuestionCategories,
  randomizeAnswers: false,
  resources: [
    {
      slug: "modul-dasar-ccus",
      title: "Modul Dasar CCS 2026",
      description: "Materi pembelajaran dasar tentang penangkapan dan penyimpanan karbon (CCS).",
      category: "modul",
      format: "pdf",
      topics: "carbon capture storage ccs konsep dasar emisi karbon",
      filename: "Uperaisal 2026 Modul CCS-1.pdf",
    },
  ],
  questions: [
    {
      category: "basics",
      question: "Apa kepanjangan dari CCUS?",
      options: ["Carbon Capture, Utilization, and Storage", "Climate Change Utility System", "Carbon Control and Usage Standard", "Clean Coal Usage Strategy"],
      correctIndex: 0,
      explanation: "CCUS adalah Carbon Capture, Utilization, and Storage: penangkapan, pemanfaatan, dan penyimpanan karbon.",
    },
    {
      category: "basics",
      question: "Apa tujuan utama teknologi penangkapan karbon?",
      options: ["Meningkatkan jumlah karbon di atmosfer", "Menangkap emisi CO₂ sebelum dilepaskan ke atmosfer", "Mengubah semua bahan bakar menjadi listrik", "Menghilangkan kebutuhan akan energi"],
      correctIndex: 1,
      explanation: "Penangkapan karbon memisahkan CO₂ dari sumber emisi agar dapat dimanfaatkan atau disimpan.",
    },
    {
      category: "basics",
      question: "Apa perbedaan utama CCS dan CCUS?",
      options: ["CCS hanya menangkap karbon dari kendaraan", "CCUS mencakup pemanfaatan CO₂ selain penyimpanannya", "CCS menggunakan energi terbarukan, CCUS tidak", "Keduanya tidak memiliki perbedaan"],
      correctIndex: 1,
      explanation: "CCUS mencakup pemanfaatan CO₂ yang ditangkap, sedangkan CCS berfokus pada penangkapan dan penyimpanan.",
    },
    {
      category: "basics",
      question: "Dari mana CO₂ biasanya ditangkap dalam penerapan CCUS?",
      options: ["Hanya dari udara di dalam rumah", "Dari sumber emisi seperti fasilitas industri dan pembangkit", "Dari air minum", "Dari lapisan ozon"],
      correctIndex: 1,
      explanation: "CO₂ dapat ditangkap dari aliran emisi fasilitas industri dan pembangkit sebelum dilepas ke atmosfer.",
    },
    {
      category: "basics",
      question: "Apa contoh pemanfaatan CO₂ yang ditangkap?",
      options: ["Bahan baku untuk produk tertentu atau mineralisasi", "Mengubah CO₂ menjadi oksigen secara langsung", "Membuangnya ke sungai", "Menggunakannya sebagai pengganti air minum"],
      correctIndex: 0,
      explanation: "CO₂ dapat dimanfaatkan sebagai bahan baku produk, misalnya untuk bahan bangunan melalui proses mineralisasi.",
    },
    {
      category: "process",
      question: "Setelah ditangkap, bagaimana CO₂ umumnya dikirim ke lokasi pemanfaatan atau penyimpanan?",
      options: ["Melalui jaringan pipa atau kapal khusus", "Dilepaskan ke udara lalu dikumpulkan kembali", "Dikirim melalui jaringan air minum", "Diubah menjadi batu sebelum dikirim"],
      correctIndex: 0,
      explanation: "CO₂ yang telah dikondisikan dapat diangkut melalui pipa atau kapal menuju lokasi yang sesuai.",
    },
    {
      category: "process",
      question: "Di mana CO₂ dapat disimpan secara geologis?",
      options: ["Di formasi batuan bawah permukaan yang sesuai", "Di gua terbuka di permukaan", "Di sungai dan danau", "Di dalam lapisan tanah paling atas"],
      correctIndex: 0,
      explanation: "Penyimpanan geologis dilakukan pada formasi batuan bawah permukaan dengan karakteristik dan lapisan penutup yang sesuai.",
    },
    {
      category: "process",
      question: "Mengapa lokasi penyimpanan CO₂ perlu dipantau?",
      options: ["Untuk memastikan penyimpanan tetap aman dan sesuai rencana", "Agar CO₂ dapat kembali ke atmosfer lebih cepat", "Untuk mengubah lokasi menjadi tambang", "Agar tidak perlu mengukur emisi"],
      correctIndex: 0,
      explanation: "Pemantauan membantu memastikan CO₂ tetap tersimpan dan mendeteksi perubahan yang perlu ditindaklanjuti.",
    },
    {
      category: "process",
      question: "Apa yang perlu dilakukan sebelum menentukan lokasi penyimpanan geologis?",
      options: ["Menilai kondisi geologi dan kelayakan lokasi", "Memilih lokasi hanya berdasarkan jarak terdekat", "Mengabaikan kondisi batuan", "Membuka sumur tanpa pengukuran"],
      correctIndex: 0,
      explanation: "Karakteristik geologi, kapasitas, dan integritas lapisan penutup perlu dinilai untuk menentukan kelayakan lokasi.",
    },
    {
      category: "process",
      question: "Apa yang terjadi pada CO₂ dalam proses mineralisasi?",
      options: ["CO₂ bereaksi membentuk mineral karbonat yang stabil", "CO₂ berubah menjadi air tanpa reaksi", "CO₂ menghilang tanpa jejak", "CO₂ berubah menjadi nitrogen"],
      correctIndex: 0,
      explanation: "Dalam mineralisasi, CO₂ bereaksi dengan mineral tertentu dan dapat membentuk mineral karbonat yang stabil.",
    },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeMediaSlug(value: unknown): value is string
{
    return typeof value === "string"
        && /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(value);
}


function isInteractionSettings(
    value: unknown
): boolean
{
    if (
        typeof value !== "object"
        || value === null
        || Array.isArray(value)
    )
    {
        return false;
    }

    return Object.values(value).every((setting) =>
        setting === null
        || typeof setting === "string"
        || typeof setting === "boolean"
        || (
            typeof setting === "number"
            && Number.isFinite(setting)
        )
    );
}


function isContentBlock(value: unknown): value is ContentBlock
{
    if (
        !isRecord(value)
        || typeof value.id !== "string"
        || !/^[A-Za-z0-9_-]{1,100}$/.test(value.id)
    )
    {
        return false;
    }

    if (value.type === "text")
    {
        return typeof value.heading === "string"
            && typeof value.body === "string"
            && (
                value.takeaway === undefined
                || typeof value.takeaway === "string"
            )
            && (
                value.imageFileSlug === undefined
                || isSafeMediaSlug(value.imageFileSlug)
            )
            && (
                value.videoFileSlug === undefined
                || isSafeMediaSlug(value.videoFileSlug)
            )
            && (
                value.legacyCocoMessage === undefined
                || typeof value.legacyCocoMessage === "boolean"
            );
    }

    if (value.type === "image")
    {
        return (
            value.mediaKind === "image"
            || value.mediaKind === "video"
        )
            && (
                value.fileSlug === undefined
                || isSafeMediaSlug(value.fileSlug)
            )
            && typeof value.alt === "string"
            && typeof value.caption === "string";
    }

    if (value.type === "interaction")
    {
        return INTERACTION_KINDS.some(
            (kind) => kind === value.interactionType)
            && typeof value.title === "string"
            && typeof value.instructions === "string"
            && (
                value.settings === undefined
                || isInteractionSettings(value.settings)
            );
    }

    if (value.type === "coco_dialogue")
    {
        return typeof value.dialogue === "string"
            && [
                "on-enter",
                "on-view",
                "manual",
            ].includes(String(value.trigger));
    }

    return false;
}



function isSlideTool(value: unknown): boolean
{
    if (
        !isRecord(value)
        || typeof value.id !== "string"
        || !/^[A-Za-z0-9_-]{1,100}$/.test(value.id)
    )
    {
        return false;
    }


    if (value.type === "text")
    {
        return typeof value.content === "string";
    }


    if (
        value.type === "image"
        || value.type === "video"
    )
    {
        return (
            (
                value.fileSlug === undefined
                || isSafeMediaSlug(value.fileSlug)
            )
            && typeof value.alt === "string"
            && typeof value.caption === "string"
        );
    }


    if (value.type === "coco_dialogue")
    {
        return typeof value.dialogue === "string"
            && (
                value.trigger === undefined
                || value.trigger === "on-slide-enter"
                || value.trigger === "manual"
            );
    }

    if (value.type === "interaction")
    {
        return INTERACTION_KINDS.some(
            (kind) => kind === value.interactionType)
            && typeof value.title === "string"
            && typeof value.instructions === "string"
            && (
                value.settings === undefined
                || isInteractionSettings(value.settings)
            );
    }

    return false;
}

function isLesson(value: unknown): value is LearningMaterial
{
    if (
        !isRecord(value)
        || !Array.isArray(value.slides)
    )
    {
        return false;
    }


    const validSlides = value.slides.every((slide) =>
    {
        if (
            !isRecord(slide)
            || typeof slide.title !== "string"
            || slide.title.trim().length === 0
            || slide.title.length > 180
        )
        {
            return false;
        }


        const validId =
            slide.id === undefined
            || (
                typeof slide.id === "string"
                && /^[A-Za-z0-9_-]{1,100}$/.test(slide.id)
            );


        const validTools =
            slide.tools === undefined
                ? (
                    (
                        slide.body === undefined
                        || typeof slide.body === "string"
                    )
                    && (
                        slide.takeaway === undefined
                        || typeof slide.takeaway === "string"
                    )
                    && (
                        slide.imageFileSlug === undefined
                        || isSafeMediaSlug(slide.imageFileSlug)
                    )
                    && (
                        slide.videoFileSlug === undefined
                        || isSafeMediaSlug(slide.videoFileSlug)
                    )
                )
                : (
                    Array.isArray(slide.tools)
                    && slide.tools.length <= 20
                    && slide.tools.every(isSlideTool)
                );


        return validId && validTools;
    });


    const validLegacyBlocks =
        value.contentBlocks === undefined
        || (
            Array.isArray(value.contentBlocks)
            && value.contentBlocks.length <= 100
            && value.contentBlocks.every(isContentBlock)
        );


    const validStatus =
        value.status === undefined
        || value.status === "draft"
        || value.status === "published";


    const validCover =
        value.coverFileSlug === undefined
        || isSafeMediaSlug(value.coverFileSlug);


    return typeof value.slug === "string"
        && typeof value.number === "number"
        && Number.isInteger(value.number)
        && typeof value.title === "string"
        && typeof value.short_title === "string"
        && typeof value.category === "string"
        && typeof value.icon === "string"
        && typeof value.description === "string"
        && typeof value.duration === "string"
        && validSlides
        && validLegacyBlocks
        && validStatus
        && validCover;
}

function isArticleSection(value: unknown) {
  return isRecord(value)
    && typeof value.heading === "string"
    && value.heading.length <= 180
    && Array.isArray(value.paragraphs)
    && value.paragraphs.every((paragraph) => typeof paragraph === "string" && paragraph.length <= 5000)
    && (value.points === undefined
      || (Array.isArray(value.points)
        && value.points.every((point) => typeof point === "string" && point.length <= 500)));
}

function isArticle(value: unknown): value is Article {
  return isRecord(value)
    && typeof value.id === "number"
    && Number.isInteger(value.id)
    && value.id > 0
    && typeof value.title === "string"
    && value.title.trim().length > 0
    && value.title.length <= 180
    && typeof value.excerpt === "string"
    && value.excerpt.length <= 1000
    && typeof value.category === "string"
    && value.category.trim().length > 0
    && value.category.length <= 80
    && typeof value.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && typeof value.image === "string"
    && value.image.startsWith("/")
    && !value.image.startsWith("//")
    && value.image.length <= 500
    && (value.featured === undefined || typeof value.featured === "boolean")
    && Array.isArray(value.sections)
    && value.sections.length > 0
    && value.sections.every(isArticleSection);
}

function isResource(value: unknown): value is DownloadableMaterial {
    return isRecord(value)
        && typeof value.slug === "string"
        && typeof value.title === "string"
        && typeof value.description === "string"
        && ["modul", "infografik", "video"].includes(String(value.category))
        && ["pdf", "ppt", "mp4"].includes(String(value.format))
        && typeof value.topics === "string"
        && typeof value.filename === "string"
        && (
            value.coverImage === undefined
            || typeof value.coverImage === "string"
        );
}

function isQuestion(value: unknown): value is QuizQuestion {
  return isRecord(value)
    && typeof value.category === "string"
    && value.category.length > 0
    && typeof value.question === "string"
    && Array.isArray(value.options)
    && value.options.length > 1
    && value.options.every((option) => typeof option === "string")
    && typeof value.correctIndex === "number"
    && Number.isInteger(value.correctIndex)
    && value.correctIndex >= 0
    && value.correctIndex < value.options.length
    && typeof value.explanation === "string";
}

function isQuestionCategory(value: unknown): value is QuestionCategory {
  return isRecord(value)
    && typeof value.id === "string"
    && value.id.length > 0
    && typeof value.name === "string"
    && value.name.trim().length > 0;
}

function isGameListing(value: unknown): value is GameListing {
  return isRecord(value)
    && typeof value.id === "string"
    && /^[a-z0-9][a-z0-9-]{0,59}$/.test(value.id)
    && typeof value.category === "string"
    && value.category.trim().length > 0
    && value.category.length <= 80
    && typeof value.title === "string"
    && value.title.trim().length > 0
    && value.title.length <= 140
    && typeof value.description === "string"
    && value.description.trim().length > 0
    && value.description.length <= 1200
    && (value.image === null
      || (typeof value.image === "string"
        && value.image.startsWith("/")
        && !value.image.startsWith("//")
        && value.image.length <= 500))
    && typeof value.imageAlt === "string"
    && value.imageAlt.trim().length > 0
    && value.imageAlt.length <= 180
    && typeof value.href === "string"
    && /^\/permainan\/[a-z0-9][a-z0-9-]{0,100}$/.test(value.href)
    && typeof value.action === "string"
    && value.action.trim().length > 0
    && value.action.length <= 120
    && typeof value.enabled === "boolean";
}

type StoredSiteContent = Omit<SiteContent, "news" | "questionCategories" | "games"> & {
  news?: Article[];
  questionCategories?: QuestionCategory[];
  games?: GameListing[];
};

function isStoredSiteContent(value: unknown): value is StoredSiteContent {
  return isRecord(value)
    && Array.isArray(value.lessons)
    && value.lessons.every(isLesson)
    && Array.isArray(value.resources)
    && value.resources.every(isResource)
    && Array.isArray(value.questions)
    && value.questions.every(isQuestion)
    && (value.games === undefined
      || (Array.isArray(value.games)
        && value.games.length <= 100
        && value.games.every(isGameListing)))
    && (value.news === undefined
      || (Array.isArray(value.news) && value.news.every(isArticle)))
    && (value.questionCategories === undefined
      || (Array.isArray(value.questionCategories)
        && value.questionCategories.every(isQuestionCategory)))
    && (value.randomizeAnswers === undefined || typeof value.randomizeAnswers === "boolean");
}

export function isSiteContent(value: unknown): value is SiteContent {
  if (!isStoredSiteContent(value)
    || !value.questionCategories
    || !value.news
    || !value.games) return false;
  const categoryIds = new Set(value.questionCategories.map((category) => category.id));
  const articleIds = new Set(value.news.map((article) => article.id));
  const gameIds = new Set(value.games.map((game) => game.id));
  return value.questionCategories.length > 0
    && new Set(value.questionCategories.map((category) => category.id)).size === value.questionCategories.length
    && value.news.length > 0
    && articleIds.size === value.news.length
    && gameIds.size === value.games.length
    && value.questions.every((question) => categoryIds.has(question.category));
}

export function normalizeSiteContent(
    value: unknown
): SiteContent | null
{
    if (!isStoredSiteContent(value))
    {
        return null;
    }


    const lessons = value.lessons.map((storedLesson) =>
    {
        const {
            contentBlocks: _legacyContentBlocks,
            ...lesson
        } = storedLesson;

        return {
            ...lesson,
            slides: getLessonSlides(storedLesson),
            status: storedLesson.status ?? "published",
        };
    });


    const content: SiteContent = {
        ...value,
        lessons,
        news: value.news ?? defaultSiteContent.news,
        questionCategories:
            value.questionCategories ?? defaultQuestionCategories,
      games: value.games ?? defaultSiteContent.games,
  };


    return isSiteContent(content)
        ? content
        : null;
}

export function getDefaultSiteContent() {
  return structuredClone(defaultSiteContent);
}
