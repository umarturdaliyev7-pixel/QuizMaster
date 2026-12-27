/**
 * Quiz — test sahifasi.
 *
 * Ish tartibi:
 *  1. Savollar birma-bir chiqadi, har biriga QUESTION_TIME (20) soniya beriladi (olimpiadada — 60).
 *  2. Javob tanlanganda to'g'ri variant yashil, xato tanlangan variant qizil bo'ladi.
 *  3. NEXT_DELAY (1.5 s) dan keyin keyingi savolga o'tiladi.
 *  4. Vaqt tugasa — savol xato hisoblanadi.
 *  5. Oxirgi savoldan keyin natija hisoblanadi, reytingga saqlanadi va /result ga o'tiladi.
 *  6. Yordamchilar: 50/50 va +10 soniya (har biri bir martadan).
 *  7. Klaviatura: 1–4 yoki A–D tugmalari bilan javob berish.
 *  8. "Xatolar ustida ishlash" rejimidagi natijalar reytingga qo'shilmaydi.
 *  9. Test 3-2-1 sanog'i bilan boshlanadi (shu vaqtda taymer ishlamaydi).
 * 10. Do'st chaqiruvi bilan boshlangan testda raqibning natijasi ko'rinib turadi.
 */
import { Check, ChevronLeft, Flame, Keyboard, LogOut, Split, Star, Swords, TimerOff, TimerReset, Volume2, VolumeX, X, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import QuestionCard from "../components/QuestionCard";
import Timer from "../components/Timer";
import { useQuiz } from "../context/QuizContext";
import { getDifficulty } from "../data/questions";
import { useI18n } from "../i18n";
import { NEXT_DELAY, QUESTION_TIME, calcPoints, localizeQuestion, uuid } from "../utils/quizUtils";
import { sounds } from "../utils/sound";

/** "+10 soniya" yordamchisi qo'shadigan vaqt */
const EXTRA_TIME = 10;

/** Boshlanishdan oldingi sanoq: 3, 2, 1 */
const COUNTDOWN_FROM = 3;
const COUNTDOWN_STEP = 800; // ms

/** Klaviatura tugmasi → variant indeksi */
const KEY_TO_INDEX = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };

/** Himoya qatlami: ism kiritilmagan yoki faol test yo'q bo'lsa — yo'naltirish */
export default function Quiz() {
  const { user, account, activeQuiz } = useQuiz();

  if (!user) return <Navigate to="/login" state={{ from: "/quiz" }} replace />;
  if (!activeQuiz) return <Navigate to="/categories" replace />;
  if (activeQuiz.status === "done") return <Navigate to="/result" replace />;
  if (activeQuiz.status === "exited") return <Navigate to="/" replace />;

  // key — yangi test boshlanganda komponent holati to'liq yangilanadi
  return <QuizRunner key={activeQuiz.startedAt} quiz={activeQuiz} user={user} username={account?.username} />;
}

