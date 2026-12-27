/**
 * Rost yoki yolg'on: savol va bitta javob ko'rsatiladi — javob to'g'rimi?
 *  - 10, 15 yoki 20 ta da'vo; har biriga 6 soniyadan (10 ta — 60 soniya). Hammasiga javob berilganda
 *    yoki vaqt tugaganda o'yin tugaydi.
 *  - To'g'ri qaror: 10 ball, har 5 ta ketma-ket to'g'ri qarorga +20.
 *  - Xato qaror: vaqtdan 3 soniya ayriladi va to'g'ri javob ko'rsatiladi.
 *  - Hammasiga vaqtida javob berilsa, qolgan har soniya uchun +1 ball (tezlik ham ahamiyatli bo'lsin).
 *  - Klaviatura: ← yoki 1 — Rost, → yoki 2 — Yolg'on.
 */
import { Check, Flame, Keyboard, ListOrdered, Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t, tk, useI18n } from "../i18n";
import { sounds } from "../utils/sound";
import { ClockBar, FeedbackLine, StatPills } from "./GameParts";
import { localizeStatement, makeStatements, trueFalseTime } from "./gameData";
import { useGameClock } from "./useGameClock";

const PENALTY = 3000;
/** Hammasiga javob berilganda qolgan har bir soniya uchun ball */
const TIME_BONUS = 1;
const POINTS = 10;
const STREAK_BONUS = 20;
/** Javobdan keyin keyingi da'vogacha kutish (ms): xatoda to'g'ri javobni o'qishga ulgurish uchun uzunroq */
const NEXT_DELAY = { ok: 450, wrong: 1300 };

