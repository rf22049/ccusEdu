"use client";

import Image from "next/image";
import {
    useEffect,
    useMemo,
    useState,
    useSyncExternalStore,
} from "react";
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

/* =====================================================
   QUIZ — SAVED ATTEMPT
===================================================== */

const QUIZ_SAVE_KEY = "ccus-edu-saved-quiz-v1";

type SavedQuizAttempt = {
    version: 1;

    mode: "practice";

    category: string;

    count: number;

    durationSeconds?: number;

    questions: QuizDisplayQuestion[];

    answers: (number | null)[];

    current: number;

    certificateName: string;

    attemptToken: string | null;

    startedAt: number;

    savedAt: number;
};

/* =====================================================
   VALIDATE SAVED DATA
===================================================== */

function isQuizDisplayQuestion(
    value: unknown
): value is QuizDisplayQuestion
{
    if (
        typeof value !== "object"
        || value === null
        || Array.isArray(value)
    )
    {
        return false;
    }

    const question = value as Record<string, unknown>;

    if (
        typeof question.category !== "string"
        || typeof question.question !== "string"
        || !Array.isArray(question.options)
        || question.options.length < 2
        || !question.options.every(
            (option) => typeof option === "string"
        )
    )
    {
        return false;
    }

    return (
        typeof question.correctIndex === "undefined"
        || (
            typeof question.correctIndex === "number"
            && Number.isInteger(question.correctIndex)
            && question.correctIndex >= 0
            && question.correctIndex < question.options.length
        )
    )
    && (
        typeof question.explanation === "undefined"
        || typeof question.explanation === "string"
    );
}


function isSavedQuizAttempt(
    value: unknown
): value is SavedQuizAttempt
{
    if (
        typeof value !== "object"
        || value === null
        || Array.isArray(value)
    )
    {
        return false;
    }

    const item = value as Record<string, unknown>;

    if (
        item.version !== 1
        || item.mode !== "practice"
        || typeof item.category !== "string"
        || typeof item.count !== "number"
        || !Number.isInteger(item.count)
        || ![5, 10].includes(item.count)
        || (item.durationSeconds !== undefined && (typeof item.durationSeconds !== "number"
        || !Number.isInteger(item.durationSeconds)
        || item.durationSeconds < 0
        || item.durationSeconds > 86400))
        || typeof item.certificateName !== "string"
        || typeof item.startedAt !== "number"
        || !Number.isFinite(item.startedAt)
        || typeof item.savedAt !== "number"
        || !Number.isFinite(item.savedAt)
    )
    {
        return false;
    }

    if (
        !Array.isArray(item.questions)
        || !item.questions.every(isQuizDisplayQuestion)
        || item.questions.length < 1
        || item.questions.length > 10
    )
    {
        return false;
    }

    if (
        !Array.isArray(item.answers)
        || item.answers.length !== item.questions.length
    )
    {
        return false;
    }

    const questions = item.questions as QuizDisplayQuestion[];

    if (
        !item.answers.every(
            (answer, index) =>
                answer === null
                || (
                    typeof answer === "number"
                    && Number.isInteger(answer)
                    && answer >= 0
                    && answer < questions[index].options.length
                )
        )
    )
    {
        return false;
    }

    if (
        typeof item.current !== "number"
        || !Number.isInteger(item.current)
        || item.current < 0
        || item.current >= questions.length
    )
    {
        return false;
    }

    if (
        item.mode === "practice"
        && item.attemptToken !== null
    )
    {
        return false;
    }

    return true;
}

type QuizStorageSnapshot = {
    loaded: boolean;
    attempt: SavedQuizAttempt | null;
    error: string | null;
    invalid: boolean;
    rawValue: string | null;
};

const QUIZ_STORAGE_EVENT = "ccus-quiz-storage-change";
const SERVER_QUIZ_STORAGE_SNAPSHOT: QuizStorageSnapshot = {
    loaded: false,
    attempt: null,
    error: null,
    invalid: false,
    rawValue: null,
};

let quizStorageError: string | null = null;
let cachedQuizStorageSnapshot = SERVER_QUIZ_STORAGE_SNAPSHOT;