/** Testning asosiy mantiqi */
function QuizRunner({ quiz, user, username }) {
  const { saveResult, setLastResult, endQuiz, updateMistakes, sound, toggleSound, categoryLabel } = useQuiz();
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  /** Savolga beriladigan vaqt: oddiy testda 20, olimpiadada 60 soniya */
  const questionTime = quiz.questionTime ?? QUESTION_TIME;
  const [index, setIndex] = useState(0); // joriy savol indeksi
  const [timeLeft, setTimeLeft] = useState(questionTime);
  const [selected, setSelected] = useState(null); // tanlangan variant
  const [answered, setAnswered] = useState(false); // javob berildimi
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0); // ketma-ket to'g'ri javoblar
  const [answers, setAnswers] = useState([]); // har bir savol bo'yicha yozuvlar
  const [feedback, setFeedback] = useState(null); // ball haqida qisqa xabar
  const [exitOpen, setExitOpen] = useState(false); // chiqish modali
  const [maxStreak, setMaxStreak] = useState(0); // testdagi eng uzun seriya
  const [hidden, setHidden] = useState([]); // 50/50 yashirgan variantlar
  const [extraTime, setExtraTime] = useState(0); // joriy savolga qo'shilgan vaqt
  const [lifelines, setLifelines] = useState({ fifty: true, time: true }); // mavjud yordamchilar
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM); // 0 — test boshlandi
  const started = countdown <= 0;

  const nextTimer = useRef(null);

  const total = quiz.questions.length;
  /** Savol uch tilda saqlanadi; ekranda — joriy tildagisi (variantlar tartibi bir xil) */
  const raw = quiz.questions[index];
  const question = localizeQuestion(raw, lang);
  const difficulty = getDifficulty(quiz.difficulty);

  // Komponent yopilganda kutilayotgan taymerni tozalash
  useEffect(() => () => clearTimeout(nextTimer.current), []);

  /** 3-2-1 sanog'i (chiqish modali ochiq bo'lsa to'xtaydi) */
  useEffect(() => {
    if (started || exitOpen) return;
    if (sound) sounds.tick();
    const timer = setTimeout(() => setCountdown((c) => c - 1), COUNTDOWN_STEP);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown, exitOpen]);

  /** Testni yakunlash: natijani hisoblash, saqlash va natija sahifasiga o'tish */
  const finishQuiz = (finalAnswers, finalScore, finalMaxStreak) => {
    const correct = finalAnswers.filter((a) => a.isCorrect).length;
    const avgTime = Math.round(finalAnswers.reduce((s, a) => s + a.timeSpent, 0) / finalAnswers.length);
    const result = {
      id: uuid(),
      name: user,
      username,
      mode: quiz.mode,
      category: quiz.category,
      categoryName: quiz.categoryName,
      difficulty: quiz.difficulty,
      grade: quiz.grade ?? null,
      score: finalScore,
      correct,
      wrong: total - correct,
      total,
      percent: Math.round((correct / total) * 100),
      maxStreak: finalMaxStreak,
      avgTime,
      date: new Date().toISOString(),
      answers: finalAnswers,
      // Do'stni chaqirish uchun: shu testni aynan qayta tuzish ma'lumotlari
      seed: quiz.seed ?? null,
      fingerprint: quiz.fingerprint ?? null,
      challenge: quiz.challenge ?? null,
    };
    // Mashq rejimi reytingga ta'sir qilmaydi
    const isReview = quiz.mode === "review";
    setLastResult({ ...result, saveStatus: isReview ? "skipped" : "saving" });
    if (!isReview) saveResult(result);
    // Olimpiada savollari "Xatolar ustida ishlash" ro'yxatiga qo'shilmaydi
    if (quiz.mode !== "olympiad") updateMistakes(finalAnswers);
    if (sound) sounds.finish();
    endQuiz("done");
    navigate("/result", { replace: true });
  };

  /**
   * Javobni qayta ishlash.
   * @param {number|null} optionIndex tanlangan variant (null — vaqt tugagan)
   * @param {number} remaining        javob paytida qolgan vaqt (soniya)
   */
  const handleAnswer = (optionIndex, remaining = timeLeft) => {
    if (answered) return;

    const isCorrect = optionIndex === question.answer;
    const newStreak = isCorrect ? streak + 1 : 0;
    const points = calcPoints(isCorrect, remaining, newStreak, questionTime);
    const newScore = score + points.total;
    const newMaxStreak = Math.max(maxStreak, newStreak);

    // Natija sahifasi ham til almashganda savolni boshqa tilda ko'rsata olishi uchun uchala til saqlanadi
    const record = {
      questionId: raw.id,
      question: raw.question,
      options: raw.options,
      explanation: raw.explanation ?? "",
      questionRu: raw.questionRu ?? "",
      optionsRu: raw.optionsRu ?? null,
      explanationRu: raw.explanationRu ?? "",
      questionEn: raw.questionEn ?? "",
      optionsEn: raw.optionsEn ?? null,
      explanationEn: raw.explanationEn ?? "",
      correctIndex: raw.answer,
      selected: optionIndex,
      isCorrect,
      timedOut: optionIndex === null,
      timeSpent: questionTime + extraTime - remaining,
      points: points.total,
    };
    const newAnswers = [...answers, record];

    setSelected(optionIndex);
    setAnswered(true);
    setStreak(newStreak);
    setMaxStreak(newMaxStreak);
    setScore(newScore);
    if (sound) (isCorrect ? sounds.correct : sounds.wrong)();
    setAnswers(newAnswers);
    setFeedback({ isCorrect, timedOut: optionIndex === null, ...points });

    // 1.5 soniyadan keyin keyingi savol yoki natija
    nextTimer.current = setTimeout(() => {
      if (index + 1 < total) {
        setIndex((i) => i + 1);
        setSelected(null);
        setAnswered(false);
        setTimeLeft(questionTime);
        setFeedback(null);
        setHidden([]);
        setExtraTime(0);
      } else {
        finishQuiz(newAnswers, newScore, newMaxStreak);
      }
    }, NEXT_DELAY);
  };

  /** Taymer: har soniyada kamayadi; sanoq paytida, javob berilganda yoki modal ochiq bo'lsa to'xtaydi */
  useEffect(() => {
    if (!started || answered || exitOpen) return;
    const timer = setTimeout(() => {
      if (timeLeft <= 1) {
        // Vaqt tugadi — savol xato hisoblanadi
        setTimeLeft(0);
        handleAnswer(null, 0);
      } else {
        setTimeLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, answered, exitOpen, started]);

  /** 50/50: ikki tasodifiy xato variantni yashirish */
  const applyFifty = () => {
    if (!started || answered || !lifelines.fifty) return;
    const wrong = [0, 1, 2, 3].filter((i) => i !== question.answer);
    const keep = wrong[Math.floor(Math.random() * wrong.length)];
    setHidden(wrong.filter((i) => i !== keep));
    setLifelines((l) => ({ ...l, fifty: false }));
  };

  /** +10 soniya */
  const applyExtraTime = () => {
    if (!started || answered || !lifelines.time) return;
    setTimeLeft((s) => s + EXTRA_TIME);
    setExtraTime((e) => e + EXTRA_TIME);
    setLifelines((l) => ({ ...l, time: false }));
  };

  /** Klaviatura: 1–4 yoki A–D bilan javob berish */
  useEffect(() => {
    const onKey = (e) => {
      if (!started || answered || exitOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = KEY_TO_INDEX[e.key.toLowerCase()];
      if (i === undefined || hidden.includes(i)) return;
      e.preventDefault();
      handleAnswer(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /** Testdan chiqish (modal tasdiqlangandan keyin) */
  const handleExit = () => {
    clearTimeout(nextTimer.current);
    setExitOpen(false);
    endQuiz("exited");
    navigate("/", { replace: true });
  };

  const done = index + (answered ? 1 : 0); // progress uchun yakunlangan savollar soni

  return (
    <div className="quiz-stage min-h-[calc(100dvh-4rem)] px-4 pb-10 pt-5 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* ───────── Yuqori panel: orqaga, sarlavha, taymer ───────── */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn btn-circle border-0 bg-white/15 text-current shadow-none hover:bg-white/25"
            onClick={() => setExitOpen(true)}
            aria-label={t("Testdan chiqish")}
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.6} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-lg font-black">{categoryLabel(quiz)}</h1>
            <p className="text-sm font-bold opacity-70">{difficulty ? t(difficulty.label) : t("Aralash savollar")}</p>
          </div>
          <Timer timeLeft={timeLeft} total={questionTime} />
        </div>

        {/* ───────── Progress ───────── */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
            <span>{t("Savol {n}", { n: String(index + 1).padStart(2, "0") })}</span>
            <span className="opacity-70">
              {index + 1}/{total}
            </span>
          </div>
          <progress
            className="progress h-2.5 w-full bg-white/20 text-secondary"
            value={done}
            max={total}
            aria-label={t("{done} ta savol yakunlandi, jami {total} ta", { done, total })}
          />
        </div>

        {/* ───────── Ball va streak ───────── */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
            <Star className="h-4 w-4 text-secondary" fill="currentColor" strokeWidth={0} />
            {t("{n} ball", { n: score })}
          </span>
          {/* Yordamchilar doim qatorning o'ng chetida */}
          <div className="order-last ml-auto flex gap-2">
            <button
              type="button"
              onClick={applyFifty}
              disabled={!lifelines.fifty || answered || !started}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold transition-colors hover:bg-white/25 disabled:opacity-40"
              title={t("Ikki xato variantni olib tashlash (bir marta)")}
            >
              <Split className="h-4 w-4" /> 50/50
            </button>
            <button
              type="button"
              onClick={applyExtraTime}
              disabled={!lifelines.time || answered || !started}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold transition-colors hover:bg-white/25 disabled:opacity-40"
              title={t("Vaqtga {n} soniya qo'shish (bir marta)", { n: EXTRA_TIME })}
            >
              <TimerReset className="h-4 w-4" /> {t("+{n} s", { n: EXTRA_TIME })}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
              aria-label={sound ? t("Ovozni o'chirish") : t("Ovozni yoqish")}
              aria-pressed={sound}
            >
              {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
          {quiz.challenge && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold"
              title={t("Sizni chaqirgan do'stingizning natijasi")}
            >
              <Swords className="h-4 w-4 text-secondary" /> {quiz.challenge.name}: {t("{n} ball", { n: quiz.challenge.score })}
            </span>
          )}
          {streak >= 2 && (
            <span className="animate-pop inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-extrabold text-secondary-content">
              <Flame className="h-4 w-4" strokeWidth={2.6} />
              {t("{n} ketma-ket", { n: streak })}
            </span>
          )}
        </div>

        {/* ───────── Savol (boshida — 3-2-1 sanog'i) ───────── */}
        <div className="mt-8">
          {started ? (
            <QuestionCard
              key={index}
              question={question}
              selected={selected}
              answered={answered}
              hidden={hidden}
              onSelect={handleAnswer}
            />
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center gap-4 text-center" role="timer" aria-live="assertive">
              <p className="font-extrabold opacity-75">{t("{n} ta savol, har biriga {sec} soniya", { n: total, sec: questionTime })}</p>
              <span key={countdown} className="animate-pop flex h-36 w-36 items-center justify-center rounded-full bg-white/15 text-8xl font-black tabular-nums">
                {countdown}
              </span>
              <button type="button" className="btn btn-sm rounded-full border-0 bg-white/15 px-5 text-current shadow-none hover:bg-white/25" onClick={() => setCountdown(0)}>
                {t("Hoziroq boshlash")}
              </button>
            </div>
          )}
        </div>

        {/* ───────── Javobdan keyingi xabar ───────── */}
        <div className="mt-5 min-h-14" aria-live="polite">
          {feedback && (
            <div
              role="alert"
              className={`animate-rise flex flex-wrap items-center gap-2 rounded-full px-5 py-3 font-extrabold ${
                feedback.isCorrect
                  ? "bg-success text-success-content"
                  : feedback.timedOut
                    ? "bg-warning text-warning-content"
                    : "bg-error text-error-content"
              }`}
            >
              {feedback.isCorrect ? <Check className="h-5 w-5" strokeWidth={3} /> : feedback.timedOut ? <TimerOff className="h-5 w-5" /> : <X className="h-5 w-5" strokeWidth={3} />}
              <span className="flex-1">
                {feedback.isCorrect
                  ? t("To'g'ri! +{n} ball", { n: feedback.base })
                  : feedback.timedOut
                    ? t("Vaqt tugadi. To'g'ri javob yashil rangda.")
                    : t("Noto'g'ri. To'g'ri javob yashil rangda.")}
              </span>
              {feedback.speedBonus > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/10 px-2.5 py-0.5 text-sm">
                  <Zap className="h-3.5 w-3.5" /> {t("Tezlik +{n}", { n: feedback.speedBonus })}
                </span>
              )}
              {feedback.streakBonus > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-sm text-secondary-content">
                  <Flame className="h-3.5 w-3.5" /> {t("Streak +{n}", { n: feedback.streakBonus })}
                </span>
              )}
            </div>
          )}
        </div>

        {/* ───────── Chiqish ───────── */}
        <p className="mt-2 hidden items-center justify-center gap-2 text-sm font-semibold opacity-60 sm:flex">
          <Keyboard className="h-4 w-4" /> {t("Javob berish uchun 1–4 yoki A–D tugmalarini bosing")}
        </p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className="btn rounded-full border-0 bg-white/15 px-6 text-current shadow-none hover:bg-white/25"
            onClick={() => setExitOpen(true)}
          >
            <LogOut className="h-4 w-4" /> {t("Chiqish")}
          </button>
        </div>
      </div>

      <ConfirmModal
        open={exitOpen}
        title={t("Testdan chiqasizmi?")}
        message={t("Bu testdagi natija saqlanmaydi va reytingga qo'shilmaydi.")}
        confirmText={t("Ha, chiqish")}
        cancelText={t("Davom etish")}
        confirmClass="btn-error"
        onConfirm={handleExit}
        onCancel={() => setExitOpen(false)}
      />
    </div>
  );
}
