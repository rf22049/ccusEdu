import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import {
  ensureDatabase,
  getDatabasePool,
  pruneExpiredAnalytics,
} from "@/lib/server/database";
import { isSameOriginRequest } from "@/lib/server/http";

function isIdentity(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{8,80}$/.test(value);
}

function isPath(value: unknown): value is string {
  return typeof value === "string"
    && value.startsWith("/")
    && value.length <= 240
    && !value.startsWith("/admin")
    && !/[\u0000-\u001f]/.test(value);
}

function isResourceSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(value);
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  const parsed = await readJsonBody(request, 32_768);
  if (!parsed.ok) return parsed.response;
  const event = parsed.value;
  if (!isRecord(event) || !isIdentity(event.visitorId) || !isIdentity(event.sessionId)) {
    return Response.json({ error: "Data analitik tidak valid." }, { status: 400 });
  }

  let eventType: string | null = null;
  let path: string | null = null;
  let payload: Record<string, unknown> | null = null;

  switch (event.type) {
    case "page-view":
      if (!isPath(event.path)) break;
      eventType = "page-view";
      path = event.path;
      payload = {};
      break;
    case "page-duration":
      if (!isPath(event.path)
        || typeof event.seconds !== "number"
        || !Number.isInteger(event.seconds)
        || Number(event.seconds) < 1
        || Number(event.seconds) > 86_400) break;
      eventType = "page-duration";
      path = event.path;
      payload = { seconds: event.seconds };
      break;
    case "quiz-result":
      if (!["practice", "evaluation"].includes(String(event.mode))
        || typeof event.score !== "number"
        || !Number.isInteger(event.score)
        || Number(event.score) < 0
        || Number(event.score) > 100
        || typeof event.total !== "number"
        || !Number.isInteger(event.total)
        || Number(event.total) < 1
        || Number(event.total) > 50
        || !Array.isArray(event.questions)
        || event.questions.length !== event.total
        || !event.questions.every((item) => isRecord(item)
        || (
            event.durationSeconds !== undefined
            && (
                typeof event.durationSeconds !== "number"
                || !Number.isInteger(event.durationSeconds)
                || event.durationSeconds < 0
                || event.durationSeconds > 86400
            )
        )
          && typeof item.text === "string"
          && item.text.trim().length > 0
          && item.text.length <= 500
          && typeof item.correct === "boolean")) break;
      eventType = "quiz-result";
      payload = {
          mode: event.mode,
          score: event.score,
          total: event.total,
          questions: event.questions,

          ...(typeof event.durationSeconds === "number"
              ? {
                  durationSeconds: event.durationSeconds,
              }
              : {}),
      };
      break;
    case "resource-download":
      if (!isResourceSlug(event.slug)) break;
      eventType = "resource-download";
      payload = { slug: event.slug };
      break;
    case "lesson-progress":
      if (!isResourceSlug(event.slug)
        || typeof event.completed !== "number"
        || typeof event.total !== "number"
        || !Number.isInteger(event.completed)
        || !Number.isInteger(event.total)
        || Number(event.total) < 1
        || Number(event.total) > 100
        || Number(event.completed) < 0
        || Number(event.completed) > Number(event.total)) break;
      eventType = "lesson-progress";
      payload = {
        slug: event.slug,
        completed: event.completed,
        total: event.total,
      };
      break;
    default:
      return Response.json({ error: "Jenis data analitik tidak dikenal." }, { status: 400 });
  }

  if (!eventType || !payload) {
    return Response.json({ error: "Data analitik tidak valid." }, { status: 400 });
  }

  try {
    await ensureDatabase();
    await pruneExpiredAnalytics();
    await getDatabasePool().query(
      `INSERT INTO analytics_events
         (event_type, visitor_id, session_id, path, payload, created_at)
       VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
      [
        eventType,
        event.visitorId,
        event.sessionId,
        path,
        JSON.stringify(payload),
      ],
    );
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return serviceUnavailable("Shared analytics write", error);
  }
}