function getQuizStorageSnapshot(): QuizStorageSnapshot {
    let rawValue: string | null = null;
    try {
        rawValue = window.localStorage.getItem(QUIZ_SAVE_KEY);
    } catch {
        // Browser storage may be unavailable.
    }

    if (
        cachedQuizStorageSnapshot.loaded
        && cachedQuizStorageSnapshot.rawValue === rawValue
        && cachedQuizStorageSnapshot.error === quizStorageError
    ) {
        return cachedQuizStorageSnapshot;
    }

    let attempt: SavedQuizAttempt | null = null;
    let invalid = false;
    if (rawValue) {
        try {
            const parsed: unknown = JSON.parse(rawValue);
            if (isSavedQuizAttempt(parsed)) {
                attempt = parsed;
            } else {
                invalid = true;
            }
        } catch {
            invalid = true;
        }
    }

    cachedQuizStorageSnapshot = {
        loaded: true,
        attempt,
        error: quizStorageError,
        invalid,
        rawValue,
    };
    return cachedQuizStorageSnapshot;
}

function getServerQuizStorageSnapshot() {
    return SERVER_QUIZ_STORAGE_SNAPSHOT;
}

function subscribeQuizStorage(onChange: () => void) {
    function onStorage(event: StorageEvent) {
        if (event.key === QUIZ_SAVE_KEY || event.key === null) onChange();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(QUIZ_STORAGE_EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(QUIZ_STORAGE_EVENT, onChange);
    };
}

function notifyQuizStorageChange() {
    window.dispatchEvent(new Event(QUIZ_STORAGE_EVENT));
}

function setQuizStorageError(error: string | null) {
    if (quizStorageError === error) return;
    quizStorageError = error;
    notifyQuizStorageChange();
}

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
  const quizStorageSnapshot = useSyncExternalStore(
      subscribeQuizStorage,
      getQuizStorageSnapshot,
      getServerQuizStorageSnapshot,
  );
  const savedAttempt = quizStorageSnapshot.attempt;
  const hasLoadedSavedAttempt = quizStorageSnapshot.loaded;
  const displayedRequestError = requestError || quizStorageSnapshot.error || "";

  function formatQuizDuration(totalSeconds: number): string
{
    const safeSeconds = Math.max(
        0,
        Math.floor(totalSeconds)
    );

    const hours = Math.floor(safeSeconds / 3600);

    const minutes = Math.floor(
        (safeSeconds % 3600) / 60
    );

    const seconds = safeSeconds % 60;

    const format = (value: number) =>
        String(value).padStart(2, "0");

    if (hours > 0)
    {
        return `${format(hours)}:${format(minutes)}:${format(seconds)}`;
    }

    return `${format(minutes)}:${format(seconds)}`;
}

  /* =====================================================
    PAUSE & SAVED PROGRESS STATE
  ===================================================== */

  const [isPauseOpen, setIsPauseOpen] =
      useState(false);

  const [resumePersistenceEnabled, setResumePersistenceEnabled] =
      useState(false);

  const [startedAt, setStartedAt] =
      useState<number | null>(null);

  /* =====================================================
    QUIZ TIMER
  ===================================================== */

  // Stopwatch untuk latihan.
  const [practiceElapsedSeconds, setPracticeElapsedSeconds] =
      useState(0);


  // Deadline dari server untuk evaluasi.
  const [evaluationExpiresAt, setEvaluationExpiresAt] =
      useState<number | null>(null);


  // Countdown yang ditampilkan.
  const [evaluationRemainingSeconds, setEvaluationRemainingSeconds] =
      useState<number | null>(null);


  // Status ketika waktu evaluasi berakhir.
  const [isEvaluationTimedOut, setIsEvaluationTimedOut] =
      useState(false);
  
  /* =====================================================
    LOAD SAVED PROGRESS
  ===================================================== */

  useEffect(() => {
      if (!quizStorageSnapshot.invalid) return;
      try {
          window.localStorage.removeItem(QUIZ_SAVE_KEY);
          notifyQuizStorageChange();
      } catch {
          // Browser storage may be unavailable.
      }
  }, [quizStorageSnapshot]);

  /* =====================================================
    PRACTICE — COUNT UP TIMER
  ===================================================== */

  useEffect(() =>
  {
      if (
          mode !== "practice"
          || questions.length === 0
          || finished
          || isPauseOpen
      )
      {
          return;
      }

      const timer = window.setInterval(() =>
      {
          setPracticeElapsedSeconds((previous) =>
              previous + 1
          );
      }, 1000);

      return () =>
      {
          window.clearInterval(timer);
      };

  }, [
      mode,
      questions.length,
      finished,
      isPauseOpen,
  ]);


  /* =====================================================
    EVALUATION — COUNTDOWN TIMER
  ===================================================== */

  useEffect(() =>
  {
      if (
          mode !== "evaluation"
          || evaluationExpiresAt === null
          || questions.length === 0
          || finished
          || isSubmitting
          || isEvaluationTimedOut
      )
      {
          return;
      }

      function updateCountdown()
      {
          const remaining = Math.max(
              0,
              Math.ceil(
                  (evaluationExpiresAt! - Date.now()) / 1000
              )
          );

          setEvaluationRemainingSeconds(remaining);

          if (remaining <= 0)
          {
              setIsEvaluationTimedOut(true);

              void finishQuiz();
          }
      }

      updateCountdown();

      const timer = window.setInterval(
          updateCountdown,
          250
      );

      return () =>
      {
          window.clearInterval(timer);
      };

  }, [
      mode,
      evaluationExpiresAt,
      questions.length,
      finished,
      isSubmitting,
      isEvaluationTimedOut,
      answers,
      attemptToken,
      certificateName,
  ]);

  /* =====================================================
    AUTO UPDATE AFTER RESUMING
  ===================================================== */
  useEffect(() =>
  {
      if (
          !hasLoadedSavedAttempt
          || !resumePersistenceEnabled
          || mode !== "practice"
          || questions.length === 0
          || finished
      )
      {
          return;
      }

      const snapshot: SavedQuizAttempt = {
          version: 1,
          mode,
          category,
          count,
          questions,
          answers,
          current,
          certificateName,
          attemptToken,
          startedAt: startedAt ?? Date.now(),
          savedAt: Date.now(),
          durationSeconds: practiceElapsedSeconds,
      };

      try
      {
          window.localStorage.setItem(
              QUIZ_SAVE_KEY,
              JSON.stringify(snapshot)
          );
          setQuizStorageError(null);
          notifyQuizStorageChange();
      }
      catch
      {
          setQuizStorageError(
              "Progress tidak dapat disimpan. Periksa ruang penyimpanan browser."
          );
      }

  }, [
      hasLoadedSavedAttempt,
      resumePersistenceEnabled,
      questions,
      answers,
      current,
      mode,
      category,
      count,
      certificateName,
      attemptToken,
      startedAt,
      finished,
      practiceElapsedSeconds,
  ]);


  /* =====================================================
    ESCAPE TO CLOSE PAUSE DIALOG
  ===================================================== */

  useEffect(() =>
  {
      if (!isPauseOpen)
      {
          return;
      }

      function handleEscape(event: KeyboardEvent)
      {
          if (event.key === "Escape")
          {
              setIsPauseOpen(false);
          }
      }

      window.addEventListener(
          "keydown",
          handleEscape
      );

      return () =>
      {
          window.removeEventListener(
              "keydown",
              handleEscape
          );
      };

  }, [isPauseOpen]);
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

  /* =====================================================
    CLEAR SAVED ATTEMPT
  ===================================================== */

  function clearSavedAttempt()
  {
      try
      {
          window.localStorage.removeItem(
              QUIZ_SAVE_KEY
          );
          setQuizStorageError(null);
          notifyQuizStorageChange();
      }
      catch
      {
          // Browser storage may be unavailable.
      }

      setResumePersistenceEnabled(false);
  }


  /* =====================================================
    RESUME SAVED ATTEMPT
  ===================================================== */
function resumeSavedAttempt()
{
    if (!savedAttempt || savedAttempt.mode !== "practice")
    {
        return;
    }

    setCategory(savedAttempt.category);

    setCount(savedAttempt.count);

    setMode("practice");

    setQuestions(savedAttempt.questions);

    setAnswers(savedAttempt.answers);

    setCurrent(savedAttempt.current);

    setCertificateName(savedAttempt.certificateName);

    setAttemptToken(null);

    setStartedAt(savedAttempt.startedAt);

    setPracticeElapsedSeconds(
        savedAttempt.durationSeconds ?? 0
    );

    setEvaluationExpiresAt(null);

    setEvaluationRemainingSeconds(null);

    setIsEvaluationTimedOut(false);

    setEvaluationResult(null);

    setFinished(false);

    setShowReview(false);

    setIsPauseOpen(false);

    setRequestError("");

    setResumePersistenceEnabled(true);
}

  /* =====================================================
    SAVE & EXIT
  ===================================================== */

  function saveAndExitQuiz()
  {
      if (
          mode !== "practice"
          || questions.length === 0
      )
      {
          return;
      }

      const snapshot: SavedQuizAttempt = {
        version: 1,
        mode: "practice",
        category,
        count,
        durationSeconds: practiceElapsedSeconds,
        questions,
        answers,
        current,
        certificateName,
        attemptToken: null,
        startedAt: startedAt ?? Date.now(),
        savedAt: Date.now(),
    };

      try
      {
          window.localStorage.setItem(
              QUIZ_SAVE_KEY,
              JSON.stringify(snapshot)
          );
          setQuizStorageError(null);
          notifyQuizStorageChange();
      }
      catch
      {
          setRequestError(
              "Progress gagal disimpan. Browser tidak menyediakan ruang penyimpanan yang cukup."
          );

          return;
      }


      // Keep the saved session, then leave the active exam.

      setResumePersistenceEnabled(false);

      setQuestions([]);

      setAnswers([]);

      setCurrent(0);

      setFinished(false);

      setShowReview(false);

      setAttemptToken(null);

      setStartedAt(null);

      setEvaluationResult(null);

      setIsPauseOpen(false);

      setRequestError("");
  }


  /* =====================================================
    EXIT WITHOUT SAVING
  ===================================================== */

  function exitQuizWithoutSaving()
  {
      restartQuiz();

      setIsPauseOpen(false);
  }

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
          body: JSON.stringify({
              category,
              count: 10,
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
              : "Evaluasi tidak dapat dimulai. Coba lagi.",
          );
          return;
        }
        if (!isEvaluationStartResponse(payload)) {
          setRequestError("Server mengirim soal evaluasi dengan format yang tidak valid.");
          return;
        }

        clearSavedAttempt();
        setCount(10);
        setAttemptToken(payload.attemptToken);
        setQuestions(payload.questions);

        setAnswers(
            Array(payload.questions.length).fill(null)
        );

        setCurrent(0);
        setFinished(false);
        setShowReview(false);
        setStartedAt(Date.now());
        setPracticeElapsedSeconds(0);


        // Evaluation deadline.
        setEvaluationExpiresAt(payload.expiresAt);

        setEvaluationRemainingSeconds(
            Math.max(
                0,
                Math.ceil(
                    (payload.expiresAt - Date.now()) / 1000
                )
            )
        );

        setIsEvaluationTimedOut(false);

        setIsPauseOpen(false);
        setQuestions(payload.questions);
        setAnswers(
            Array(payload.questions.length).fill(null)
        );
        setCurrent(0);
        setFinished(false);
        setShowReview(false);
        setStartedAt(Date.now());
        setIsPauseOpen(false);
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
    clearSavedAttempt();
    setAttemptToken(null);
    setQuestions(newQuestions);
    setAnswers(
        Array(newQuestions.length).fill(null)
    );
    setCurrent(0);
    setFinished(false);
    setShowReview(false);
    setStartedAt(Date.now());
    setPracticeElapsedSeconds(0);
    setEvaluationExpiresAt(null);
    setEvaluationRemainingSeconds(null);
    setIsEvaluationTimedOut(false);
    setIsPauseOpen(false);
  }

  function restartQuiz() {
    clearSavedAttempt();
    setIsPauseOpen(false);
    setResumePersistenceEnabled(false);
    setStartedAt(null);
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
    setPracticeElapsedSeconds(0);
    setEvaluationExpiresAt(null);
    setEvaluationRemainingSeconds(null);
    setIsEvaluationTimedOut(false);
  }

  
  async function finishQuiz(timedOut = false)
  {
      if (isSubmitting)
      {
          return;
      }

      if (mode === "evaluation")
      {
          if (!attemptToken)
          {
              setRequestError(
                  "Sesi evaluasi tidak ditemukan. Silakan mulai ulang."
              );

              return;
          }

          if (certificateName.trim().length < 2)
          {
              setRequestError(
                  "Masukkan nama lengkap untuk sertifikat."
              );

              return;
          }

          if (timedOut)
          {
              setIsEvaluationTimedOut(true);
          }

          setRequestError("");

          setIsSubmitting(true);

          try
          {
              const response = await fetch(
                  "/api/quiz/evaluation/submit",
                  {
                      method: "POST",

                      headers: {
                          "Content-Type": "application/json",
                      },

                      body: JSON.stringify({
                          attemptToken,

                          name: certificateName.trim(),

                          // Unanswered questions are incorrect.
                          answers: answers.map(
                              (answer) => answer ?? -1
                          ),
                      }),
                  }
              );

              const payload: unknown = await response.json();

              if (!response.ok)
              {
                  setRequestError(
                      typeof payload === "object"
                      && payload !== null
                      && "error" in payload
                      && typeof payload.error === "string"
                          ? payload.error
                          : "Jawaban evaluasi tidak dapat dikirim. Coba lagi."
                  );

                  return;
              }

              if (!isEvaluationResult(payload))
              {
                  setRequestError(
                      "Server mengirim hasil evaluasi dengan format yang tidak valid."
                  );

                  return;
              }

              setQuestions((currentQuestions) =>
                  currentQuestions.map((question, index) => ({
                      ...question,

                      correctIndex: payload.correctAnswers[index],

                      explanation: payload.explanations[index],
                  }))
              );

              setEvaluationResult(payload);

              clearSavedAttempt();

              setStartedAt(null);

              setEvaluationExpiresAt(null);

              setEvaluationRemainingSeconds(null);

              recordQuizResult({
                  mode: "evaluation",

                  score: payload.score,

                  total: payload.total,

                  questions: questions.map((question, index) => ({
                      text: question.question,

                      correct:
                          answers[index] === payload.correctAnswers[index],
                  })),
              });

              setFinished(true);
          }
          catch (error)
          {
              setRequestError(
                  error instanceof Error
                      ? `Jawaban tidak dapat dikirim: ${error.message}`
                      : "Jawaban tidak dapat dikirim. Periksa koneksi lalu coba lagi."
              );
          }
          finally
          {
              setIsSubmitting(false);
          }

          return;
      }


      // PRACTICE RESULT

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
        {questions.length === 0 && (
          <header className="quiz-heading">

              <div className="quiz-heading-copy">

                  <span className="quiz-kicker">
                      BELAJAR SAMBIL BERMAIN
                  </span>

                  <h1>
                      Uji Pemahaman
                  </h1>

                  <h2>
                      Seberapa Paham Kamu tentang CCS?
                  </h2>

                  <p>
                      Kerjakan soal pilihan ganda dan lihat sejauh mana pemahamanmu.
                  </p>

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

                      <span className="quiz-mascot-caption-icon">
                          ✦
                      </span>

                      <div>
                          <strong>Coco Challenge</strong>
                          <span>Test your knowledge!</span>
                      </div>

                  </div>

              </div>

          </header>
      )}

        {/* =====================================================
            SAVED QUIZ — RESUME PANEL
        ===================================================== */}

        {hasLoadedSavedAttempt
            && questions.length === 0
            && savedAttempt && (

            <section className="quiz-panel quiz-resume-panel">

                <div className="quiz-resume-icon">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M12 8V12L15 14"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />

                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        />
                    </svg>
                </div>


                <div className="quiz-resume-copy">

                    <span>
                        SAVED PROGRESS
                    </span>

                    <h2>
                        Ada Ujian yang Belum Selesai
                    </h2>
                </div>


                <div className="quiz-resume-actions">
                  <button
                      type="button"
                      className="quiz-button quiz-button-primary quiz-resume-continue"
                      onClick={resumeSavedAttempt}
                  >
                      <span>
                          Lanjutkan Ujian
                      </span>
                  </button>

                  <button
                      type="button"
                      className="quiz-button quiz-button-danger quiz-resume-delete"
                      onClick={clearSavedAttempt}
                  >

                      <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                      >
                          <path
                              d="M4 7H20M10 11V17M14 11V17M6 7L7 20H17L18 7M9 7V4H15V7"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          />
                      </svg>

                      <span>
                          Hapus Progress
                      </span>
                  </button>
              </div>
            </section>
        )}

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
                  {mode === "practice" && (
                    <div className="quiz-field">

                        <span>Jumlah Soal</span>

                        <SiteSelect
                            ariaLabel="Jumlah Soal"
                            value={String(count)}
                            options={[
                                {
                                    value: "5",
                                    label: "5 Soal",
                                },
                                {
                                    value: "10",
                                    label: "10 Soal",
                                    disabled: available.length < 10,
                                },
                            ]}
                            onChange={(nextCount) =>
                                setCount(Number(nextCount))
                            }
                        />

                        {available.length < count && (
                            <small>
                                Hanya {available.length} soal tersedia.
                                Semua soal yang tersedia akan digunakan.
                            </small>
                        )}

                    </div>
                )}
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
                    <input
                        type="radio"
                        name="quiz-mode"
                        checked={mode === "practice"}
                        onChange={() =>
                        {
                            setMode("practice");
                            setCount(5);
                        }}
                    />
                    <span className="quiz-radio" aria-hidden="true" />
                    <span><strong>Latihan</strong><small>Tidak dinilai</small></span>
                  </label>
                  <label className="quiz-mode-option">
                    <input
                          type="radio"
                          name="quiz-mode"
                          checked={mode === "evaluation"}
                          onChange={() =>
                          {
                              setMode("evaluation");
                              setCount(10);
                          }}
                      />
                    <span className="quiz-radio" aria-hidden="true" />
                    <span><strong>Evaluasi</strong><small>Dengan nilai</small></span>
                  </label>
                </fieldset>
              </div>
              <button
                  className="quiz-button quiz-button-primary quiz-start-button"
                  type="submit"
                  disabled={isStarting}
              >

                  <span>
                      {isStarting
                          ? "Menyiapkan Evaluasi..."
                          : "Mulai Ujian"}
                  </span>

                  <span
                      className="quiz-button-arrow"
                      aria-hidden="true"
                  >
                      <svg viewBox="0 0 24 24" fill="none">
                          <path
                              d="M5 12H19M12 5L19 12L12 19"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          />
                      </svg>
                  </span>

              </button>
              {displayedRequestError && <p className="quiz-request-error" role="alert">{displayedRequestError}</p>}
            </form>
          </section>
        )}

        {selectedQuestion && !finished && (
          <section className="quiz-panel quiz-question-panel" data-quiz-question>
            <div className="quiz-progress-heading">
              <span className="quiz-mode-label">
                  {mode === "evaluation"
                      ? "Mode Evaluasi"
                      : "Mode Latihan"}
              </span>
              
              <div className="quiz-progress-actions">
                  <span className="quiz-question-counter">
                      Soal {current + 1} dari {questions.length}
                  </span>

                  {/* TIMER */}
                  <div
                      className={[
                          "quiz-timer",
                          mode === "evaluation"
                              ? "quiz-timer-countdown"
                              : "quiz-timer-stopwatch",
                          mode === "evaluation"
                              && (evaluationRemainingSeconds ?? 0) <= 300
                              ? "is-warning"
                              : "",
                      ].filter(Boolean).join(" ")}
                      role="timer"
                      aria-live="off"
                  >

                      <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                      >
                          <circle
                              cx="12"
                              cy="12"
                              r="9"
                              stroke="currentColor"
                              strokeWidth="1.8"
                          />

                          <path
                              d="M12 7V12L15 14"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          />
                      </svg>

                      <span className="quiz-timer-label">
                          {mode === "evaluation"
                              ? "Sisa waktu"
                              : "Waktu latihan"}
                      </span>

                      <strong>
                          {formatQuizDuration(
                              mode === "evaluation"
                                  ? evaluationRemainingSeconds ?? 0
                                  : practiceElapsedSeconds
                          )}
                      </strong>
                  </div>

                  {/* PAUSE — PRACTICE ONLY */}
                  {mode === "practice" && (

                      <button
                          type="button"
                          className="quiz-pause-button"
                          aria-haspopup="dialog"
                          aria-expanded={isPauseOpen}
                          onClick={() => setIsPauseOpen(true)}
                      >

                          <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              aria-hidden="true"
                          >
                              <path
                                  d="M9 5V19M15 5V19"
                                  stroke="currentColor"
                                  strokeWidth="2.7"
                                  strokeLinecap="round"
                              />
                          </svg>

                          <span>
                              Jeda
                          </span>

                      </button>

                  )}

              </div>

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
                <button
                   className="quiz-button quiz-button-secondary quiz-navigation-back"
                    type="button"
                    onClick={() => setCurrent((index) => index - 1)}
                >

                    <span
                        className="quiz-button-arrow quiz-button-arrow-left"
                        aria-hidden="true"
                    >
                        <svg viewBox="0 0 24 24" fill="none">
                            <path
                                d="M5 12H19M12 5L19 12L12 19"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>

                    <span>Sebelumnya</span>

                </button>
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
                <span>
                  {isSubmitting
                      ? "Memeriksa Jawaban..."
                      : current === questions.length - 1
                          ? "Lihat Hasil"
                          : "Selanjutnya"}
              </span>

              <span
                  className="quiz-button-arrow"
                  aria-hidden="true"
              >
                  <svg viewBox="0 0 24 24" fill="none">
                      <path
                          d="M5 12H19M12 5L19 12L12 19"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                      />
                  </svg>
              </span>
              </button>
            </div>
            {displayedRequestError && <p className="quiz-request-error" role="alert">{displayedRequestError}</p>}
          </section>
        )}

        {/* =====================================================
            PAUSE DIALOG
        ===================================================== */}

        {mode === "practice"
          && isPauseOpen
          && selectedQuestion
          && !finished && (

            <div className="quiz-pause-overlay">

                <section
                    className="quiz-pause-dialog"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="quiz-pause-title"
                >

                    {/* COMPACT HEADER */}

                    <div className="quiz-pause-heading">

                        <div className="quiz-pause-title-group">

                            <span className="quiz-pause-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M9 6V18M15 6V18"
                                        stroke="currentColor"
                                        strokeWidth="2.7"
                                        strokeLinecap="round"
                                    />
                                </svg>

                            </span>


                            <h2 id="quiz-pause-title">
                                Ujian Dijeda
                            </h2>

                        </div>


                        <button
                            type="button"
                            className="quiz-pause-close"
                            aria-label="Lanjutkan ujian"
                            onClick={() => setIsPauseOpen(false)}
                        >
                            ×
                        </button>

                    </div>


                    {/* PAUSE ACTIONS */}

                    <div className="quiz-pause-actions">

                        {/* RESUME */}

                        <button
                            type="button"
                            className="quiz-button quiz-button-primary quiz-pause-resume"
                            onClick={() => setIsPauseOpen(false)}
                        >

                            <span>
                                Lanjutkan Ujian
                            </span>

                        </button>


                        {/* SAVE AND EXIT */}

                        <button
                            type="button"
                            className="quiz-button quiz-button-secondary quiz-pause-save"
                            onClick={saveAndExitQuiz}
                        >

                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M5 4H17L20 7V20H4V4H5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />

                                <path
                                    d="M8 4V10H16V4M8 20V14H16V20"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                            </svg>

                            <span>
                                Keluar & Simpan Progress
                            </span>

                        </button>


                        {/* EXIT */}

                        <button
                            type="button"
                            className="quiz-button-danger quiz-pause-exit"
                            onClick={exitQuizWithoutSaving}
                        >

                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M10 17L15 12L10 7"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                <path
                                    d="M15 12H3M12 4H19C20.1 4 21 4.9 21 6V18C21 19.1 20.1 20 19 20H12"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>

                            <span>
                                Keluar Saja
                            </span>

                        </button>

                    </div>


                    {/* INFORMATION */}

                    <div className="quiz-pause-note">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <circle
                                cx="12"
                                cy="12"
                                r="9"
                                stroke="currentColor"
                                strokeWidth="1.7"
                            />

                            <path
                                d="M12 11V16M12 8V8.1"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>

                        <p>
                            <strong>Simpan Progress</strong> untuk melanjutkan nanti,
                            atau pilih <strong>Keluar Saja</strong> untuk mengakhiri sesi.
                        </p>

                    </div>


                    {displayedRequestError && (
                        <p
                            className="quiz-request-error"
                            role="alert"
                        >
                            {displayedRequestError}
                        </p>
                    )}

                </section>

            </div>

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

                  {mode === "practice" && (
                    <p className="quiz-practice-duration">
                        Waktu pengerjaan:{" "}
                        <strong>
                            {formatQuizDuration(practiceElapsedSeconds)}
                        </strong>
                    </p>
                )}
                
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

                  {mode === "evaluation" && isEvaluationTimedOut && (
                      <p className="quiz-timeout-message" role="status">
                          Waktu evaluasi telah berakhir.
                          Jawaban yang belum diisi dihitung salah.
                      </p>
                  )}
                  <button className="quiz-button quiz-button-secondary" type="button" onClick={restartQuiz}><span aria-hidden="true">↻</span> Ulangi Ujian</button>
                </div>
                {displayedRequestError && <p className="quiz-request-error" role="alert">{displayedRequestError}</p>}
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
                        Jawaban kamu: {
                            answers[index] === null
                                ? "Tidak dijawab"
                                : question.options[answers[index]!]
                        }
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
