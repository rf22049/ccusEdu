import type { QuizQuestion } from "@/lib/site-content";

export type EvaluationQuestion = Omit<QuizQuestion, "correctIndex" | "explanation">;

export type EvaluationStartResponse = {
    attemptToken: string;
    expiresAt: number;
    questions: EvaluationQuestion[];
};

export type EvaluationResult = {
  score: number;
  correctCount: number;
  total: number;
  passed: boolean;
  correctAnswers: number[];
  explanations: string[];
  certificateId: string | null;
  certificateNumber: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEvaluationQuestion(value: unknown): value is EvaluationQuestion {
  return isRecord(value)
    && typeof value.category === "string"
    && typeof value.question === "string"
    && Array.isArray(value.options)
    && value.options.length > 1
    && value.options.every((option) => typeof option === "string");
}

export function isEvaluationStartResponse(value: unknown): value is EvaluationStartResponse {
  return isRecord(value)
    && typeof value.attemptToken === "string"
    && /^[A-Za-z0-9_-]{43}$/.test(value.attemptToken)
    && Array.isArray(value.questions)
    && value.questions.length > 0
    && value.questions.length <= 10
    && value.questions.every(isEvaluationQuestion)
    && typeof value.expiresAt === "number"
    && Number.isFinite(value.expiresAt)
    && value.expiresAt > 0;
}

export function isEvaluationResult(value: unknown): value is EvaluationResult {
  return isRecord(value)
    && typeof value.score === "number"
    && Number.isInteger(value.score)
    && value.score >= 0
    && value.score <= 100
    && typeof value.correctCount === "number"
    && Number.isInteger(value.correctCount)
    && value.correctCount >= 0
    && typeof value.total === "number"
    && Number.isInteger(value.total)
    && value.total >= 1
    && value.total <= 10
    && typeof value.passed === "boolean"
    && Array.isArray(value.correctAnswers)
    && value.correctAnswers.length === value.total
    && value.correctAnswers.every((answer) => Number.isInteger(answer) && answer >= 0)
    && Array.isArray(value.explanations)
    && value.explanations.length === value.total
    && value.explanations.every((explanation) => typeof explanation === "string")
    && (value.certificateId === null || typeof value.certificateId === "string")
    && (value.certificateNumber === null || typeof value.certificateNumber === "string");
}
