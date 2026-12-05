import "server-only";
import { randomInt } from "node:crypto";
import type { QuizQuestion } from "@/lib/site-content";

export type StoredEvaluationQuestion = QuizQuestion;

export function shuffleQuestions(questions: QuizQuestion[]) {
  const shuffled = [...questions];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function randomizeQuestionAnswers(question: QuizQuestion): QuizQuestion {
  const options = question.options.map((option, index) => ({ option, index }));
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
  }
  return {
    ...question,
    options: options.map(({ option }) => option),
    correctIndex: options.findIndex(({ index }) => index === question.correctIndex),
  };
}
