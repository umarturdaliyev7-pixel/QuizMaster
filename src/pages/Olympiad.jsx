/**
 * Olympiad — "Olimpiada" bo'limi: fan olimpiadalariga tayyorgarlik.
 * Har fandan qiyin, o'ylashni talab qiladigan savollar (questions.olympiad = true, 005_olimpiada.sql):
 * bitta testda 10 ta savol, har biriga 60 soniya. Natija reytingga "Olimpiada: <fan>" bo'lib yoziladi.
 * Bu savollar oddiy testlar, kunlik test va o'yinlarga aralashmaydi.
 */
import { ListChecks, Medal, Timer, Trophy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CategoryCard from "../components/CategoryCard";
import { useQuiz } from "../context/QuizContext";
import { useI18n } from "../i18n";
import { OLYMPIAD, OLYMPIAD_LENGTH, OLYMPIAD_TIME, olympiadCategory, playerKey } from "../utils/quizUtils";

export default function Olympiad() {
  const { categories, olympiadQuestions, startQuiz, leaderboard, account } = useQuiz();
  const { t } = useI18n();
  const navigate = useNavigate();

  const countFor = (id) => olympiadQuestions.filter((q) => q.category === id).length;
  const subjects = categories.filter((c) => countFor(c.id) > 0);

  /** Shu fandagi eng yaxshi olimpiada natijangiz (foizda) */
  const bestFor = (id) => {
    if (!account) return null;
    const mine = leaderboard.filter((r) => r.category === olympiadCategory(id) && playerKey(r) === account.username);
    return mine.length > 0 ? Math.max(...mine.map((r) => r.percent)) : null;
  };

  const handleStart = (id) => {
    if (startQuiz({ mode: OLYMPIAD, category: id })) navigate("/quiz");
  };

  const rules = [
    { icon: ListChecks, text: t("{n} ta savol", { n: OLYMPIAD_LENGTH }) },
    { icon: Timer, text: t("Har biriga {n} soniya", { n: OLYMPIAD_TIME }) },
    { icon: Trophy, text: t("Natija reytingda alohida") },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1e1a3c] text-secondary">
            <Medal className="h-7 w-7" strokeWidth={2.2} />
          </span>
          <h1 className="mt-5 max-w-xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">{t("Olimpiadaga tayyorgarlik")}</h1>
          <p className="mt-3 max-w-xl font-semibold text-base-content/60">
            {t("Fan olimpiadalari uslubidagi qiyin savollar: tez emas, o'ylab javob berish kerak. Fanni tanlang va boshlang.")}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label={t("Olimpiada qoidalari")}>
          {rules.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 rounded-full bg-base-100 px-4 py-2.5 text-sm font-extrabold ring-1 ring-base-300">
              <Icon className="h-4 w-4 text-primary" strokeWidth={2.4} />
              {text}
            </li>
          ))}
        </ul>
      </header>

      {subjects.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((category) => {
            const best = bestFor(category.id);
            return (
              <CategoryCard
                key={category.id}
                category={category}
                count={countFor(category.id)}
                note={best != null ? t("Rekordingiz: {n}%", { n: best }) : t("Olimpiada")}
                onStart={() => handleStart(category.id)}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-[2rem] bg-base-100 px-6 py-12 text-center ring-1 ring-base-300">
          <p className="font-extrabold">{t("Olimpiada savollari hali qo'shilmagan")}</p>
          <p className="mt-1 text-sm font-semibold text-base-content/60">
            {t("Admin olimpiada savollarini qo'shgach, ular shu yerda chiqadi. Hozircha oddiy testlarni yeching.")}
          </p>
          <Link to="/categories" className="btn btn-primary mt-5 rounded-full px-6">
            {t("Fanlarga o'tish")}
          </Link>
        </div>
      )}
    </div>
  );
}
