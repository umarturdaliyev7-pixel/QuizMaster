/**
 * Juftini top: 12 ta yopiq karta, 6 ta mos juft (masalan, davlat — poytaxt).
 *  - Bir yurishda ikkita karta ochiladi. Mos kelsa — ochiq qoladi, aks holda yopiladi.
 *  - Vaqt birinchi karta ochilganda boshlanadi.
 *  - Ball: memoryScore(yurishlar, soniyalar), eng ko'pi 1000.
 */
import { Check, Footprints, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { langSuffix, t, tk, useI18n } from "../i18n";
import { sounds } from "../utils/sound";
import { StatPills } from "./GameParts";
import { MEMORY_PAIRS, makeMemoryDeck, memoryScore } from "./gameData";

/** Mos kelmagan kartalar yopilguncha kutish (ms) */
const MISMATCH_DELAY = 900;
/** Oxirgi juft topilgandan keyin natijagacha kutish (ms) */
const FINISH_DELAY = 700;

export default function MemoryMatch({ setId, sound, onFinish }) {
  const { lang } = useI18n();
  const [deck] = useState(() => makeMemoryDeck(setId));
  /** Karta matni joriy tilda */
  const label = (card) => card[`text${langSuffix(lang)}`] ?? card.text;
  const [open, setOpen] = useState([]); // ochiq, hali juftlanmagan kartalar indekslari
  const [matched, setMatched] = useState([]); // topilgan juftlar (pair raqamlari)
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  const done = matched.length === MEMORY_PAIRS;

  const seconds = startedAt ? Math.floor((now - startedAt) / 1000) : 0;

  // Vaqt hisoblagichi: birinchi kartadan oxirgi juftgacha
  useEffect(() => {
    if (!startedAt || done) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [startedAt, done]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flip = (i) => {
    const card = deck.cards[i];
    if (done || open.length === 2 || open.includes(i) || matched.includes(card.pair)) return;
    if (!startedAt) {
      const at = Date.now();
      setStartedAt(at);
      setNow(at);
    }
    if (open.length === 0) {
      setOpen([i]);
      setMessage(t("Ochildi: {text}", { text: label(card) }));
      return;
    }

    const first = deck.cards[open[0]];
    const newMoves = moves + 1;
    setMoves(newMoves);
    if (first.pair === card.pair) {
      const newMatched = [...matched, card.pair];
      setMatched(newMatched);
      setOpen([]);
      setMessage(
        t("Juft topildi: {a} — {b}. {n} / {total}", { a: label(first), b: label(card), n: newMatched.length, total: MEMORY_PAIRS }),
      );
      if (newMatched.length === MEMORY_PAIRS) {
        const total = Math.floor((Date.now() - (startedAt ?? Date.now())) / 1000);
        setNow(Date.now());
        if (sound) sounds.finish();
        timer.current = setTimeout(
          () =>
            onFinish({
              score: memoryScore(newMoves, total),
              details: [
                { label: tk("To'plam"), value: deck.title },
                { label: tk("Yurishlar"), value: newMoves },
                { label: tk("Vaqt"), value: t("{n} soniya", { n: total }) },
              ],
            }),
          FINISH_DELAY,
        );
      } else if (sound) {
        sounds.correct();
      }
    } else {
      setOpen([open[0], i]);
      setMessage(t("Mos emas: {a} va {b}", { a: label(first), b: label(card) }));
      if (sound) sounds.wrong();
      timer.current = setTimeout(() => setOpen([]), MISMATCH_DELAY);
    }
  };

  const mismatch = open.length === 2;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatPills
          items={[
            { id: "pairs", icon: Check, text: t("{n} / {total} juft", { n: matched.length, total: MEMORY_PAIRS }) },
            { id: "moves", icon: Footprints, text: t("{n} yurish", { n: moves }) },
            { id: "time", icon: Timer, text: t("{n} soniya", { n: seconds }) },
          ]}
        />
        <p className="text-sm font-bold opacity-70">{t(deck.title)}</p>
      </div>

      <ul className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3" aria-label={t("Kartalar")}>
        {deck.cards.map((card, i) => {
          const isMatched = matched.includes(card.pair);
          const isOpen = isMatched || open.includes(i);
          const wrong = isOpen && !isMatched && mismatch;
          // Matnli tomon rangi: topilgan — yashil, mos emas — qizil, aks holda juftning tomoniga qarab
          const face = isMatched
            ? "bg-success text-success-content"
            : wrong
              ? "bg-error text-error-content"
              : card.side === "a"
                ? "option-idle"
                : "bg-secondary text-secondary-content";
          return (
            <li key={card.key}>
              <button
                type="button"
                onClick={() => flip(i)}
                aria-label={
                  isOpen
                    ? isMatched
                      ? t("{text}, topilgan", { text: label(card) })
                      : t("{text}, ochiq", { text: label(card) })
                    : t("Yopiq karta {n}", { n: i + 1 })
                }
                aria-pressed={isOpen}
                className={`flip-card group block aspect-[4/3] w-full rounded-3xl text-center font-black ${wrong ? "animate-shake" : ""} ${
                  isMatched ? "cursor-default" : ""
                }`}
              >
                <span className="flip-inner block">
                  {/* Orqa tomoni (yopiq karta) */}
                  <span
                    className="flip-face flex items-center justify-center rounded-3xl bg-white/15 ring-2 ring-inset ring-white/20 transition-colors group-hover:bg-white/25"
                    aria-hidden="true"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-2xl">?</span>
                  </span>
                  {/* Old tomoni (matn) */}
                  <span className={`flip-face flip-front flex items-center justify-center rounded-3xl p-2 ${face}`} aria-hidden="true">
                    <span className={`block max-w-full break-words text-sm leading-tight sm:text-base ${isMatched ? "animate-pop" : ""}`}>
                      {label(card)}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="sr-only" aria-live="polite">
        {message}
      </p>
      <p className="mt-5 text-center text-sm font-semibold opacity-70">
        {done ? t("Barakalla! Hamma juftlar topildi.") : t("Ikki kartani oching. Mos juftlar ochiq qoladi.")}
      </p>
    </div>
  );
}
