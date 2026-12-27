/**
 * GamePlay — bitta o'yin (/games/:gameId).
 * Bosqichlar: tanishtiruv (qoidalar va sozlamalar) → 3-2-1 sanog'i → o'yin → natija.
 * Natija Supabase'ga (game_scores) saqlanadi; jadval yo'q bo'lsa o'yin baribir ishlaydi.
 */
import { ChevronLeft, LayoutGrid, Play, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Confetti from "../components/Confetti";
import { useQuiz } from "../context/QuizContext";
import { GameHeader } from "../games/GameParts";
import MemoryMatch from "../games/MemoryMatch";
import SpeedMath from "../games/SpeedMath";
import TrueFalse from "../games/TrueFalse";
import { MEMORY_SETS, MIN_STATEMENTS, SECONDS_PER_STATEMENT, TF_LENGTHS, trueFalseTime } from "../games/gameData";
import { GAME_ICONS } from "../games/gameIcons";
import { t, useI18n } from "../i18n";
import { supabase } from "../lib/supabase";
import { fetchMyBests, getGame, saveGameScore } from "../services/games";
import { GRADES, MIXED, gradeLabel, questionPool } from "../utils/quizUtils";
import { sounds } from "../utils/sound";

const COUNTDOWN_FROM = 3;
const COUNTDOWN_STEP = 700; // ms
/** O'yinlarning standart vaqti (soniya); «Rost yoki yolg'on»niki savollar soniga bog'liq */
const GAME_SECONDS = 60;

/** «Rost yoki yolg'on»da tanlangan savollar soni — brauzerda eslab qolinadi */
const TF_LENGTH_KEY = "qm_tf_length";
function readTfLength() {
  try {
    const value = JSON.parse(localStorage.getItem(TF_LENGTH_KEY));
    return TF_LENGTHS.includes(value) ? value : TF_LENGTHS[0];
  } catch {
    return TF_LENGTHS[0];
  }
}

export default function GamePlay() {
  const { gameId } = useParams();
  useI18n(); // til almashganda qayta chizish
  const game = getGame(gameId);

  if (!game) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-black">{t("Bunday o'yin yo'q")}</h1>
        <p className="font-semibold text-base-content/60">{t("O'yinlar ro'yxatidan birini tanlang.")}</p>
        <Link to="/games" className="btn btn-primary rounded-full px-6">
          {t("O'yinlar ro'yxati")}
        </Link>
      </div>
    );
  }
  // key — boshqa o'yinga o'tilganda holat to'liq yangilanadi
  return <GameRunner key={game.id} game={game} />;
}

