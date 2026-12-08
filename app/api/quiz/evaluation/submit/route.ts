import { createHash, randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { isRecord, readJsonBody, serviceUnavailable } from "@/lib/server/api";
import {
  ensureDatabase,
  getDatabasePool,
  parseDatabaseJson,
} from "@/lib/server/database";
import { isSameOriginRequest } from "@/lib/server/http";
import { isEvaluationResult, type EvaluationResult } from "@/lib/quiz-evaluation";
import type { QuizQuestion } from "@/lib/site-content";

type AttemptRow = RowDataPacket & {
  questions: unknown;
  result: unknown;
  is_expired: number;
};

type SequenceRow = RowDataPacket & {
  last_number: number;
};

type CertificateDateRow = RowDataPacket & {
  certificate_year: number;
  certificate_month: number;
};

type SubmissionOutcome =
  | { status: 200; result: EvaluationResult }
  | { status: 400 | 404 | 410; error: string };

function isStoredQuestion(value: unknown): value is QuizQuestion {
  return isRecord(value)
    && typeof value.category === "string"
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

function romanMonth(month: number) {
  const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const numeral = numerals[month - 1];
  if (!numeral) throw new Error("Certificate issue month is invalid.");
  return numeral;
}

async function issueCertificate(
  connection: PoolConnection,
  name: string,
  score: number,
  tokenHash: string,
) {
  const [dateRows] = await connection.execute<CertificateDateRow[]>(
    `SELECT YEAR(UTC_TIMESTAMP()) AS certificate_year,
            MONTH(UTC_TIMESTAMP()) AS certificate_month`,
  );
  const issueDate = dateRows[0];
  if (!issueDate) throw new Error("Could not determine certificate issue date.");

  await connection.execute(
    `INSERT IGNORE INTO ccs_certificate_sequences (certificate_year, last_number)
     VALUES (?, 0)`,
    [issueDate.certificate_year],
  );
  const [sequenceRows] = await connection.execute<SequenceRow[]>(
    `SELECT last_number FROM ccs_certificate_sequences
     WHERE certificate_year = ?
     FOR UPDATE`,
    [issueDate.certificate_year],
  );
  const sequence = Number(sequenceRows[0]?.last_number);
  if (!Number.isSafeInteger(sequence) || sequence < 0 || sequence >= 4_294_967_295) {
    throw new Error("Certificate sequence is invalid or exhausted.");
  }
  const nextNumber = sequence + 1;
  await connection.execute(
    `UPDATE ccs_certificate_sequences
     SET last_number = ?
     WHERE certificate_year = ?`,
    [nextNumber, issueDate.certificate_year],
  );

  const certificateId = randomUUID();
  const certificateNumber = [
    String(nextNumber).padStart(3, "0"),
    "CCS-EDU",
    romanMonth(Number(issueDate.certificate_month)),
    String(issueDate.certificate_year),
  ].join("/");
  await connection.execute(
    `INSERT INTO ccs_certificates
       (id, certificate_number, recipient_name, score, issued_at, attempt_hash)
     VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3), ?)`,
    [certificateId, certificateNumber, name, score, tokenHash],
  );
  return { certificateId, certificateNumber };
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  }

  const parsed = await readJsonBody(request, 4_096);
  if (!parsed.ok) return parsed.response;
  if (!isRecord(parsed.value)
    || typeof parsed.value.attemptToken !== "string"
    || !/^[A-Za-z0-9_-]{43}$/.test(parsed.value.attemptToken)
    || typeof parsed.value.name !== "string"
    || !Array.isArray(parsed.value.answers)
    || parsed.value.answers.length < 1
    || parsed.value.answers.length > 10
    || !parsed.value.answers.every((answer) => typeof answer === "number" && Number.isInteger(answer) && answer >= -1)) {
      return Response.json({ error: "Data evaluasi tidak valid." }, { status: 400 });
  }

  const name = parsed.value.name.trim();
  if (name.length < 2 || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) {
    return Response.json(
      { error: "Masukkan nama lengkap yang valid untuk sertifikat." },
      { status: 400 },
    );
  }

  const tokenHash = createHash("sha256").update(parsed.value.attemptToken).digest("hex");
  const answers = parsed.value.answers as number[];

  try {
    await ensureDatabase();
    const outcome = await getDatabasePool().transaction<SubmissionOutcome>(async (connection) => {
      const [attemptRows] = await connection.execute<AttemptRow[]>(
        `SELECT questions, result, expires_at <= UTC_TIMESTAMP(3) AS is_expired
         FROM quiz_evaluation_attempts
         WHERE token_hash = ?
         FOR UPDATE`,
        [tokenHash],
      );
      const attempt = attemptRows[0];
      if (!attempt) return { status: 404, error: "Percobaan evaluasi tidak ditemukan." };

      const savedResult = parseDatabaseJson(attempt.result);
      if (savedResult !== null) {
        if (!isEvaluationResult(savedResult)) {
          throw new Error("Stored quiz evaluation result has an invalid structure.");
        }
        if (savedResult.certificateId && savedResult.certificateNumber) {
          return { status: 200, result: savedResult };
        }

        const certificate = await issueCertificate(
          connection,
          name,
          savedResult.score,
          tokenHash,
        );
        const result = { ...savedResult, ...certificate };
        await connection.execute(
          `UPDATE quiz_evaluation_attempts
           SET result = ?, completed_at = COALESCE(completed_at, UTC_TIMESTAMP(3))
           WHERE token_hash = ?`,
          [JSON.stringify(result), tokenHash],
        );
        return { status: 200, result };
      }
      if (Number(attempt.is_expired)) {
        return { status: 410, error: "Waktu evaluasi habis. Silakan mulai ulang." };
      }

      const storedQuestions = parseDatabaseJson(attempt.questions);
      if (!Array.isArray(storedQuestions) || !storedQuestions.every(isStoredQuestion)) {
        throw new Error("Stored quiz evaluation questions have an invalid structure.");
      }
      if (
          answers.length !== storedQuestions.length
          || answers.some(
              (answer, index) =>
                  answer < -1
                  || answer >= storedQuestions[index].options.length
          )
      ) {
        return { status: 400, error: "Jawaban tidak sesuai dengan soal evaluasi." };
      }

      const correctAnswers = storedQuestions.map((question) => question.correctIndex);
      const correctCount = answers.reduce(
        (total, answer, index) => total + Number(answer === correctAnswers[index]),
        0,
      );
      const score = Math.round((correctCount / storedQuestions.length) * 100);
      const passed = score >= 80;
      const certificate = await issueCertificate(connection, name, score, tokenHash);

      const result: EvaluationResult = {
        score,
        correctCount,
        total: storedQuestions.length,
        passed,
        correctAnswers,
        explanations: storedQuestions.map((question) => question.explanation),
        ...certificate,
      };
      await connection.execute(
        `UPDATE quiz_evaluation_attempts
         SET result = ?, completed_at = UTC_TIMESTAMP(3)
         WHERE token_hash = ?`,
        [JSON.stringify(result), tokenHash],
      );
      return { status: 200, result };
    });

    if (outcome.status !== 200) {
      return Response.json(
        { error: outcome.error },
        { status: outcome.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(outcome.result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serviceUnavailable("Quiz evaluation submission", error);
  }
}
