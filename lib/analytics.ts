export type AnalyticsEvent =
  | {
      type: "page-view";
      at: number;
      sessionId: string;
      visitorId: string;
      path: string;
    }
  | {
      type: "page-duration";
      at: number;
      sessionId: string;
      visitorId: string;
      path: string;
      seconds: number;
    }
  | {
      type: "quiz-result";
      at: number;
      sessionId: string;
      visitorId: string;
      mode: "practice" | "evaluation";
      score: number;
      total: number;
      questions: { text: string; correct: boolean }[];
      durationSeconds?: number;
    }
  | {
      type: "resource-download";
      at: number;
      sessionId: string;
      visitorId: string;
      slug: string;
    }
  | {
      type: "lesson-progress";
      at: number;
      sessionId: string;
      visitorId: string;
      slug: string;
      completed: number;
      total: number;
    };

export type AdminAnalyticsSummary = {
  totalPageViews: number;
  totalVisitors: number;
  activeVisitors: number;
  activeSessions: number;
  durationCount: number;
  averageDuration: number;
  retainedVisitors: number;
  retentionRate: number;
  quizCount: number;
  evaluationCount: number;
  averageScore: number;
  topPages: { path: string; visits: number }[];
  questionPerformance: { question: string; attempts: number; correct: number }[];
  downloadsBySlug: Record<string, number>;
  quizHistory: {
      at: number;
      mode: "practice" | "evaluation";
      score: number;
      total: number;
      durationSeconds: number | null;
  }[];
  lessonProgress: Record<string, { percent: number; completedUsers: number; totalUsers: number }>;
  averagePracticeDuration: number;
};

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isAdminAnalyticsSummary(value: unknown): value is AdminAnalyticsSummary {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const summary = value as Record<string, unknown>;
  const scalarKeys: (keyof AdminAnalyticsSummary)[] = [
    "totalPageViews",
    "totalVisitors",
    "activeVisitors",
    "activeSessions",
    "durationCount",
    "averageDuration",
    "retainedVisitors",
    "retentionRate",
    "quizCount",
    "evaluationCount",
    "averageScore",
    "averagePracticeDuration",
  ];
  if (!scalarKeys.every((key) => isFiniteNumber(summary[key]))) return false;
  if (!Array.isArray(summary.topPages) || !summary.topPages.every((item) => (
    typeof item === "object" && item !== null
      && "path" in item && typeof item.path === "string"
      && "visits" in item && isFiniteNumber(item.visits)
  ))) return false;
  if (!Array.isArray(summary.questionPerformance) || !summary.questionPerformance.every((item) => (
    typeof item === "object" && item !== null
      && "question" in item && typeof item.question === "string"
      && "attempts" in item && isFiniteNumber(item.attempts)
      && "correct" in item && isFiniteNumber(item.correct)
  ))) return false;
  if (!Array.isArray(summary.quizHistory) || !summary.quizHistory.every((item) => (
    typeof item === "object" && item !== null
      && "at" in item && isFiniteNumber(item.at)
      && "mode" in item && (item.mode === "practice" || item.mode === "evaluation")
      && "score" in item && isFiniteNumber(item.score)
      && "total" in item && isFiniteNumber(item.total)
      && "durationSeconds" in item
      && (
          item.durationSeconds === null
          || isFiniteNumber(item.durationSeconds)
      )
  ))) return false;
  if (typeof summary.downloadsBySlug !== "object" || summary.downloadsBySlug === null
    || Array.isArray(summary.downloadsBySlug)
    || !Object.values(summary.downloadsBySlug).every(isFiniteNumber)) return false;
  if (typeof summary.lessonProgress !== "object" || summary.lessonProgress === null
    || Array.isArray(summary.lessonProgress)) return false;
  return Object.values(summary.lessonProgress).every((progress) => (
    typeof progress === "object" && progress !== null
      && "percent" in progress && isFiniteNumber(progress.percent)
      && "completedUsers" in progress && isFiniteNumber(progress.completedUsers)
      && "totalUsers" in progress && isFiniteNumber(progress.totalUsers)
  ));
}

function createId() {
  return window.crypto.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getIdentity() {
  let visitorId = window.localStorage.getItem("ccus-analytics-visitor");
  if (!visitorId) {
    visitorId = createId();
    window.localStorage.setItem("ccus-analytics-visitor", visitorId);
  }

  let sessionId = window.sessionStorage.getItem("ccus-analytics-session");
  if (!sessionId) {
    sessionId = createId();
    window.sessionStorage.setItem("ccus-analytics-session", sessionId);
  }

  return { visitorId, sessionId };
}

export function recordPageView(path: string) {
  const identity = getIdentity();
  recordEvent({ type: "page-view", ...identity, path, at: Date.now() });
}

export function recordPageDuration(path: string, seconds: number) {
  if (seconds < 1) return;
  const identity = getIdentity();
  recordEvent({
    type: "page-duration",
    ...identity,
    path,
    seconds: Math.round(seconds),
    at: Date.now(),
  });
}

export function recordQuizResult(result: {
  mode: "practice" | "evaluation";
  score: number;
  total: number;
  questions: { text: string; correct: boolean }[];
}) {
  const identity = getIdentity();
  recordEvent({ type: "quiz-result", ...identity, ...result, at: Date.now() });
}

export function recordResourceDownload(slug: string) {
  const identity = getIdentity();
  recordEvent({ type: "resource-download", ...identity, slug, at: Date.now() });
}

export function recordLessonProgress(slug: string, completed: number, total: number) {
  const identity = getIdentity();
  recordEvent({
    type: "lesson-progress",
    ...identity,
    slug,
    completed,
    total,
    at: Date.now(),
  });
}

function recordEvent(event: AnalyticsEvent) {
  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    keepalive: event.type === "page-duration",
  }).then((response) => {
    if (!response.ok) {
      throw new Error(`Analitik bersama gagal disimpan (HTTP ${response.status}).`);
    }
  }).catch((error: unknown) => {
    console.error("Analitik bersama tidak dapat disimpan.", error);
  });
}
