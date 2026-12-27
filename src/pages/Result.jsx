/**
 * Result — natija sahifasi.
 * Jami ball, to'g'ri/xato javoblar, foiz, xabar va har bir savol tahlili (izohlari bilan).
 * Do'stni shu testga chaqirish, bellashuv natijasi va savoldagi xato haqida xabar berish.
 * (Natija reytingga Quiz sahifasida test yakunlanganda saqlanadi.)
 */
import { Check, CloudAlert, Flag, House, Lightbulb, Repeat, RotateCcw, Share2, Swords, TimerOff, Trophy, X } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import Confetti from "../components/Confetti";
import ReportModal from "../components/ReportModal";
import { useQuiz } from "../context/QuizContext";
import { getDifficulty } from "../data/questions";
import { t, useI18n } from "../i18n";
import { challengeUrl } from "../utils/challenge";
import { getResultMessage, localizeQuestion } from "../utils/quizUtils";

const LETTERS = ["A", "B", "C", "D"];

/** Matn va havolani ulashish: telefonda tizim oynasi, kompyuterda nusxa olish */
async function shareOrCopy({ title, text, url }) {
  if (navigator.share) {
    await navigator.share({ title, text, url });
    return "shared";
  }
  await navigator.clipboard.writeText(`${text} ${url}`);
  return "copied";
}

