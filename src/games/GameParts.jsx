/**
 * O'yinlarning umumiy qismlari. Hammasi o'yin sahnasi (.quiz-stage) ichida ishlatiladi.
 */
import { ChevronLeft, Volume2, VolumeX } from "lucide-react";
import { t } from "../i18n";

/** Yuqori panel: chiqish, sarlavha, ovoz */
export function GameHeader({ title, subtitle, onQuit, sound, onToggleSound }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="btn btn-circle border-0 bg-white/15 text-current shadow-none hover:bg-white/25"
        onClick={onQuit}
        aria-label={t("O'yindan chiqish")}
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={2.6} />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <h1 className="truncate text-lg font-black">{title}</h1>
        {subtitle && <p className="truncate text-sm font-bold opacity-70">{subtitle}</p>}
      </div>
      <button
        type="button"
        onClick={onToggleSound}
        className="btn btn-circle border-0 bg-white/15 text-current shadow-none hover:bg-white/25"
        aria-label={sound ? t("Ovozni o'chirish") : t("Ovozni yoqish")}
        aria-pressed={sound}
      >
        {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </button>
    </div>
  );
}

/**
 * Qolgan vaqt: soniyalar va chiziq. Oxirgi 10 soniyada qizil.
 * penaltyKey o'zgarganda "−3 s" belgisi qisqa ko'rinadi.
 */
export function ClockBar({ left, total, penaltyKey = 0 }) {
  const seconds = Math.ceil(left / 1000);
  const percent = Math.max(0, Math.min(100, (left / total) * 100));
  const low = seconds <= 10;
  return (
    <div className="flex items-center gap-3">
      <span className={`w-12 text-3xl font-black tabular-nums ${low ? "text-error" : ""}`} aria-hidden="true">
        {seconds}
      </span>
      <div
        className="h-3 flex-1 overflow-hidden rounded-full bg-white/20"
        role="progressbar"
        aria-label={t("Qolgan vaqt")}
        aria-valuemin={0}
        aria-valuemax={Math.round(total / 1000)}
        aria-valuenow={seconds}
        aria-valuetext={t("{n} soniya qoldi", { n: seconds })}
      >
        <div className={`h-full rounded-full ${low ? "bg-error" : "bg-secondary"}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="w-12 text-right text-sm font-black text-error" aria-hidden="true">
        {penaltyKey > 0 && (
          <span key={penaltyKey} className="animate-fade-out inline-block">
            {t("−{n} s", { n: 3 })}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * Kichik ko'rsatkichlar qatori: ball, seriya va h.k.
 * @param {{id: string, text: string, icon?: Function, highlight?: boolean}[]} items
 */
export function StatPills({ items }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(({ id, text, icon: Icon, highlight }) => (
        <li
          key={id}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold tabular-nums ${
            highlight ? "bg-secondary text-secondary-content" : "bg-white/15"
          }`}
        >
          {Icon && <Icon className="h-4 w-4" strokeWidth={2.6} />}
          {text}
        </li>
      ))}
    </ul>
  );
}

/**
 * Javobdan keyingi qisqa xabar (yashil yoki qizil pill).
 * Ekran o'quvchilar uchun aria-live hududi doim joyida turadi.
 */
export function FeedbackLine({ feedback }) {
  return (
    <div className="min-h-12" aria-live="polite">
      {feedback && (
        <p
          key={feedback.id}
          className={`animate-rise inline-flex items-center gap-2 rounded-full px-4 py-2 font-extrabold ${
            feedback.ok ? "bg-success text-success-content" : "bg-error text-error-content"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