export default function TrueFalse({ questions, length, sound, onFinish }) {
  const { lang } = useI18n();
  const totalTime = trueFalseTime(length);
  const [deck, setDeck] = useState(() => makeStatements(questions));
  const [index, setIndex] = useState(0);
  const [stats, setStats] = useState({ score: 0, correct: 0, wrong: 0, streak: 0, maxStreak: 0 });
  const [locked, setLocked] = useState(null); // { choice, ok } — javob berilgan, keyingisini kutyapmiz
  const [feedback, setFeedback] = useState(null);
  const [penalties, setPenalties] = useState(0);
  const ended = useRef(false);
  const nextTimer = useRef(null);
  const count = useRef(0);
  /** Oxirgi da'voga javob berildi: { stats, bonus } — natija shu qiymatlardan chiqadi */
  const done = useRef(null);

  useEffect(() => () => clearTimeout(nextTimer.current), []);

  const statement = localizeStatement(deck[index], lang);

  /** O'yinni tugatish: hammasiga javob berilganda (vaqt bonusi bilan) yoki vaqt tugaganda */
  const finish = (final = done.current ?? { stats, bonus: 0 }) => {
    if (ended.current) return;
    ended.current = true;
    clearTimeout(nextTimer.current);
    if (sound) sounds.finish();
    const { stats: s, bonus } = final;
    const answered = s.correct + s.wrong;
    onFinish({
      score: s.score + bonus,
      details: [
        { label: tk("To'g'ri qarorlar"), value: s.correct },
        { label: tk("Xato qarorlar"), value: s.wrong },
        { label: tk("Aniqlik"), value: answered ? `${Math.round((s.correct / answered) * 100)}%` : "—" },
        { label: tk("Eng uzun seriya"), value: s.maxStreak },
        { label: tk("Vaqt bonusi"), value: bonus },
      ],
    });
  };

  const { left, penalize } = useGameClock(totalTime, () => finish());

  /** choice: true — «Rost», false — «Yolg'on» */
  const decide = (choice) => {
    if (ended.current || locked || done.current) return;
    const ok = choice === statement.truth;
    count.current += 1;
    let next;
    if (ok) {
      const streak = stats.streak + 1;
      const bonus = streak % 5 === 0 ? STREAK_BONUS : 0;
      next = { ...stats, score: stats.score + POINTS + bonus, correct: stats.correct + 1, streak, maxStreak: Math.max(stats.maxStreak, streak) };
      setFeedback({ id: count.current, ok: true, text: bonus ? t("To'g'ri! +{n} va seriya uchun +{bonus}", { n: POINTS, bonus }) : t("To'g'ri! +{n} ball", { n: POINTS }) });
      if (sound) sounds.correct();
    } else {
      penalize(PENALTY);
      setPenalties((p) => p + 1);
      next = { ...stats, wrong: stats.wrong + 1, streak: 0 };
      setFeedback({
        id: count.current,
        ok: false,
        text: statement.truth
          ? t("Xato: bu javob to'g'ri edi. −3 soniya")
          : t("Xato. To'g'ri javob: {answer}. −3 soniya", { answer: statement.correct }),
      });
      if (sound) sounds.wrong();
    }
    setStats(next);
    setLocked({ choice, ok });
    // Oxirgi da'vo: vaqt bonusi javob berilgan paytdagi qolgan vaqtdan (jarima ayirilgan holda) hisoblanadi
    const last = count.current >= length;
    if (last) {
      const secondsLeft = Math.floor(Math.max(0, left - (ok ? 0 : PENALTY)) / 1000);
      done.current = { stats: next, bonus: secondsLeft * TIME_BONUS };
    }
    nextTimer.current = setTimeout(
      () => {
        if (last) {
          finish(done.current);
          return;
        }
        setLocked(null);
        if (index + 1 < deck.length) {
          setIndex(index + 1);
        } else {
          // Bazada savollar kam bo'lsa — yangi tartibda qaytadan
          setDeck(makeStatements(questions));
          setIndex(0);
        }
      },
      ok ? NEXT_DELAY.ok : NEXT_DELAY.wrong,
    );
  };

  // Klaviatura: ← / 1 — Rost, → / 2 — Yolg'on
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        decide(true);
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        decide(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /** Tugma rangi: javobdan keyin to'g'ri tanlov yashil, xato tanlangan qizil */
  const buttonClass = (choice) => {
    if (!locked) return "option-idle";
    if (choice === statement.truth) return "btn-success";
    if (choice === locked.choice) return "btn-error";
    return "option-idle opacity-45";
  };

  return (
    <div>
      <ClockBar left={left} total={totalTime} penaltyKey={penalties} />

      <div className="mt-4">
        <StatPills
          items={[
            { id: "progress", icon: ListOrdered, text: t("Savol {i} / {n}", { i: Math.min(length, stats.correct + stats.wrong + (locked ? 0 : 1)), n: length }) },
            { id: "score", icon: Star, text: t("{n} ball", { n: stats.score }) },
            { id: "count", icon: Check, text: t("{n} to'g'ri", { n: stats.correct }) },
            ...(stats.streak >= 2 ? [{ id: "streak", icon: Flame, text: t("{n} ketma-ket", { n: stats.streak }), highlight: true }] : []),
          ]}
        />
      </div>

      <div key={`${statement.id}-${index}`} className={`mt-8 ${locked && !locked.ok ? "animate-shake" : "animate-rise"}`}>
        <h2 className="text-2xl font-black leading-tight sm:text-3xl">{statement.question}</h2>
        <p className="mt-5 text-sm font-bold opacity-70">{t("Ko'rsatilgan javob")}</p>
        <p className="mt-2 inline-block rounded-3xl bg-white/15 px-5 py-3 text-xl font-black sm:text-2xl">{statement.shown}</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => decide(true)}
          tabIndex={locked ? -1 : 0}
          className={`btn h-auto min-h-16 gap-2 rounded-full border-0 text-lg font-black shadow-none ${locked ? "pointer-events-none" : ""} ${buttonClass(true)}`}
        >
          <Check className="h-6 w-6" strokeWidth={3} /> {t("Rost")}
        </button>
        <button
          type="button"
          onClick={() => decide(false)}
          tabIndex={locked ? -1 : 0}
          className={`btn h-auto min-h-16 gap-2 rounded-full border-0 text-lg font-black shadow-none ${locked ? "pointer-events-none" : ""} ${buttonClass(false)}`}
        >
          <X className="h-6 w-6" strokeWidth={3} /> {t("Yolg'on")}
        </button>
      </div>

      <div className="mt-5">
        <FeedbackLine feedback={feedback} />
      </div>
      <p className="mt-2 hidden items-center justify-center gap-2 text-sm font-semibold opacity-60 sm:flex">
        <Keyboard className="h-4 w-4" /> {t("← yoki 1 — Rost, → yoki 2 — Yolg'on")}
      </p>
    </div>
  );
}
