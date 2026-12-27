/**
 * Dashboard — admin panelining umumiy ko'rinishi:
 * asosiy raqamlar, fanlar bo'yicha holat va oxirgi natijalar.
 */
import { FileQuestion, Flag, Languages, ListOrdered, Percent, TriangleAlert, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import CategoryIcon from "../../components/CategoryIcon";
import { t, useI18n } from "../../i18n";
import { formatDate, todayKey } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";
import { categoryTitle, resultLabel } from "../labels";
import { isTranslated } from "../questionRules";

/** Raqamli plitka */
function StatTile({ icon: Icon, label, value, note, color }) {
  return (
    <div className={`rounded-[1.75rem] p-5 text-[#1e1a3c] ${color}`}>
      <Icon className="h-6 w-6" strokeWidth={2.5} />
      <p className="mt-4 text-4xl font-black tabular-nums">{value}</p>
      <p className="font-extrabold">{label}</p>
      {note && <p className="mt-1 text-sm font-semibold opacity-70">{note}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { categories, questions, users, results, reports } = useAdmin();
  const { lang } = useI18n();
  const openReports = reports.list.filter((r) => r.status === "open").length;

  const today = todayKey();
  const playedToday = results.filter((r) => r.day === today).length;
  const avgPercent = results.length ? Math.round(results.reduce((sum, r) => sum + r.percent, 0) / results.length) : 0;
  const newUsers = users.filter((u) => u.createdAt && todayKey(new Date(u.createdAt)) === today).length;

  // Fanlar bo'yicha: savollar soni va o'ynalgan testlar
  const perCategory = categories.map((c) => ({
    ...c,
    questions: questions.filter((q) => q.category === c.id).length,
    plays: results.filter((r) => r.category === c.id).length,
  }));
  const maxPlays = Math.max(1, ...perCategory.map((c) => c.plays));

  const recent = [...results].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  // 003 ishga tushirilmagan bo'lsa, bazada birorta ham sinf savoli bo'lmaydi
  const needsGrades = reports.status !== "missing" && !questions.some((q) => q.grade != null);
  // Ruscha tarjima: 004_rus_tili.sql ishga tushirilmagan bo'lsa, birorta ham tarjima bo'lmaydi
  const translated = questions.filter((q) => isTranslated(q, "Ru")).length;
  const needsRussian = questions.length > 0 && translated === 0 && !categories.some((c) => c.nameRu);
  // Inglizcha tarjima: 006_ingliz_tili.sql ishga tushirilmagan bo'lsa, birorta ham tarjima bo'lmaydi
  const translatedEn = questions.filter((q) => isTranslated(q, "En")).length;
  const needsEnglish = questions.length > 0 && translatedEn === 0 && !categories.some((c) => c.nameEn);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-black tracking-tight">{t("Umumiy ko'rinish")}</h1>
      <p className="mt-2 font-semibold text-base-content/60">{t("QuizMaster'dagi asosiy ko'rsatkichlar")}</p>

      {reports.status === "missing" && (
        <div role="note" className="mt-6 flex items-start gap-3 rounded-[1.75rem] bg-warning/20 p-5">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">
            {t("Yangi imkoniyatlar (savol izohlari, shikoyatlar, jonli reyting) uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.", {
              file: "supabase/002_features.sql",
            })}
          </p>
        </div>
      )}
      {needsGrades && (
        <div role="note" className="mt-6 flex items-start gap-3 rounded-[1.75rem] bg-warning/20 p-5">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">
            {t("5–11-sinf testlari (664 ta savol, 10 ta yangi fan) va o'yinlar reytingi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.", {
              file: "supabase/003_sinflar_va_oyinlar.sql",
            })}
          </p>
        </div>
      )}
      {needsRussian && (
        <div role="note" className="mt-6 flex items-start gap-3 rounded-[1.75rem] bg-warning/20 p-5">
          <Languages className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">
            {t("Savollar va fanlarning ruscha tarjimasi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.", {
              file: "supabase/004_rus_tili.sql",
            })}
          </p>
        </div>
      )}
      {needsEnglish && (
        <div role="note" className="mt-6 flex items-start gap-3 rounded-[1.75rem] bg-warning/20 p-5">
          <Languages className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-semibold">
            {t("Savollar va fanlarning inglizcha tarjimasi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.", {
              file: "supabase/006_ingliz_tili.sql",
            })}
          </p>
        </div>
      )}
      {openReports > 0 && (
        <Link to="/admin/reports" className="mt-6 flex items-center gap-3 rounded-[1.75rem] bg-peach p-5 font-extrabold text-[#1e1a3c]">
          <Flag className="h-5 w-5" /> {t("{n} ta ochiq shikoyat bor — ko'rib chiqing", { n: openReports })}
        </Link>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={FileQuestion}
          label={t("Savol")}
          value={questions.length}
          note={t("{n} ta fanda, ruschasi: {ru}, inglizchasi: {en}", { n: categories.length, ru: translated, en: translatedEn })}
          color="bg-lilac"
        />
        <StatTile
          icon={Users}
          label={t("Foydalanuvchi")}
          value={users.length}
          note={newUsers ? t("Bugun +{n}", { n: newUsers }) : t("Bugun yangi yo'q")}
          color="bg-sky"
        />
        <StatTile icon={ListOrdered} label={t("Test topshirildi")} value={results.length} note={t("Bugun: {n}", { n: playedToday })} color="bg-sun" />
        <StatTile icon={Percent} label={t("O'rtacha natija")} value={`${avgPercent}%`} note={t("Barcha testlar bo'yicha")} color="bg-mint" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <section className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 lg:col-span-3">
          <h2 className="text-xl font-black">{t("Fanlar")}</h2>
          <ul className="mt-5 space-y-4">
            {perCategory.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#1e1a3c] ${c.color}`}>
                  <CategoryIcon name={c.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate font-extrabold">{categoryTitle(c, lang)}</p>
                    <p className="shrink-0 text-sm font-semibold text-base-content/60">
                      {t("{q} savol, {n} test", { q: c.questions, n: c.plays })}
                    </p>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-base-200">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${(c.plays / maxPlays) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">{t("Oxirgi natijalar")}</h2>
            <Link to="/admin/results" className="link link-primary text-sm font-bold">
              {t("Barchasi")}
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center font-semibold text-base-content/60">{t("Hali hech kim test topshirmagan.")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <Avatar name={r.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold">{r.name}</p>
                    <p className="truncate text-xs font-semibold text-base-content/50">
                      {resultLabel(r, categories, lang)}, {formatDate(r.date)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-base-200 px-3 py-1 text-sm font-black tabular-nums">{r.score}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