/** Bellashuv natijasi: siz va sizni chaqirgan do'stingiz */
function ChallengeVerdict({ me, result }) {
  const rival = result.challenge;
  const verdict = result.score > rival.score ? "win" : result.score < rival.score ? "lose" : "draw";
  const title = { win: t("Siz yutdingiz!"), lose: t("{name} yutdi", { name: rival.name }), draw: t("Durrang!") }[verdict];
  const players = [
    { name: me, label: t("Siz"), score: result.score, correct: result.correct, total: result.total, lead: verdict === "win" },
    { name: rival.name, label: rival.name, score: rival.score, correct: rival.correct, total: rival.total, lead: verdict === "lose" },
  ];

  return (
    <section className="mt-6 rounded-[2rem] bg-base-100 p-5 ring-1 ring-base-300 sm:p-6" aria-label={t("Bellashuv natijasi")}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-secondary-content">
          <Swords className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <div>
          <h2 className="text-2xl font-black">{title}</h2>
          <p className="text-sm font-semibold text-base-content/60">{t("Ikkalangiz ham aynan bir xil savollarga javob berdingiz.")}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {players.map((p) => (
          <div key={p.label} className={`rounded-[1.5rem] p-4 ${p.lead ? "bg-mint text-[#1e1a3c]" : "bg-base-200"}`}>
            <div className="flex items-center gap-2">
              <Avatar name={p.name} size="w-8" textSize="text-sm" />
              <span className="truncate font-extrabold">{p.label}</span>
            </div>
            <p className="mt-3 text-3xl font-black tabular-nums">{p.score}</p>
            <p className="text-xs font-bold opacity-70">{t("ball, {correct}/{total} to'g'ri", { correct: p.correct, total: p.total })}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Result() {
  const { lastResult, startQuiz, mistakes, saveResult, user, categoryLabel } = useQuiz();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [shareNote, setShareNote] = useState("");
  const [challengeNote, setChallengeNote] = useState("");
  const [challengeLink, setChallengeLink] = useState(""); // nusxalab bo'lmasa, havola ko'rsatiladi
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [reporting, setReporting] = useState(null); // xabar berilayotgan savol

  if (!lastResult) return <Navigate to="/" replace />;

  const { score, correct, wrong, percent } = lastResult;
  const categoryName = categoryLabel(lastResult);
  // Savollar tahlili joriy tilda (yozuvda ikkala til saqlangan)
  const answers = lastResult.answers.map((a) => localizeQuestion(a, lang));
  const message = getResultMessage(percent);
  const difficulty = getDifficulty(lastResult.difficulty);

  const isReview = lastResult.mode === "review";
  // Do'stni chaqirish: faqat fan yoki aralash test (kunlik test hamma uchun baribir bir xil)
  const canChallenge = lastResult.seed != null && (lastResult.mode === "category" || lastResult.mode === "mixed");

  const handleShare = async () => {
    const text = t('QuizMaster: "{name}" testida {correct}/{total} to\'g\'ri javob, {score} ball ({percent}%).', {
      name: categoryName,
      correct,
      total: lastResult.total,
      score,
      percent,
    });
    try {
      const how = await shareOrCopy({ title: t("QuizMaster natijam"), text, url: window.location.origin });
      if (how === "copied") setShareNote(t("Natija nusxalandi"));
    } catch (err) {
      // Foydalanuvchi oynani yopgan bo'lsa — jim; boshqa holatda sababini aytamiz
      if (err?.name !== "AbortError") setShareNote(t("Nusxalab bo'lmadi"));
    }
  };

  /** Do'stni aynan shu savollarga chaqirish */
  const handleChallenge = async () => {
    const url = challengeUrl({
      category: lastResult.category,
      difficulty: lastResult.difficulty,
      grade: lastResult.grade ?? null,
      count: lastResult.total,
      seed: lastResult.seed,
      fingerprint: lastResult.fingerprint ?? 0,
      name: user ?? lastResult.name,
      score,
      correct,
      total: lastResult.total,
    });
    const text = t('QuizMaster\'da "{name}" testida {score} ball to\'pladim. Shu savollarda meni yengib ko\'r!', { name: categoryName, score });
    try {
      const how = await shareOrCopy({ title: t("QuizMaster bellashuvi"), text, url });
      if (how === "copied") setChallengeNote(t("Havola nusxalandi"));
    } catch (err) {
      if (err?.name === "AbortError") return;
      setChallengeNote(t("Havolani o'zingiz nusxalang"));
      setChallengeLink(url);
    }
  };

  /** Xato javob bergan savollar bo'yicha mashq */
  const handleReview = () => {
    if (startQuiz({ mode: "review" })) navigate("/quiz");
  };

  /** Xuddi shu sozlamalar bilan qayta urinish (savollar boshqacha bo'ladi) */
  const handleRetry = () => {
    const ok = startQuiz({
      mode: lastResult.mode,
      category: lastResult.category,
      difficulty: lastResult.difficulty,
      grade: lastResult.grade ?? null,
      count: lastResult.total,
    });
    if (ok) navigate("/quiz");
  };

  const tiles = [
    { label: t("Jami ball"), value: score, color: "bg-lilac" },
    { label: t("To'g'ri javob"), value: correct, color: "bg-mint" },
    { label: t("Xato javob"), value: wrong, color: "bg-peach" },
  ];

  const shown = answers.map((a, i) => ({ ...a, number: i + 1 })).filter((a) => !onlyWrong || !a.isCorrect);
  const ghostButton = "btn rounded-full border-0 bg-white/15 px-6 text-current shadow-none hover:bg-white/25";

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      {percent >= 80 && <Confetti />}

      {/* ───────── Umumiy natija ───────── */}
      <section className="quiz-stage rounded-[2.25rem] p-6 sm:p-10">
        <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:text-left">
          <div
            className="radial-progress shrink-0 bg-white/15 text-secondary"
            style={{ "--value": percent, "--size": "9.5rem", "--thickness": "12px" }}
            role="progressbar"
            aria-valuenow={percent}
            aria-label={t("Natija: {n} foiz", { n: percent })}
          >
            <span className="text-4xl font-black text-white">{percent}%</span>
          </div>
          <div>
            <p className="font-bold opacity-75">
              {t("{name}, {level} daraja", {
                name: categoryName,
                level: difficulty ? t(difficulty.label).toLowerCase() : t("aralash"),
              })}
            </p>
            <h1 className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">{message.title}</h1>
            <p className="mt-2 max-w-md font-semibold opacity-80">{message.text}</p>
            {isReview && (
              <p className="mt-2 text-sm font-bold opacity-70">{t("Mashq natijasi reytingga qo'shilmaydi.")}</p>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-3">
          {tiles.map((tile) => (
            <div key={tile.label} className={`rounded-[1.5rem] p-4 text-[#1e1a3c] ${tile.color}`}>
              <div className="text-3xl font-black sm:text-4xl">{tile.value}</div>
              <div className="text-xs font-extrabold opacity-70 sm:text-sm">{tile.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
          <button type="button" className="btn rounded-full border-0 bg-secondary px-6 text-secondary-content hover:bg-white" onClick={handleRetry}>
            <RotateCcw className="h-4 w-4" strokeWidth={2.8} /> {t("Qayta urinish")}
          </button>
          {canChallenge && (
            <button type="button" className={ghostButton} onClick={handleChallenge}>
              <Swords className="h-4 w-4" /> {challengeNote || t("Do'stni chaqirish")}
            </button>
          )}
          <Link to="/" className={ghostButton}>
            <House className="h-4 w-4" /> {t("Bosh sahifa")}
          </Link>
          <Link to="/leaderboard" className={ghostButton}>
            <Trophy className="h-4 w-4" /> {t("Reyting")}
          </Link>
          <button type="button" className={ghostButton} onClick={handleShare}>
            <Share2 className="h-4 w-4" /> {shareNote || t("Ulashish")}
          </button>
        </div>

        {challengeLink && (
          <label className="mt-4 block">
            <span className="mb-1 block text-sm font-bold opacity-80">{t("Bellashuv havolasi:")}</span>
            <input
              readOnly
              className="input w-full rounded-full bg-white/90 font-semibold text-[#1e1a3c]"
              value={challengeLink}
              onFocus={(e) => e.target.select()}
            />
          </label>
        )}
      </section>

      {/* ───────── Bellashuv natijasi ───────── */}
      {lastResult.challenge && <ChallengeVerdict me={user ?? lastResult.name} result={lastResult} />}

      {/* ───────── Serverga saqlash holati ───────── */}
      {lastResult.saveStatus === "saving" && (
        <p role="status" className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-base-content/60">
          <span className="loading loading-spinner loading-xs" /> {t("Natija reytingga saqlanmoqda…")}
        </p>
      )}
      {lastResult.saveStatus === "error" && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-error/15 px-5 py-3 font-bold text-error">
          <CloudAlert className="h-5 w-5 shrink-0" />
          <span className="flex-1">{t("Natija reytingga saqlanmadi: {error}", { error: lastResult.saveError })}</span>
          <button type="button" className="btn btn-error btn-sm rounded-full" onClick={() => saveResult(lastResult)}>
            {t("Qayta saqlash")}
          </button>
        </div>
      )}

      {/* ───────── Xatolar ustida ishlash ───────── */}
      {mistakes.length > 0 && !isReview && (
        <div className="mt-6 flex flex-col gap-4 rounded-[2rem] bg-peach p-5 text-[#1e1a3c] sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="text-xl font-black">{t("Xatolar ustida ishlang")}</h2>
            <p className="text-sm font-semibold opacity-75">
              {t("Sizda {n} ta xato javob berilgan savol bor. To'g'ri javob bersangiz, ro'yxatdan chiqadi.", { n: mistakes.length })}
            </p>
          </div>
          <button type="button" className="btn rounded-full border-0 bg-[#1e1a3c] px-6 text-white hover:bg-[#2d2858]" onClick={handleReview}>
            <Repeat className="h-4 w-4" /> {t("Mashq qilish")}
          </button>
        </div>
      )}

      {/* ───────── Savollar tahlili ───────── */}
      <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-black">{t("Savollar tahlili")}</h2>
        {wrong > 0 && (
          <div className="flex rounded-full bg-base-100 p-1 ring-1 ring-base-300" role="radiogroup" aria-label={t("Qaysi savollar ko'rinsin")}>
            {[
              { id: false, label: t("Hammasi ({n})", { n: answers.length }) },
              { id: true, label: t("Xatolar ({n})", { n: wrong }) },
            ].map((o) => (
              <button
                key={String(o.id)}
                type="button"
                role="radio"
                aria-checked={onlyWrong === o.id}
                onClick={() => setOnlyWrong(o.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-extrabold transition-colors ${
                  onlyWrong === o.id ? "bg-primary text-primary-content" : "text-base-content/60 hover:text-base-content"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <ol className="space-y-3">
        {shown.map((a) => {
          const Icon = a.timedOut ? TimerOff : a.isCorrect ? Check : X;
          return (
            <li key={a.number} className="flex gap-4 rounded-[1.75rem] bg-base-100 p-4 ring-1 ring-base-300 sm:p-5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  a.isCorrect ? "bg-success text-success-content" : a.timedOut ? "bg-warning text-warning-content" : "bg-error text-error-content"
                }`}
                aria-label={a.isCorrect ? t("To'g'ri") : a.timedOut ? t("Vaqt tugagan") : t("Xato")}
              >
                <Icon className="h-5 w-5" strokeWidth={3} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-extrabold">
                    {a.number}. {a.question}
                  </h3>
                  <span className="shrink-0 font-black text-primary">+{a.points}</span>
                </div>
                <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="inline text-base-content/60">{t("Sizning javobingiz:")} </dt>
                    <dd className={`inline font-bold ${a.isCorrect ? "text-success" : a.timedOut ? "text-warning" : "text-error"}`}>
                      {a.timedOut ? t("vaqt tugadi") : `${LETTERS[a.selected]}) ${a.options[a.selected]}`}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-base-content/60">{t("To'g'ri javob:")} </dt>
                    <dd className="inline font-bold text-success">
                      {LETTERS[a.correctIndex]}) {a.options[a.correctIndex]}
                    </dd>
                  </div>
                </dl>
                {a.explanation && (
                  <p className="mt-3 flex gap-2 rounded-2xl bg-base-200 px-4 py-2.5 text-sm font-semibold">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={2.5} aria-label={t("Savol izohi")} />
                    <span>{a.explanation}</span>
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-base-content/50">{t("{n} soniyada javob berildi", { n: a.timeSpent })}</p>
                  {a.questionId && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs rounded-full text-base-content/60"
                      onClick={() => setReporting({ id: a.questionId, question: a.question })}
                    >
                      <Flag className="h-3.5 w-3.5" /> {t("Xato bormi?")}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <ReportModal question={reporting} onClose={() => setReporting(null)} />
    </div>
  );
}
