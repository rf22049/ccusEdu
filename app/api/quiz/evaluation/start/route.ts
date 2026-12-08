import { createHash, randomBytes } from "node:crypto";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import {
  ensureDatabase,
  getDatabasePool,
  parseDatabaseJson,
} from "@/lib/server/database";
import { consumeAdminLoginAttempt } from "@/lib/server/admin/auth";
import {
  randomizeQuestionAnswers,
  shuffleQuestions,
} from "@/lib/server/quiz-evaluation";
import { isSameOriginRequest } from "@/lib/server/http";
import { normalizeSiteContent } from "@/lib/site-content";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  const parsed = await readJsonBody(request, 2_048);
  if (!parsed.ok) return parsed.response;
  if (!isRecord(parsed.value)
    || typeof parsed.value.category !== "string"
    || parsed.value.category.length > 120
    || parsed.value.count !== 10) {
    return Response.json({ error: "Pengaturan evaluasi tidak valid." }, { status: 400 });
  }

  const { category, count } = parsed.value as { category: string; count: number };
  const address = request.headers.get("x-forwarded-for")
    ?? request.headers.get("x-real-ip");

  try {
    await ensureDatabase();
    if (!await consumeAdminLoginAttempt("public-quiz-evaluation", address)) {
      return Response.json(
        { error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result = await getDatabasePool().query(
      "SELECT content FROM site_content WHERE id = 1",
    );
    const content = normalizeSiteContent(parseDatabaseJson(result.rows[0]?.content));
    if (!content) throw new Error("Shared site content has an invalid structure.");
    if (category !== "all"
      && !content.questionCategories.some((questionCategory) => questionCategory.id === category)) {
      return Response.json({ error: "Kategori soal tidak ditemukan." }, { status: 400 });
    }

    const available = content.questions.filter(
      (question) => category === "all" || question.category === category,
    );
    if (available.length === 0) {
      return Response.json({ error: "Belum ada soal untuk kategori ini." }, { status: 400 });
    }

    const selected = shuffleQuestions(available)
      .slice(0, Math.min(count, available.length))
      .map((question) => content.randomizeAnswers
        ? randomizeQuestionAnswers(question)
        : question);
        
    const attemptToken = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(attemptToken).digest("hex");
    const expiresAt =
        Date.now() + (2 * 60 * 60 * 1000);

    const expiresAtUtc = new Date(expiresAt)
        .toISOString()
        .slice(0, 23)
        .replace("T", " ");

    await getDatabasePool().query(
      "DELETE FROM quiz_evaluation_attempts WHERE expires_at < UTC_TIMESTAMP(3) - INTERVAL 1 DAY",
    );

    await getDatabasePool().query(
        `INSERT INTO quiz_evaluation_attempts
          (token_hash, questions, result, created_at, expires_at, completed_at)
        VALUES (?, ?, NULL, UTC_TIMESTAMP(3), ?, NULL)`,
        [
            tokenHash,
            JSON.stringify(selected),
            expiresAtUtc,
        ],
    );

   return Response.json({
      attemptToken,

      expiresAt,

        questions: selected.map((question) => ({
            category: question.category,
            question: question.question,
            options: question.options,
        })),
    }, {
        headers: {
            "Cache-Control": "no-store",
        },
    });
  } catch (error) {
    return serviceUnavailable("Quiz evaluation start", error);
  }
}