/** Tanlov tugmalari (radio) */
function ChoiceChips({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-extrabold text-base-content/60">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.label}
            className={`cursor-pointer rounded-full px-4 py-2.5 text-sm font-extrabold ring-1 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-secondary ${
              value === o.id ? "bg-secondary text-[#1e1a3c] ring-secondary" : "bg-base-100 text-base-content/70 ring-base-300 hover:text-base-content"
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Natijani saqlash holati haqida bir qator */
function SaveStatus({ save }) {
  const text = {
    saving: t("Natija saqlanmoqda…"),
    saved: t("Natija saqlandi va reytingga qo'shildi."),
    skipped: t("0 ball saqlanmaydi. Yana urinib ko'ring!"),
    missing: save.message,
    error: t("Natija saqlanmadi: {error}", { error: save.message }),
  }[save.status];
  if (!text) return null;
  const tone = save.status === "error" ? "text-error" : save.status === "saved" ? "text-success" : "text-base-content/70";
  return (
    <p className={`text-center text-sm font-bold ${tone}`} role="status">
      {text}
    </p>
  );
}

function GameRunner({ game }) {
  const { account, questions, sound, toggleSound, grade: storedGrade } = useQuiz();
  const [phase, setPhase] = useState("intro"); // intro | countdown | playing | over
  const [runKey, setRunKey] = useState(0);
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const [result, setResult] = useState(null);
  const [save, setSave] = useState({ status: "idle" });
  const [bests, setBests] = useState(null); // null — hali yuklanmagan

  // "Rost yoki yolg'on": kamida MIN_STATEMENTS savoli bor sinflar
  const grades = GRADES.filter((g) => questionPool(questions, MIXED, g).length >= MIN_STATEMENTS);
  // Tanlanmaguncha — saqlangan sinf. Savollar sahifa ochilgandan keyin yuklansa ham to'g'ri ishlaydi.
  const [picked, setGrade] = useState(undefined);
  const choice = picked === undefined ? storedGrade : picked;
  const grade = grades.includes(choice) ? choice : null;
  const pool = questionPool(questions, MIXED, grade);
  // "Rost yoki yolg'on": savollar soni (10 / 15 / 20)
  const [tfLength, setTfLengthState] = useState(readTfLength);
  const setTfLength = (n) => {
    setTfLengthState(n);
    try {
      localStorage.setItem(TF_LENGTH_KEY, JSON.stringify(n));
    } catch {
      // xotira yopiq bo'lsa (maxfiy rejim) — tanlov faqat shu sahifada qoladi
    }
  };
  // "Juftini top": to'plam
  const [setId, setSetId] = useState("random");

  const Icon = GAME_ICONS[game.icon];
  const timed = game.id !== "memory";
  const best = bests?.[game.id];
  const notEnough = game.id === "true_false" && pool.length < MIN_STATEMENTS;
  const gameSeconds = game.id === "true_false" ? trueFalseTime(tfLength) / 1000 : GAME_SECONDS;

  // Foydalanuvchining shu o'yindagi rekordi
  useEffect(() => {
    if (!account?.id) return;
    let alive = true;
    fetchMyBests(supabase, account.id)
      .then((b) => alive && setBests(b))
      .catch(() => alive && setBests({}));
    return () => {
      alive = false;
    };
  }, [account?.id]);

  // 3-2-1 sanog'i
  useEffect(() => {
    if (phase !== "countdown") return;
    if (sound) sounds.tick();
    const timer = setTimeout(() => {
      if (countdown <= 1) setPhase("playing");
      else setCountdown((c) => c - 1);
    }, COUNTDOWN_STEP);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, countdown]);

  const start = () => {
    if (notEnough) return;
    setResult(null);
    setSave({ status: "idle" });
    setRunKey((k) => k + 1);
    setCountdown(COUNTDOWN_FROM);
    setPhase(timed ? "countdown" : "playing");
    window.scrollTo({ top: 0 });
  };

  /** summary — ixtiyoriy qisqa xulosa ({ key, vars }), ball ostida ko'rsatiladi (masalan, «60 soniyada 12 ta to'g'ri javob») */
  const handleFinish = async ({ score, details, summary = null }) => {
    const isRecord = score > 0 && bests !== null && (best === undefined || score > best);
    setResult({ score, details, summary, isRecord, previousBest: best });
    setPhase("over");
    window.scrollTo({ top: 0 });
    if (score <= 0) {
      setSave({ status: "skipped" });
      return;
    }
    setSave({ status: "saving" });
    const res = await saveGameScore(supabase, game.id, score);
    if (res.ok) {
      setSave({ status: "saved" });
      setBests((b) => ({ ...b, [game.id]: Math.max(b?.[game.id] ?? 0, score) }));
    } else {
      setSave({ status: res.missing ? "missing" : "error", message: res.error });
    }
  };

  /* ───────── O'yin sahnasi: sanoq va o'yin ───────── */
  if (phase === "countdown" || phase === "playing") {
    const subtitle = game.id === "true_false" ? (grade ? t("{grade}-sinf savollari", { grade }) : t("Barcha savollar")) : null;
    return (
      <div className="quiz-stage min-h-[calc(100dvh-4rem)] px-4 pb-10 pt-5 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <GameHeader title={t(game.title)} subtitle={subtitle} onQuit={() => setPhase("intro")} sound={sound} onToggleSound={toggleSound} />
          <div className="mt-6">
            {phase === "countdown" ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-4 text-center" role="timer" aria-live="assertive">
                <p className="font-extrabold opacity-75">{t("Tayyorlaning: {n} soniya", { n: gameSeconds })}</p>
                <span key={countdown} className="animate-pop flex h-36 w-36 items-center justify-center rounded-full bg-white/15 text-8xl font-black tabular-nums">
                  {countdown}
                </span>
                <button
                  type="button"
                  className="btn btn-sm rounded-full border-0 bg-white/15 px-5 text-current shadow-none hover:bg-white/25"
                  onClick={() => setPhase("playing")}
                >
                  {t("Hoziroq boshlash")}
                </button>
              </div>
            ) : game.id === "speed_math" ? (
              <SpeedMath key={runKey} sound={sound} onFinish={handleFinish} />
            ) : game.id === "true_false" ? (
              <TrueFalse key={runKey} questions={pool} length={tfLength} sound={sound} onFinish={handleFinish} />
            ) : (
              <MemoryMatch key={runKey} setId={setId} sound={sound} onFinish={handleFinish} />
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ───────── Natija ───────── */
  if (phase === "over" && result) {
    const celebrate = result.isRecord && (save.status === "saving" || save.status === "saved");
    return (
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
        {celebrate && <Confetti />}
        <section className="quiz-stage animate-rise rounded-[2.25rem] px-6 py-10 text-center sm:px-10">
          <p className="font-extrabold opacity-75">{t(game.title)}</p>
          <p className="mt-2 text-7xl font-black tabular-nums sm:text-8xl">{result.score}</p>
          <p className="text-lg font-extrabold opacity-80">{t("ball")}</p>
          {result.summary && <p className="mt-4 text-xl font-black sm:text-2xl">{t(result.summary.key, result.summary.vars)}</p>}
          {/* Rekord faqat natija saqlanayotgan/saqlangan bo'lsa (jadval yo'q bo'lsa — rekord ham yo'q) */}
          {celebrate ? (
            <p className="animate-pop mt-5 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-black text-secondary-content">
              <Trophy className="h-5 w-5" /> {result.previousBest === undefined ? t("Birinchi rekordingiz!") : t("Yangi rekord!")}
            </p>
          ) : (
            result.previousBest !== undefined && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-extrabold">
                <Trophy className="h-5 w-5" /> {t("Rekordingiz: {n}", { n: result.previousBest })}
              </p>
            )
          )}
        </section>

        {/* Mobilda 2 ustun, kattaroq ekranda — har bir ko'rsatkichga teng ustun */}
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
          {result.details.map((d) => (
            <div key={d.label} className="rounded-[1.5rem] bg-base-100 p-4 ring-1 ring-base-300">
              <dt className="text-xs font-bold text-base-content/60">{t(d.label)}</dt>
              <dd className="mt-1 break-words text-xl font-black">{typeof d.value === "string" ? t(d.value) : d.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5">
          <SaveStatus save={save} />
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" className="btn btn-primary rounded-full px-8" onClick={start}>
            <RotateCcw className="h-4 w-4" /> {t("Yana o'ynash")}
          </button>
          <Link to="/games" className="btn rounded-full border-base-300 bg-base-100 px-8">
            <LayoutGrid className="h-4 w-4" /> {t("O'yinlar va reyting")}
          </Link>
        </div>
      </div>
    );
  }

  /* ───────── Tanishtiruv: qoidalar va sozlamalar ───────── */
  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      <Link to="/games" className="btn btn-ghost btn-sm -ml-2 rounded-full">
        <ChevronLeft className="h-4 w-4" /> {t("O'yinlar")}
      </Link>

      <section className={`relative mt-3 overflow-hidden rounded-[2.25rem] p-6 text-[#1e1a3c] sm:p-8 ${game.color}`}>
        <Icon className="pointer-events-none absolute -bottom-8 -right-8 h-48 w-48 opacity-15" strokeWidth={1.6} aria-hidden="true" />
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/60">
          <Icon className="h-7 w-7" strokeWidth={2.4} aria-hidden="true" />
        </span>
        <h1 className="relative mt-6 text-4xl font-black leading-tight sm:text-5xl">{t(game.title)}</h1>
        <p className="relative mt-2 max-w-lg font-semibold opacity-80">{t(game.text)}</p>
        <p className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-sm font-extrabold">
          <Trophy className="h-4 w-4" aria-hidden="true" />
          {bests === null ? t("Rekord yuklanmoqda…") : best === undefined ? t("Hali o'ynamagansiz") : t("Rekordingiz: {n}", { n: best })}
        </p>
      </section>

      <section className="mt-5 rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300">
        <h2 className="text-xl font-black">{t("Qoidalar")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 font-semibold text-base-content/80">
          {game.rules.map((rule) => (
            <li key={rule}>{t(rule)}</li>
          ))}
        </ul>
      </section>

      {game.id === "true_false" && (
        <div className="mt-6 space-y-6">
          <div>
            <ChoiceChips
              legend={t("Savollar soni")}
              name="tf-length"
              options={TF_LENGTHS.map((n) => ({ id: n, label: t("{n} ta savol", { n }) }))}
              value={tfLength}
              onChange={setTfLength}
            />
            <p className="mt-3 text-sm font-semibold text-base-content/60">
              {t("Har savolga {sec} soniya, jami {total} soniya.", { sec: SECONDS_PER_STATEMENT, total: gameSeconds })}
            </p>
          </div>
          <div>
            <ChoiceChips
              legend={t("Qaysi savollar bilan o'ynaysiz?")}
              name="tf-grade"
              options={[{ id: null, label: t("Barcha savollar") }, ...grades.map((g) => ({ id: g, label: gradeLabel(g) }))]}
              value={grade}
              onChange={setGrade}
            />
            <p className="mt-3 text-sm font-semibold text-base-content/60">
              {notEnough
                ? t("O'ynash uchun kamida {min} ta savol kerak, hozir {n} ta.", { min: MIN_STATEMENTS, n: pool.length })
                : t("{n} ta savoldan tasodifiy tartibda.", { n: pool.length })}
            </p>
          </div>
        </div>
      )}

      {game.id === "memory" && (
        <div className="mt-6">
          <ChoiceChips
            legend={t("Kartalar to'plami")}
            name="memory-set"
            options={[{ id: "random", label: t("Tasodifiy") }, ...MEMORY_SETS.map((s) => ({ id: s.id, label: t(s.title) }))]}
            value={setId}
            onChange={setSetId}
          />
        </div>
      )}

      <button type="button" className="btn btn-primary btn-lg mt-8 w-full rounded-full sm:w-auto sm:px-10" onClick={start} disabled={notEnough}>
        <Play className="h-5 w-5" fill="currentColor" /> {t("O'yinni boshlash")}
      </button>
    </div>
  );
}
