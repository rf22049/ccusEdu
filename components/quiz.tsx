"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import SiteSelect from "@/components/site-select";
import { recordQuizResult } from "@/lib/analytics";
import type { QuizQuestion } from "@/lib/site-content";
import {
  isEvaluationResult,
  isEvaluationStartResponse,
  type EvaluationResult,
} from "@/lib/quiz-evaluation";
import { useSiteContent } from "@/lib/use-site-content";

type QuizMode = "practice" | "evaluation";
type QuizDisplayQuestion = Omit<QuizQuestion, "correctIndex" | "explanation"> & {
  correctIndex?: number;
  explanation?: string;
};

export default function Quiz() {
  const [category, setCategory] = useState("all");
  const [count, setCount] = useState(5);
  const [mode, setMode] = useState<QuizMode>("practice");
  const [questions, setQuestions] = useState<QuizDisplayQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [certificateName, setCertificateName] = useState("");
  const [attemptToken, setAttemptToken] = useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const {
    questions: questionBank,
    questionCategories,
    randomizeAnswers = false,
  } = useSiteContent();

  const available = useMemo(
    () => questionBank.filter((question) => category === "all" || question.category === category),
    [category, questionBank],
  );
  const calculatedCorrectCount = questions.reduce(
    (total, question, index) => total
      + Number(question.correctIndex !== undefined && answers[index] === question.correctIndex),
    0,
  );
  const correctCount = evaluationResult?.correctCount ?? calculatedCorrectCount;
  const score = evaluationResult?.score
    ?? (questions.length ? Math.round((correctCount / questions.length) * 100) : 0);
  const selectedQuestion = questions[current];
  const selectedAnswer = answers[current];

  async function startQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestError("");
    setEvaluationResult(null);

    if (mode === "evaluation") {
      if (certificateName.trim().length < 2) {
        setRequestError("Masukkan nama lengkap untuk sertifikat sebelum memulai evaluasi.");
        return;
      }

      setIsStarting(true);
      try {
        const response = await fetch("/api/quiz/evaluation/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category, count }),
        });
        const payload: unknown = await response.json();
        if (!response.ok) {
          setRequestError(
            typeof payload === "object"
              && payload !== null
              && "error" in payload
              && typeof payload.error === "string"
              ? payload.error
              : "Evaluasi tidak dapat dimulai. Coba lagi.",
          );
          return;
        }
        if (!isEvaluationStartResponse(payload)) {
          setRequestError("Server mengirim soal evaluasi dengan format yang tidak valid.");
          return;
        }

        setAttemptToken(payload.attemptToken);
        setQuestions(payload.questions);
        setAnswers(Array(payload.questions.length).fill(null));
        setCurrent(0);
        setFinished(false);
        setShowReview(false);
      } catch (error) {
        setRequestError(
          error instanceof Error
            ? `Tidak dapat memulai evaluasi: ${error.message}`
            : "Tidak dapat memulai evaluasi. Periksa koneksi lalu coba lagi.",
        );
      } finally {
        setIsStarting(false);
      }
      return;
    }

    const newQuestions = available.slice(0, count).map((question): QuizDisplayQuestion => {
      if (!randomizeAnswers) return question;
      const options = question.options.map((option, index) => ({ option, index }));
      for (let index = options.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
      }
      return {
        ...question,
        options: options.map(({ option }) => option),
        correctIndex: options.findIndex(({ index }) => index === question.correctIndex),
      };
    });
    setAttemptToken(null);
    setQuestions(newQuestions);
    setAnswers(Array(newQuestions.length).fill(null));
    setCurrent(0);
    setFinished(false);
    setShowReview(false);
  }

  function restartQuiz() {
    setCategory("all");
    setCount(5);
    setMode("practice");
    setFinished(false);
    setQuestions([]);
    setAnswers([]);
    setCurrent(0);
    setShowReview(false);
    setCertificateName("");
    setAttemptToken(null);
    setEvaluationResult(null);
    setRequestError("");
    setIsStarting(false);
    setIsSubmitting(false);
  }

  async function finishQuiz() {
    if (mode === "evaluation") {
      if (!attemptToken) {
        setRequestError("Sesi evaluasi tidak ditemukan. Silakan mulai ulang.");
        return;
      }
      if (certificateName.trim().length < 2) {
        setRequestError("Masukkan nama lengkap untuk sertifikat.");
        return;
      }

      setRequestError("");
      setIsSubmitting(true);
      try {
        const response = await fetch("/api/quiz/evaluation/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptToken,
            name: certificateName.trim(),
            answers,
          }),
        });
        const payload: unknown = await response.json();
        if (!response.ok) {
          setRequestError(
            typeof payload === "object"
              && payload !== null
              && "error" in payload
              && typeof payload.error === "string"
              ? payload.error
              : "Jawaban evaluasi tidak dapat dikirim. Coba lagi.",
          );
          return;
        }
        if (!isEvaluationResult(payload)) {
          setRequestError("Server mengirim hasil evaluasi dengan format yang tidak valid.");
          return;
        }

        setQuestions((currentQuestions) => currentQuestions.map((question, index) => ({
          ...question,
          correctIndex: payload.correctAnswers[index],
          explanation: payload.explanations[index],
        })));
        setEvaluationResult(payload);
        recordQuizResult({
          mode: "evaluation",
          score: payload.score,
          total: payload.total,
          questions: questions.map((question, index) => ({
            text: question.question,
            correct: answers[index] === payload.correctAnswers[index],
          })),
        });
        setFinished(true);
      } catch (error) {
        setRequestError(
          error instanceof Error
            ? `Jawaban tidak dapat dikirim: ${error.message}`
            : "Jawaban tidak dapat dikirim. Periksa koneksi lalu coba lagi.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    recordQuizResult({
      mode: "practice",
      score,
      total: questions.length,
      questions: questions.map((question, index) => ({
        text: question.question,
        correct: answers[index] === question.correctIndex,
      })),
    });
    setFinished(true);
  }

  return (
    <main className="quiz-page" data-quiz-app>
      <div className="container quiz-shell">
        <header className="quiz-heading">
          <div className="quiz-heading-copy">
            <span className="quiz-kicker">BELAJAR SAMBIL BERMAIN</span>
            <h1>Uji Pemahaman</h1>
            <h2>Seberapa Paham Kamu tentang CCUS?</h2>
            <p>Kerjakan soal pilihan ganda dan lihat sejauh mana pemahamanmu.</p>
          </div>
          
          <div className="quiz-mascot-stage">
              <div className="quiz-mascot-halo" />

              <span className="quiz-mascot-label">
                  READY TO PLAY
              </span>

              <Image
                  className="quiz-mascot"
                  src="/assets/coco_game_education/Coco_Fight.png"
                  alt="Coco siap menemani Uji Pemahaman"
                  width={1254}
                  height={1254}
                  priority
              />

              <div className="quiz-mascot-caption">
                  <span className="quiz-mascot-caption-icon">✦</span>

                  <div>
                      <strong>Coco Challenge</strong>
                      <span>Test your knowledge!</span>
                  </div>
              </div>
          </div>
        </header>

        {questions.length === 0 && (
          <section className="quiz-panel quiz-setup-panel" data-quiz-setup>
            <form onSubmit={startQuiz}>
              <div className="quiz-settings">
                <div className="quiz-fields">
                  <div className="quiz-field">
                    <span>Pilih Kategori Materi</span>
                    <SiteSelect
                      ariaLabel="Pilih Kategori Materi"
                      value={category}
                      options={[
                        { value: "all", label: "Semua Materi" },
                        ...questionCategories.map((questionCategory) => ({
                          value: questionCategory.id,
                          label: questionCategory.name,
                        })),
                      ]}
                      onChange={(nextCategory) => {
                        setCategory(nextCategory);
                        if (nextCategory !== "all") setCount(5);
                      }}
                    />
                  </div>
                  <div className="quiz-field">
                    <span>Jumlah Soal</span>
                    <SiteSelect
                      ariaLabel="Jumlah Soal"
                      value={String(count)}
                      options={[
                        { value: "5", label: "5 Soal" },
                        { value: "10", label: "10 Soal", disabled: available.length < 10 },
                      ]}
                      onChange={(nextCount) => setCount(Number(nextCount))}
                    />
                    {available.length < count && <small>Hanya {available.length} soal tersedia. Semua soal yang tersedia akan digunakan.</small>}
                  </div>
                  {mode === "evaluation" && (
                    <label className="quiz-field" htmlFor="quiz-certificate-name">
                      <span>Nama lengkap untuk sertifikat</span>
                      <input
                        id="quiz-certificate-name"
                        className="quiz-name-input"
                        type="text"
                        autoComplete="name"
                        maxLength={120}
                        value={certificateName}
                        onChange={(event) => setCertificateName(event.target.value)}
                        required
                      />
                      <small>Nama ini dicantumkan pada sertifikat setelah evaluasi selesai.</small>
                    </label>
                  )}
                </div>
                <fieldset className="quiz-mode">
                  <legend>Mode</legend>
                  <label className="quiz-mode-option">
                    <input type="radio" name="quiz-mode" checked={mode === "practice"} onChange={() => setMode("practice")} />
                    <span className="quiz-radio" aria-hidden="true" />
                    <span><strong>Latihan</strong><small>Tidak dinilai</small></span>
                  </label>
                  <label className="quiz-mode-option">
                    <input type="radio" name="quiz-mode" checked={mode === "evaluation"} onChange={() => setMode("evaluation")} />
                    <span className="quiz-radio" aria-hidden="true" />
                    <span><strong>Evaluasi</strong><small>Dengan nilai</small></span>
                  </label>
                </fieldset>
              </div>
              <button className="quiz-button quiz-button-primary quiz-start-button" type="submit" disabled={isStarting}>
                {isStarting ? "Menyiapkan Evaluasi..." : "Mulai Ujian"} <span aria-hidden="true">→</span>
              </button>
              {requestError && <p className="quiz-request-error" role="alert">{requestError}</p>}
            </form>
          </section>
        )}

        {selectedQuestion && !finished && (
          <section className="quiz-panel quiz-question-panel" data-quiz-question>
            <div className="quiz-progress-heading">
              <span className="quiz-mode-label">{mode === "evaluation" ? "Mode evaluasi" : "Mode latihan"}</span>
              <span>Soal {current + 1} dari {questions.length}</span>
            </div>
            <div className="quiz-progress-track" role="progressbar" aria-label="Progress kuis" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((current + 1) / questions.length) * 100)}>
              <span style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
            </div>
            <h2 className="quiz-question-title">{selectedQuestion.question}</h2>
            <div className="quiz-options" role="group" aria-label="Pilihan jawaban">
              {selectedQuestion.options.map((option, index) => (
                <label className="quiz-option" key={option}>
                  <input
                    type="radio"
                    name={`quiz-answer-${current}`}
                    value={index}
                    checked={selectedAnswer === index}
                    onChange={() => setAnswers((previous) => previous.map((answer, answerIndex) => answerIndex === current ? index : answer))}
                  />
                  <span className="quiz-option-content">
                    <span className="quiz-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                    <span>{option}</span>
                  </span>
                </label>
              ))}
            </div>
            {mode === "practice" && selectedAnswer !== null && selectedAnswer !== undefined && (
              <div className={`quiz-feedback${selectedAnswer === selectedQuestion.correctIndex ? " is-correct" : " is-wrong"}`} role="status" aria-live="polite">
                <strong>{selectedAnswer === selectedQuestion.correctIndex ? "Jawaban kamu benar!" : "Belum tepat."}</strong>
                <p>{selectedQuestion.explanation}</p>
              </div>
            )}
            <div className="quiz-question-actions">
              {current > 0 && (
                <button className="quiz-button quiz-button-secondary" type="button" onClick={() => setCurrent((index) => index - 1)}>← Sebelumnya</button>
              )}
              <button
                className="quiz-button quiz-button-primary"
                type="button"
                disabled={selectedAnswer === null || selectedAnswer === undefined || isSubmitting}
                onClick={() => {
                  if (current === questions.length - 1) {
                    void finishQuiz();
                  } else setCurrent((index) => index + 1);
                }}
              >
                {isSubmitting
                  ? "Memeriksa Jawaban..."
                  : current === questions.length - 1
                    ? "Lihat Hasil"
                    : "Lanjut"} <span aria-hidden="true">→</span>
              </button>
            </div>
            {requestError && <p className="quiz-request-error" role="alert">{requestError}</p>}
          </section>
        )}

        {finished && (
          <section className="quiz-panel quiz-results-panel" aria-labelledby="quiz-results-title" data-quiz-results>
            <div className="quiz-results-main">
              <div className="quiz-score-ring" role="img" aria-label={mode === "evaluation" ? `Skor kamu ${score}%` : `Latihan selesai, ${correctCount} jawaban benar`} style={{ "--score": `${mode === "evaluation" ? score : 100}%` } as React.CSSProperties}>
                <span>{mode === "evaluation" ? `${score}%` : `${correctCount}/${questions.length}`}</span>
                <small>{mode === "evaluation" ? `dari ${questions.length} soal` : "jawaban benar"}</small>
              </div>
              <div className="quiz-results-copy">
                <span className="quiz-mode-label">{mode === "evaluation" ? "Mode evaluasi" : "Mode latihan"}</span>
                <h2 id="quiz-results-title">{mode === "evaluation" && score < 80 ? "Terus Belajar!" : mode === "evaluation" ? "Bagus!" : "Latihan Selesai!"}</h2>
                <p>{mode === "evaluation"
                  ? score >= 80
                    ? "Kamu sudah memahami konsep dasar CCUS dengan baik. Terus pelajari materi lainnya untuk memperdalam pemahamanmu."
                  : "Tetap semangat! Pelajari kembali materi CCUS, lalu coba lagi untuk melihat perkembanganmu. Sertifikat penyelesaian tetap tersedia."
                  : "Kamu sudah menyelesaikan latihan. Pelajari pembahasan untuk memahami setiap jawaban."}</p>
                {evaluationResult?.certificateNumber && (
                  <p className="quiz-certificate-number">
                    Sertifikat {evaluationResult.certificateNumber} diterbitkan atas nama {certificateName.trim()}.
                  </p>
                )}
                <div className="quiz-result-actions">
                  <button className="quiz-button quiz-button-primary" type="button" aria-expanded={showReview} aria-controls="quiz-review-list" onClick={() => setShowReview((visible) => !visible)}>
                    {showReview ? "Tutup Pembahasan" : "Lihat Pembahasan"}
                  </button>
                  {evaluationResult?.certificateId && (
                    <a
                      className="quiz-button quiz-button-primary quiz-certificate-download"
                      href={`/api/certificates/${evaluationResult.certificateId}`}
                    >
                      Unduh Sertifikat
                    </a>
                  )}
                  {mode === "evaluation" && evaluationResult && !evaluationResult.certificateId && (
                    <button
                      className="quiz-button quiz-button-primary quiz-certificate-download"
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void finishQuiz()}
                    >
                      {isSubmitting ? "Menerbitkan Sertifikat..." : "Terbitkan Sertifikat"}
                    </button>
                  )}
                  <button className="quiz-button quiz-button-secondary" type="button" onClick={restartQuiz}><span aria-hidden="true">↻</span> Ulangi Ujian</button>
                </div>
                {requestError && <p className="quiz-request-error" role="alert">{requestError}</p>}
              </div>
            </div>
            <div className="quiz-review-summary">
              <strong className="quiz-summary-heading"><span aria-hidden="true">▣</span> Ringkasan Jawaban</strong>
              <div className="quiz-summary-counts">
                <span className="quiz-summary-count is-correct"><span className="quiz-summary-icon" aria-hidden="true">✓</span><span><strong>{correctCount}</strong> Jawaban Benar</span></span>
                <span className="quiz-summary-count is-wrong"><span className="quiz-summary-icon" aria-hidden="true">×</span><span><strong>{questions.length - correctCount}</strong> Jawaban Salah</span></span>
              </div>
            </div>
            {showReview && (
              <div className="quiz-review-list" id="quiz-review-list">
                {questions.map((question, index) => {
                  const isCorrect = answers[index] === question.correctIndex;
                  return (
                    <article className={`quiz-review-item${isCorrect ? " is-correct" : " is-wrong"}`} key={question.question}>
                      <strong>{index + 1}. {question.question}</strong>
                      <p className="quiz-review-answer">
                        Jawaban kamu: {question.options[answers[index] ?? 0]}
                        {!isCorrect && question.correctIndex !== undefined && <> · Jawaban benar: {question.options[question.correctIndex]}</>}
                      </p>
                      {question.explanation && <p>{question.explanation}</p>}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
