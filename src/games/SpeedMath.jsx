/**
 * Tezkor hisob: 60 soniyada iloji boricha ko'p misol yechish.
 *  - O'yin roppa-rosa 60 soniya davom etadi (xato javob vaqtni kamaytirmaydi).
 *  - Har LEVEL_EVERY (5) to'g'ri javobdan keyin daraja oshadi (1 → 6).
 *  - To'g'ri javob: 10 × daraja ball, har 5 ta ketma-ket to'g'ri javobga +25.
 *  - Xato javob seriyani uzadi.
 *  - Natijada 60 soniyada nechta to'g'ri javob berilgani alohida ko'rsatiladi.
 *  - Klaviatura: 1–4.
 */
import { Check, Flame, Keyboard, Star, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t, tk } from "../i18n";
import { sounds } from "../utils/sound";
import { ClockBar, FeedbackLine, StatPills } from "./GameParts";
import { LEVEL_EVERY, MAX_LEVEL, makeProblem, speedPoints } from "./gameData";
import { useGameClock } from "./useGameClock";

export const SPEED_TIME = 60_000;

const levelFor = (correct) => Math.min(MAX_LEVEL, 1 + Math.floor(correct / LEVEL_EVERY));

/** Oldingisidan farq qiladigan yangi misol */
function nextProblem(level, prevText) {
  let p = makeProblem(level);
  for (let i = 0; i < 5 && p.text === prevText; i++) p = makeProblem(level);
  return p;
}

export default function SpeedMath({ sound, onFinish }) {
  const [problem, setProblem] = useState(() => ({ ...makeProblem(1), n: 0 }));
  const [stats, setStats] = useState({ score: 0, correct: 0, wrong: 0, streak: 0, maxStreak: 0 });
  const [feedback, setFeedback] = useState(null);
  const ended = useRef(false);
  const level = levelFor(stats.correct);

  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    if (sound) sounds.finish();
    onFinish({
      score: stats.score,
      summary: { key: tk("{sec} soniyada {n} ta to'g'ri javob"), vars: { sec: SPEED_TIME / 1000, n: stats.correct } },
      details: [
        { label: tk("To'g'ri javoblar"), value: stats.correct },
        { label: tk("Xato javoblar"), value: stats.wrong },
        { label: tk("Erishilgan daraja"), value: level },
        { label: tk("Eng uzun seriya"), value: stats.maxStreak },
      ],
    });
  };

  const { left } = useGameClock(SPEED_TIME, finish);

  const answer = (value) => {
    if (ended.current) return;
    const n = problem.n + 1;
    if (value === problem.answer) {
      const streak = stats.streak + 1;
      const correct = stats.correct + 1;
      const points = speedPoints(level, streak);
      const newLevel = levelFor(correct);
      setStats((s) => ({ ...s, score: s.score + points, correct, streak, maxStreak: Math.max(s.maxStreak, streak) }));
      setProblem({ ...nextProblem(newLevel, problem.text), n });
      setFeedback({
        id: n,
        ok: true,
        text:
          newLevel > level
            ? t("To'g'ri! +{n} ball. Endi {level}-daraja", { n: points, level: newLevel })
            : t("To'g'ri! +{n} ball", { n: points }),
      });
      if (sound) sounds.correct();
    } else {
      setStats((s) => ({ ...s, wrong: s.wrong + 1, streak: 0 }));
      setProblem({ ...nextProblem(level, problem.text), n });
      setFeedback({ id: n, ok: false, text: t("Xato: {expr} = {answer}", { expr: problem.text, answer: problem.answer }) });
      if (sound) sounds.wrong();
    }
  };

  // Klaviatura: 1–4
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i === -1) return;
      e.preventDefault();
      answer(problem.options[i]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div>
      <ClockBar left={left} total={SPEED_TIME} />

      <div className="mt-4">
        <StatPills
          items={[
            { id: "score", icon: Star, text: t("{n} ball", { n: stats.score }) },
            { id: "correct", icon: Check, text: t("{n} to'g'ri", { n: stats.correct }) },
            { id: "level", icon: TrendingUp, text: t("{n}-daraja", { n: level }) },
            ...(stats.streak >= 2 ? [{ id: "streak", icon: Flame, text: t("{n} ketma-ket", { n: stats.streak }), highlight: true }] : []),
          ]}
        />
      </div>

      <div className={`mt-8 text-center ${feedback && !feedback.ok ? "animate-shake" : ""}`} key={problem.n}>
        <p className="text-sm font-bold opacity-70">{t("Misol {n}", { n: problem.n + 1 })}</p>
        <p className="animate-rise mt-2 text-5xl font-black tabular-nums sm:text-7xl" aria-live="off">
          {problem.text} = ?
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {problem.options.map((option, i) => (
          <button
            key={`${problem.n}-${option}`}
            type="button"
            onClick={() => answer(option)}
            className="option-idle btn h-auto min-h-16 gap-3 rounded-full border-0 py-2 pl-2 pr-5 text-2xl font-black shadow-none"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/8 text-sm font-black" aria-hidden="true">
              {i + 1}
            </span>
            <span className="flex-1 text-center tabular-nums">{option}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 text-center">
        <FeedbackLine feedback={feedback} />
      </div>
      <p className="mt-2 hidden items-center justify-center gap-2 text-sm font-semibold opacity-60 sm:flex">
        <Keyboard className="h-4 w-4" /> {t("Javob berish uchun 1–4 tugmalarini bosing")}
      </p>
    </div>
  );
}
