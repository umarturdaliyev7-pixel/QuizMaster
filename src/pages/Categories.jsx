/**
 * Categories — fanlar sahifasi (6-rasm uslubi).
 * Sinf, qiyinlik darajasi va savollar sonini tanlab, istalgan fandan yoki
 * barcha fanlardan aralash testni boshlash mumkin.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CategoryCard from "../components/CategoryCard";
import { GradePickerTiles } from "../components/GradeTiles";
import { useQuiz } from "../context/QuizContext";
import { difficulties } from "../data/questions";
import { useI18n } from "../i18n";
import { GRADES, MIXED, QUIZ_LENGTHS, questionPool } from "../utils/quizUtils";

/** Pill ko'rinishidagi tanlov guruhi (radio). label'lar allaqachon joriy tilda */
function PillGroup({ label, name, options, value, onChange }) {
  const labelId = `${name}-label`;
  return (
    <div>
      <p id={labelId} className="mb-1.5 px-3 text-xs font-extrabold text-base-content/60">
        {label}
      </p>
      <div className="flex rounded-full bg-base-100 p-1 ring-1 ring-base-300" role="radiogroup" aria-labelledby={labelId}>
        {options.map((o) => (
          <label
            key={o.id}
            className={`min-w-11 cursor-pointer rounded-full px-4 py-2.5 text-center text-sm font-extrabold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-secondary sm:px-5 ${
              value === o.id ? "bg-primary text-primary-content" : "text-base-content/60 hover:text-base-content"
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Categories() {
  const { categories, questions, startQuiz, quizLength, setQuizLength, grade: storedGrade, setGrade } = useQuiz();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("easy");

  const current = difficulties.find((d) => d.id === difficulty);

  // Qaysi sinflar uchun savol bor (003_sinflar_va_oyinlar.sql ishga tushirilmagan bo'lsa — hech biri)
  const grades = GRADES.filter((g) => questions.some((q) => q.grade === g));
  // Saqlangan sinfning savollari o'chirilgan bo'lsa — barcha savollar
  const grade = grades.includes(storedGrade) ? storedGrade : null;

  /** Fan bo'yicha savollar soni (jami va tanlangan darajada) — tanlangan sinf hisobga olinadi */
  const stats = (id) => {
    const list = questionPool(questions, id, grade);
    return { total: list.length, level: list.filter((q) => q.difficulty === difficulty).length };
  };

  const handleStart = (id) => {
    if (startQuiz({ mode: id === MIXED ? "mixed" : "category", category: id, difficulty, count: quizLength, grade })) {
      navigate("/quiz");
    }
  };

  const mixedCard = {
    id: MIXED,
    name: t("Aralash test"),
    description: grade ? t("{grade}-sinfning barcha fanlaridan", { grade }) : t("Barcha fanlardan tasodifiy savollar"),
    icon: "sparkles",
    color: "bg-secondary",
  };
  // Sinf tanlanganda — faqat shu sinf savollari bor fanlar
  const subjects = grade ? categories.filter((c) => stats(c.id).total > 0) : categories;
  const cards = subjects.length > 0 ? [...subjects, mixedCard] : [];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="max-w-md text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            {t("Qaysi fandan boshlaymiz?")}
          </h1>
          <p className="mt-3 font-semibold text-base-content/60">
            {grades.length > 0
              ? t("Sinf, daraja va savollar sonini tanlang, keyin fan kartochkasini bosing.")
              : t("Daraja va savollar sonini tanlang, keyin fan kartochkasini bosing.")}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <PillGroup
            label={t("Qiyinlik darajasi")}
            name="difficulty"
            options={difficulties.map((d) => ({ id: d.id, label: t(d.label) }))}
            value={difficulty}
            onChange={setDifficulty}
          />
          <PillGroup
            label={t("Savollar soni")}
            name="length"
            options={QUIZ_LENGTHS.map((n) => ({ id: n, label: String(n) }))}
            value={quizLength}
            onChange={setQuizLength}
          />
        </div>
      </header>

      {grades.length > 0 && (
        <div className="mt-8">
          <GradePickerTiles grades={grades} value={grade} onChange={setGrade} />
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((category) => {
          const { total, level } = stats(category.id);
          return (
            <CategoryCard
              key={category.id}
              category={category}
              count={total}
              note={t("{level}: {n} ta", { level: t(current.label), n: level })}
              onStart={() => handleStart(category.id)}
            />
          );
        })}
      </div>

      {categories.length === 0 && (
        <p className="rounded-[2rem] bg-base-100 py-12 text-center font-semibold text-base-content/60 ring-1 ring-base-300">
          {t("Hozircha fanlar qo'shilmagan. Admin panelda fan va savollar qo'shilgach, shu yerda ko'rinadi.")}
        </p>
      )}

      <p className="mt-6 text-sm font-semibold text-base-content/50">
        {grade && `${t("Test faqat {grade}-sinf savollaridan tuziladi.", { grade })} `}
        {t(
          "Tanlangan darajada savol yetmasa, test boshqa darajadagi savollar bilan to'ldiriladi. Fanda savollar {n} tadan kam bo'lsa, test borlari bilan tuziladi.",
          { n: quizLength },
        )}
      </p>
    </div>
  );
}
