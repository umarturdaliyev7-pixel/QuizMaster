/**
 * Timer — daisyUI "radial-progress" taymer (test sahnasida ishlatiladi).
 * Faqat ko'rsatadi: vaqtni hisoblash ota komponentda.
 *
 * @param {number} timeLeft  qolgan soniyalar
 * @param {number} total     umumiy soniyalar
 */
import { t } from "../i18n";

export default function Timer({ timeLeft, total }) {
  const percent = Math.min(100, Math.max(0, Math.round((timeLeft / total) * 100)));
  const urgent = timeLeft <= 5;

  return (
    <div
      className={`radial-progress bg-white/15 font-black transition-colors duration-300 ${
        urgent ? "text-error" : "text-secondary"
      }`}
      style={{ "--value": percent, "--size": "4rem", "--thickness": "5px" }}
      role="progressbar"
      aria-valuenow={timeLeft}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={t("Qolgan vaqt: {n} soniya", { n: timeLeft })}
    >
      {/* Halqa rangi "currentColor" dan olinadi, raqam esa alohida rangda */}
      <span className={`text-lg ${urgent ? "text-error" : "text-white"}`}>{timeLeft}</span>
    </div>
  );
}
