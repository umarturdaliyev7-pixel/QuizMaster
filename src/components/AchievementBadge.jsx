/**
 * AchievementBadge — bitta yutuq (nishon) kartochkasi.
 * Ochilgan yutuq rangli, ochilmagani kulrang va progress chizig'i bilan ko'rsatiladi.
 */
import { CalendarCheck, Crown, Flame, Footprints, GraduationCap, Lock, Medal, Mountain, Star, Sun, Zap } from "lucide-react";
import { t } from "../i18n";

const ICONS = {
  footprints: Footprints,
  medal: Medal,
  crown: Crown,
  flame: Flame,
  zap: Zap,
  graduation: GraduationCap,
  calendar: CalendarCheck,
  sun: Sun,
  mountain: Mountain,
  star: Star,
};

export default function AchievementBadge({ achievement }) {
  const { title, text, icon, color, unlocked, current, target, percent } = achievement;
  const Icon = ICONS[icon] ?? Star;

  return (
    <li
      className={`flex gap-3 rounded-[1.5rem] p-4 ring-1 ${
        unlocked ? `${color} text-[#1e1a3c] ring-transparent` : "bg-base-100 ring-base-300"
      }`}
    >
      <span
        className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          unlocked ? "bg-white/60" : "bg-base-200 text-base-content/40"
        }`}
      >
        <Icon className="h-6 w-6" strokeWidth={2.4} />
        {!unlocked && (
          <Lock className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-base-100 p-0.5 text-base-content/60" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black leading-tight">{t(title)}</p>
        <p className={`text-xs font-semibold ${unlocked ? "opacity-75" : "text-base-content/60"}`}>{t(text)}</p>
        {unlocked ? (
          <p className="mt-1 text-xs font-extrabold">{t("Ochildi")}</p>
        ) : (
          <div className="mt-2 flex items-center gap-2">
            <progress className="progress progress-primary h-1.5 flex-1" value={percent} max={100} />
            <span className="text-xs font-bold text-base-content/60">
              {current}/{target}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}
