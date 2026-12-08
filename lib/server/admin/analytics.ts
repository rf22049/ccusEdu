import "server-only";
import type { AdminAnalyticsSummary } from "@/lib/analytics";
import { getDatabasePool, parseDatabaseJson } from "@/lib/server/database";

type CountRow = {
  total_page_views: number | string | null;
  total_visitors: number | string | null;
  active_visitors: number | string | null;
  active_sessions: number | string | null;
  duration_count: number | string | null;
  average_duration: number | string | null;
  quiz_count: number | string | null;
  evaluation_count: number | string | null;
  average_score: number | string | null;
  average_practice_duration: number | string | null;
};

function numberValue(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function getAdminAnalyticsSummary(): Promise<AdminAnalyticsSummary> {
  const pool = getDatabasePool();
  const [counts, retention, pages, questionEvents, downloads, history, progress] = await Promise.all([
    pool.query<CountRow>(
      `SELECT
         SUM(event_type = 'page-view') AS total_page_views,
         COUNT(DISTINCT CASE WHEN event_type = 'page-view' THEN visitor_id END) AS total_visitors,
         COUNT(DISTINCT CASE
           WHEN event_type = 'page-view'
             AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 MINUTE
           THEN visitor_id
         END) AS active_visitors,
         COUNT(DISTINCT CASE
           WHEN event_type = 'page-view'
             AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 MINUTE
           THEN session_id
         END) AS active_sessions,
         SUM(event_type = 'page-duration') AS duration_count,
         COALESCE(AVG(CASE
           WHEN event_type = 'page-duration'
           THEN CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.seconds')) AS DECIMAL(10, 2))
         END), 0) AS average_duration,
         SUM(event_type = 'quiz-result') AS quiz_count,
         SUM(event_type = 'quiz-result'
           AND JSON_UNQUOTE(JSON_EXTRACT(payload, '$.mode')) = 'evaluation'
         ) AS evaluation_count,
         COALESCE(AVG(CASE
           WHEN event_type = 'quiz-result'
           THEN CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.score')) AS DECIMAL(10, 2))
         END), 0) AS average_score,
          COALESCE(AVG(CASE
              WHEN event_type = 'quiz-result'
              AND JSON_UNQUOTE(
                  JSON_EXTRACT(payload, '$.mode')
              ) = 'practice'
              THEN CAST(
                  JSON_UNQUOTE(
                      JSON_EXTRACT(payload, '$.durationSeconds')
                  ) AS DECIMAL(10, 2)
              )
          END), 0) AS average_practice_duration
       FROM analytics_events
       WHERE created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY`,
    ),
    pool.query<{
      visitors: number | string;
      retained_visitors: number | string;
    }>(
      `SELECT COUNT(*) AS visitors,
         COALESCE(SUM(days > 1), 0) AS retained_visitors
       FROM (
         SELECT visitor_id, COUNT(DISTINCT DATE(created_at)) AS days
         FROM analytics_events
         WHERE event_type = 'page-view'
           AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY
         GROUP BY visitor_id
       ) AS visitor_days`,
    ),
    pool.query<{ path: string | null; visits: number | string }>(
      `SELECT path, COUNT(*) AS visits
       FROM analytics_events
       WHERE event_type = 'page-view'
         AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY
       GROUP BY path
       ORDER BY visits DESC, path ASC
       LIMIT 4`,
    ),
    pool.query<{ payload: unknown }>(
      `SELECT payload
       FROM analytics_events
       WHERE event_type = 'quiz-result'
         AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY`,
    ),
    pool.query<{ slug: string | null; downloads: number | string }>(
      `SELECT JSON_UNQUOTE(JSON_EXTRACT(payload, '$.slug')) AS slug, COUNT(*) AS downloads
       FROM analytics_events
       WHERE event_type = 'resource-download'
         AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY
       GROUP BY slug`,
    ),
    pool.query<{
      created_at: string | Date;
      mode: string;
      score: number | string;
      total: number | string;
      duration_seconds: number | string | null;
    }>(
      `SELECT created_at,
         JSON_UNQUOTE(JSON_EXTRACT(payload, '$.mode')) AS mode,
         CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.score')) AS UNSIGNED) AS score,
         CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.total')) AS UNSIGNED) AS total,
         CAST( JSON_UNQUOTE(JSON_EXTRACT(payload, '$.durationSeconds')) AS UNSIGNED) AS duration_seconds
       FROM analytics_events
       WHERE event_type = 'quiz-result'
         AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY
       ORDER BY created_at DESC
       LIMIT 20`,
    ),
    pool.query<{
      slug: string | null;
      users: number | string;
      completed_users: number | string;
      percent: number | string;
      duration_seconds: number | string | null;
    }>(
      `WITH ranked_progress AS (
         SELECT visitor_id,
           JSON_UNQUOTE(JSON_EXTRACT(payload, '$.slug')) AS slug,
           CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.completed')) AS DECIMAL(10, 2)) AS completed,
           CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.total')) AS DECIMAL(10, 2)) AS total,
           ROW_NUMBER() OVER (
             PARTITION BY visitor_id, JSON_UNQUOTE(JSON_EXTRACT(payload, '$.slug'))
             ORDER BY created_at DESC, id DESC
           ) AS position
         FROM analytics_events
         WHERE event_type = 'lesson-progress'
           AND created_at >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY
       )
       SELECT slug,
         COUNT(*) AS users,
         SUM(completed >= total) AS completed_users,
         COALESCE(AVG(100 * completed / NULLIF(total, 0)), 0) AS percent
       FROM ranked_progress
       WHERE position = 1
       GROUP BY slug`,
    ),
  ]);

  const countsRow = counts.rows[0];
  const visitorCount = numberValue(retention.rows[0]?.visitors);
  const retainedVisitorCount = numberValue(retention.rows[0]?.retained_visitors);
  const questionTotals = new Map<string, { attempts: number; correct: number }>();
  for (const row of questionEvents.rows) {
    const payload = parseDatabaseJson(row.payload);
    if (!isRecord(payload) || !Array.isArray(payload.questions)) continue;
    for (const answer of payload.questions) {
      if (!isRecord(answer) || typeof answer.text !== "string") continue;
      const current = questionTotals.get(answer.text) ?? { attempts: 0, correct: 0 };
      current.attempts += 1;
      if (answer.correct === true) current.correct += 1;
      questionTotals.set(answer.text, current);
    }
  }

  return {
    totalPageViews: numberValue(countsRow?.total_page_views),
    totalVisitors: numberValue(countsRow?.total_visitors),
    activeVisitors: numberValue(countsRow?.active_visitors),
    activeSessions: numberValue(countsRow?.active_sessions),
    durationCount: numberValue(countsRow?.duration_count),
    averageDuration: Math.round(numberValue(countsRow?.average_duration)),
    retainedVisitors: retainedVisitorCount,
    retentionRate: visitorCount ? Math.round((retainedVisitorCount / visitorCount) * 100) : 0,
    quizCount: numberValue(countsRow?.quiz_count),
    evaluationCount: numberValue(countsRow?.evaluation_count),
    averageScore: Math.round(numberValue(countsRow?.average_score)),
    averagePracticeDuration: Math.round(
        numberValue(countsRow?.average_practice_duration)
    ),
    topPages: pages.rows.map((row) => ({
      path: String(row.path ?? ""),
      visits: numberValue(row.visits),
    })),
    questionPerformance: Array.from(questionTotals, ([question, totals]) => ({
      question,
      ...totals,
    })),
    downloadsBySlug: Object.fromEntries(downloads.rows.map((row) => [
      String(row.slug ?? ""),
      numberValue(row.downloads),
    ])),
    quizHistory: history.rows.map((row) => ({
      at: new Date(row.created_at).getTime(),

      mode: row.mode === "evaluation"
          ? "evaluation" as const
          : "practice" as const,

      score: numberValue(row.score),

      total: numberValue(row.total),

      durationSeconds: row.duration_seconds === null
          ? null
          : numberValue(row.duration_seconds),
  })),
    lessonProgress: Object.fromEntries(progress.rows.map((row) => [
      String(row.slug ?? ""),
      {
        percent: Math.round(numberValue(row.percent)),
        completedUsers: numberValue(row.completed_users),
        totalUsers: numberValue(row.users),
      },
    ])),
  };
}
