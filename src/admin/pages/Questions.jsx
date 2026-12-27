/**
 * Savollar — admin panelida savollarni boshqarish.
 * Yangi savol qo'shish, mavjudlarini tahrirlash va o'chirish, izoh yozish,
 * ruscha va inglizcha tarjima (savol, variantlar, izoh), CSV/JSON fayldan ko'p savolni birdaniga
 * qo'shish va yuklab olish. Barcha o'zgarishlar Supabase'dagi "questions" jadvaliga yoziladi.
 * /admin/questions?edit=<id> — savol darhol tahrirlash uchun ochiladi (shikoyatlar sahifasidan).
 */
import { Check, CircleCheck, Languages, Lightbulb, Pencil, Plus, Search, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CategoryIcon from "../../components/CategoryIcon";
import ConfirmModal from "../../components/ConfirmModal";
import { difficulties, getDifficulty } from "../../data/questions";
import { langSuffix, localized, t, tk, useI18n } from "../../i18n";
import { GRADES, gradeLabel, localizeQuestion } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";
import QuestionImport from "../components/QuestionImport";
import { LETTERS, MAX_EXPLANATION, TRANSLATIONS, hasTranslationInput, isTranslated, validateQuestion } from "../questionRules";

/** Ro'yxatda bir martada ko'rsatiladigan savollar soni */
const PAGE = 40;

/** Formadagi tarjima bloklari: sarlavha, maydon nomlari va namuna matn */
const TRANSLATION_FORMS = [
  {
    lang: "ru",
    suffix: "Ru",
    title: tk("Ruscha tarjima"),
    question: tk("Savol matni (ruscha)"),
    options: tk("Variantlar (ruscha)"),
    option: tk("{letter} variant (ruscha)"),
    explanation: tk("Izoh (ruscha, ixtiyoriy)"),
    example: "Например: Сколько будет 9 × 6?",
  },
  {
    lang: "en",
    suffix: "En",
    title: tk("Inglizcha tarjima"),
    question: tk("Savol matni (inglizcha)"),
    options: tk("Variantlar (inglizcha)"),
    option: tk("{letter} variant (inglizcha)"),
    explanation: tk("Izoh (inglizcha, ixtiyoriy)"),
    example: "For example: What is 9 × 6?",
  },
];

/** "Ruscha tarjimasi bor" / "Inglizcha tarjimasi bor" */
const TRANSLATED_LABEL = { Ru: tk("Ruscha tarjimasi bor"), En: tk("Inglizcha tarjimasi bor") };

/** Bo'sh forma holati (fan, sinf va olimpiada belgisi — oldingi savoldagidek qoladi) */
const emptyForm = (category = "", grade = null, olympiad = false) => ({
  category,
  grade,
  olympiad,
  difficulty: "easy",
  question: "",
  options: ["", "", "", ""],
  answer: 0,
  explanation: "",
  questionRu: "",
  optionsRu: ["", "", "", ""],
  explanationRu: "",
  questionEn: "",
  optionsEn: ["", "", "", ""],
  explanationEn: "",
});

/** Mavjud savol → forma */
const formFromQuestion = (q) => ({
  category: q.category,
  grade: q.grade ?? null,
  olympiad: Boolean(q.olympiad),
  difficulty: q.difficulty,
  question: q.question,
  options: [...q.options],
  answer: q.answer,
  explanation: q.explanation ?? "",
  questionRu: q.questionRu ?? "",
  optionsRu: q.optionsRu ? [...q.optionsRu] : ["", "", "", ""],
  explanationRu: q.explanationRu ?? "",
  questionEn: q.questionEn ?? "",
  optionsEn: q.optionsEn ? [...q.optionsEn] : ["", "", "", ""],
  explanationEn: q.explanationEn ?? "",
});

/** Sinf filtri: "all" — hammasi, "none" — sinfsiz (umumiy), "olympiad" — olimpiada savollari, "8" — 8-sinf */
const matchesGrade = (q, filter) =>
  filter === "all" ||
  (filter === "olympiad" ? q.olympiad : filter === "none" ? q.grade == null && !q.olympiad : q.grade === Number(filter));

/** Tarjima filtri: "all" | "ru" / "en" (shu tilga tarjima qilingan) | "no-ru" / "no-en" (shu tildagisi yo'q) */
const matchesTranslation = (q, filter) => {
  if (filter === "all") return true;
  const missing = filter.startsWith("no-");
  return isTranslated(q, langSuffix(missing ? filter.slice(3) : filter)) !== missing;
};

export default function Questions() {
  const { categories, questions, addQuestion, updateQuestion, deleteQuestion } = useAdmin();
  const { lang } = useI18n();
  const firstCategory = categories[0]?.id ?? "";
  const [searchParams, setSearchParams] = useSearchParams();

  // ?edit=<id> bilan ochilsa — o'sha savol formaga yuklanadi
  const [editingId, setEditingId] = useState(() => {
    const id = searchParams.get("edit");
    return questions.some((q) => q.id === id) ? id : null;
  });
  const [form, setForm] = useState(() => {
    const target = questions.find((q) => q.id === editingId);
    return target ? formFromQuestion(target) : emptyForm(firstCategory);
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ text: "", ok: true });

  // Ro'yxat filtrlari
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterDifficulty, setFilterDifficulty] = useState("all");
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterTranslation, setFilterTranslation] = useState("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);

  /** Filtr o'zgarsa — ro'yxat yana boshidan (birinchi sahifa) ko'rsatiladi */
  const changeFilter = (setter) => (value) => {
    setter(value);
    setLimit(PAGE);
  };

  // O'chirishni tasdiqlash
  const [deleteId, setDeleteId] = useState(null);

  /** Qisqa bildirishnoma (2.5 soniya) */
  const showToast = (text, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast({ text: "", ok: true }), 2500);
  };

  const updateField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setError("");
  };

  /** Variantni o'zgartirish: field — "options" (o'zbekcha), "optionsRu" (ruscha) yoki "optionsEn" (inglizcha) */
  const updateOption = (field, index, value) => {
    setForm((f) => ({ ...f, [field]: f[field].map((o, i) => (i === index ? value : o)) }));
    setError("");
  };

  const resetForm = () => {
    setForm(emptyForm(form.category || firstCategory, form.grade ?? null, form.olympiad));
    setEditingId(null);
    setError("");
    if (searchParams.has("edit")) setSearchParams({}, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validateQuestion(form);
    if (problem) return setError(problem);

    const data = {
      ...form,
      question: form.question.trim(),
      options: form.options.map((o) => o.trim()),
      explanation: form.explanation.trim(),
    };
    // Boshlanmagan tarjima bo'sh yuboriladi (bazada bo'lsa — tozalanadi)
    for (const { suffix } of TRANSLATIONS) {
      const has = hasTranslationInput(form, suffix);
      data[`question${suffix}`] = has ? form[`question${suffix}`].trim() : "";
      data[`options${suffix}`] = has ? form[`options${suffix}`].map((o) => o.trim()) : null;
      data[`explanation${suffix}`] = has ? form[`explanation${suffix}`].trim() : "";
    }
    setSaving(true);
    const result = editingId ? await updateQuestion(editingId, data) : await addQuestion(data);
    setSaving(false);
    if (!result.ok) return setError(result.error);

    showToast(editingId ? t("Savol saqlandi") : t("Savol qo'shildi"));
    resetForm();
  };

  /** Savolni tahrirlash uchun formaga yuklash */
  const handleEdit = (q) => {
    setForm(formFromQuestion(q));
    setEditingId(q.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = async () => {
    const id = deleteId;
    setDeleteId(null);
    const result = await deleteQuestion(id);
    if (!result.ok) return showToast(result.error, false);
    if (editingId === id) resetForm();
    showToast(t("Savol o'chirildi"));
  };

  const getCategory = (id) => categories.find((c) => c.id === id);
  const categoryName = (c) => localized(c, "name", lang);

  // Filtrlangan ro'yxat (yangi qo'shilganlar yuqorida). Qidiruv uchala tildagi matn bo'yicha.
  const needle = search.trim().toLowerCase();
  const filtered = [...questions]
    .reverse()
    .filter((q) => filterCategory === "all" || q.category === filterCategory)
    .filter((q) => filterDifficulty === "all" || q.difficulty === filterDifficulty)
    .filter((q) => matchesGrade(q, filterGrade))
    .filter((q) => matchesTranslation(q, filterTranslation))
    .filter((q) => !needle || [q.question, q.questionRu, q.questionEn].some((text) => (text ?? "").toLowerCase().includes(needle)));
  const visible = filtered.slice(0, limit);
  const translatedCount = (suffix) => questions.filter((q) => isTranslated(q, suffix)).length;

  if (categories.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-black">{t("Avval fan qo'shing")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">{t("Savollar fanlarga bog'lanadi. Hozircha birorta ham fan yo'q.")}</p>
        <Link to="/admin/categories" className="btn btn-primary mt-6 rounded-full px-6">
          {t("Fanlar bo'limiga o'tish")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{t("Savollar")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {t("Bazada {n} ta savol bor, tarjimasi bor: ruscha {ru} ta, inglizcha {en} ta", {
            n: questions.length,
            ru: translatedCount("Ru"),
            en: translatedCount("En"),
          })}
        </p>
      </header>

      <QuestionImport onDone={(text) => showToast(text)} />

      <div className="grid gap-8 lg:grid-cols-5">
        {/* ───────── Forma ───────── */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 lg:sticky lg:top-6 lg:col-span-2"
          noValidate
        >
          <h2 className="flex items-center gap-2 text-xl font-black">
            {editingId ? <Pencil className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5 text-primary" strokeWidth={3} />}
            {editingId ? t("Savolni tahrirlash") : t("Yangi savol")}
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <fieldset className="fieldset col-span-2">
              <legend className="fieldset-legend">{t("Fan")}</legend>
              <select className="select w-full rounded-full" value={form.category} onChange={(e) => updateField("category", e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {categoryName(c)}
                  </option>
                ))}
              </select>
            </fieldset>
            <fieldset className="fieldset">
              <legend className="fieldset-legend">{t("Qiyinlik")}</legend>
              <select className="select w-full rounded-full" value={form.difficulty} onChange={(e) => updateField("difficulty", e.target.value)}>
                {difficulties.map((d) => (
                  <option key={d.id} value={d.id}>
                    {t(d.label)}
                  </option>
                ))}
              </select>
            </fieldset>
            <fieldset className="fieldset">
              <legend className="fieldset-legend">{t("Sinf")}</legend>
              <select
                className="select w-full rounded-full"
                value={form.grade ?? ""}
                onChange={(e) => updateField("grade", e.target.value === "" ? null : Number(e.target.value))}
              >
                <option value="">{t("Umumiy (sinfsiz)")}</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {gradeLabel(g)}
                  </option>
                ))}
              </select>
            </fieldset>
            <label className="col-span-2 flex cursor-pointer items-start gap-3 rounded-2xl bg-base-200 px-4 py-3">
              <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm mt-0.5"
                checked={form.olympiad}
                onChange={(e) => updateField("olympiad", e.target.checked)}
              />
              <span>
                <span className="block text-sm font-extrabold">{t("Olimpiada savoli")}</span>
                <span className="block text-xs font-semibold text-base-content/60">
                  {t("Faqat Olimpiada bo'limida chiqadi, oddiy testlarga qo'shilmaydi")}
                </span>
              </span>
            </label>
          </div>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Savol matni (o'zbekcha)")}</legend>
            <textarea
              className="textarea h-24 w-full rounded-3xl"
              placeholder={t("Masalan: 9 × 6 nechaga teng?")}
              value={form.question}
              onChange={(e) => updateField("question", e.target.value)}
            />
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Variantlar — to'g'risini doiracha bilan belgilang")}</legend>
            <div className="space-y-2">
              {form.options.map((opt, i) => (
                <label key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct"
                    className="radio radio-success"
                    checked={form.answer === i}
                    onChange={() => updateField("answer", i)}
                    aria-label={t("{letter} variant to'g'ri javob", { letter: LETTERS[i] })}
                  />
                  <input
                    type="text"
                    className={`input w-full rounded-full ${form.answer === i ? "input-success" : ""}`}
                    placeholder={t("{letter} variant", { letter: LETTERS[i] })}
                    value={opt}
                    onChange={(e) => updateOption("options", i, e.target.value)}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Izoh (ixtiyoriy) — natija sahifasida ko'rinadi")}</legend>
            <textarea
              className="textarea h-20 w-full rounded-3xl"
              placeholder={t("Nega aynan shu javob to'g'ri? Qisqa tushuntirish")}
              maxLength={MAX_EXPLANATION}
              value={form.explanation}
              onChange={(e) => updateField("explanation", e.target.value)}
            />
          </fieldset>

          {/* ───────── Tarjimalar (ruscha, inglizcha) ───────── */}
          {TRANSLATION_FORMS.map((tr) => (
            <div key={tr.suffix} className="mt-4 rounded-[1.5rem] bg-base-200 p-4">
              <h3 className="flex items-center gap-2 font-black">
                <Languages className="h-4 w-4 text-primary" /> {t(tr.title)}
              </h3>
              <p className="mt-1 text-xs font-semibold text-base-content/60">
                {t("Ixtiyoriy. Variantlar o'zbekchasi bilan bir xil tartibda: to'g'ri javob harfi hamma tillarda bir xil.")}
              </p>

              <fieldset className="fieldset">
                <legend className="fieldset-legend">{t(tr.question)}</legend>
                <textarea
                  lang={tr.lang}
                  className="textarea h-20 w-full rounded-3xl"
                  placeholder={tr.example}
                  value={form[`question${tr.suffix}`]}
                  onChange={(e) => updateField(`question${tr.suffix}`, e.target.value)}
                />
              </fieldset>

              <fieldset className="fieldset">
                <legend className="fieldset-legend">{t(tr.options)}</legend>
                <div className="space-y-2">
                  {form[`options${tr.suffix}`].map((opt, i) => (
                    <label key={i} className="flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                          form.answer === i ? "bg-success text-success-content" : "bg-base-100"
                        }`}
                        aria-hidden="true"
                      >
                        {LETTERS[i]}
                      </span>
                      <input
                        type="text"
                        lang={tr.lang}
                        className={`input w-full rounded-full ${form.answer === i ? "input-success" : ""}`}
                        placeholder={form.options[i] || t("{letter} variant", { letter: LETTERS[i] })}
                        aria-label={t(tr.option, { letter: LETTERS[i] })}
                        value={opt}
                        onChange={(e) => updateOption(`options${tr.suffix}`, i, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="fieldset">
                <legend className="fieldset-legend">{t(tr.explanation)}</legend>
                <textarea
                  lang={tr.lang}
                  className="textarea h-20 w-full rounded-3xl"
                  maxLength={MAX_EXPLANATION}
                  value={form[`explanation${tr.suffix}`]}
                  onChange={(e) => updateField(`explanation${tr.suffix}`, e.target.value)}
                />
              </fieldset>
            </div>
          ))}

          {error && (
            <p role="alert" className="mt-3 rounded-2xl bg-error/15 px-4 py-2 text-sm font-bold text-error">
              {error}
            </p>
          )}

          <div className="mt-5 flex gap-2">
            <button type="submit" className="btn btn-primary flex-1 rounded-full" disabled={saving}>
              {saving && <span className="loading loading-spinner loading-sm" />}
              {editingId ? t("Saqlash") : t("Qo'shish")}
            </button>
            {editingId && (
              <button type="button" className="btn btn-ghost rounded-full" onClick={resetForm}>
                {t("Bekor qilish")}
              </button>
            )}
          </div>
        </form>

        {/* ───────── Savollar ro'yxati ───────── */}
        <section className="lg:col-span-3" aria-label={t("Savollar ro'yxati")}>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="input w-full rounded-full sm:col-span-2">
              <Search className="h-4 w-4 opacity-50" />
              <input
                type="search"
                placeholder={t("Qidirish")}
                aria-label={t("Savol matni bo'yicha qidirish")}
                value={search}
                onChange={(e) => changeFilter(setSearch)(e.target.value)}
              />
            </label>
            <select
              className="select w-full rounded-full"
              value={filterCategory}
              onChange={(e) => changeFilter(setFilterCategory)(e.target.value)}
              aria-label={t("Fan")}
            >
              <option value="all">{t("Barcha fanlar")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {categoryName(c)}
                </option>
              ))}
            </select>
            <select
              className="select w-full rounded-full"
              value={filterTranslation}
              onChange={(e) => changeFilter(setFilterTranslation)(e.target.value)}
              aria-label={t("Tarjima")}
            >
              <option value="all">{t("Tarjima: hammasi")}</option>
              <option value="ru">{t("Ruscha tarjimasi bor")}</option>
              <option value="no-ru">{t("Ruschasi yo'q")}</option>
              <option value="en">{t("Inglizcha tarjimasi bor")}</option>
              <option value="no-en">{t("Inglizchasi yo'q")}</option>
            </select>
            <select
              className="select w-full rounded-full"
              value={filterGrade}
              onChange={(e) => changeFilter(setFilterGrade)(e.target.value)}
              aria-label={t("Sinf")}
            >
              <option value="all">{t("Barcha sinflar")}</option>
              <option value="none">{t("Sinfsiz")}</option>
              {GRADES.map((g) => (
                <option key={g} value={String(g)}>
                  {gradeLabel(g)}
                </option>
              ))}
              <option value="olympiad">{t("Olimpiada savollari")}</option>
            </select>
            <select
              className="select w-full rounded-full"
              value={filterDifficulty}
              onChange={(e) => changeFilter(setFilterDifficulty)(e.target.value)}
              aria-label={t("Qiyinlik")}
            >
              <option value="all">{t("Barcha darajalar")}</option>
              {difficulties.map((d) => (
                <option key={d.id} value={d.id}>
                  {t(d.label)}
                </option>
              ))}
            </select>
          </div>

          <p className="mb-3 mt-4 text-sm font-semibold text-base-content/60">
            {filtered.length > visible.length
              ? t("Topildi: {n} ta, ko'rsatilmoqda: {shown} ta", { n: filtered.length, shown: visible.length })
              : t("Topildi: {n} ta", { n: filtered.length })}
          </p>

          <ul className="space-y-3">
            {visible.map((raw) => {
              // Savol joriy tilda (tarjimasi bo'lmasa — o'zbekchasi)
              const q = localizeQuestion(raw, lang);
              const category = getCategory(q.category);
              const difficulty = getDifficulty(q.difficulty);
              const translated = TRANSLATIONS.filter(({ suffix }) => isTranslated(raw, suffix));
              return (
                <li
                  key={q.id}
                  className={`rounded-[1.75rem] bg-base-100 p-4 ring-1 sm:p-5 ${editingId === q.id ? "ring-2 ring-primary" : "ring-base-300"}`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#1e1a3c] ${category?.color ?? "bg-base-200"}`}>
                      <CategoryIcon name={category?.icon} className="h-4 w-4" />
                      {category ? categoryName(category) : q.category}
                    </span>
                    <span className={`badge ${difficulty?.badge ?? ""}`}>{difficulty ? t(difficulty.label) : ""}</span>
                    {q.grade != null && <span className="badge badge-outline">{gradeLabel(q.grade)}</span>}
                    {raw.olympiad && <span className="badge badge-warning">{t("Olimpiada")}</span>}
                    {translated.length === 0 ? (
                      <span className="badge badge-ghost">{t("Tarjimasiz")}</span>
                    ) : (
                      translated.map(({ suffix, label }) => (
                        <span key={suffix} className="badge badge-success badge-soft" title={t(TRANSLATED_LABEL[suffix])}>
                          {label}
                        </span>
                      ))
                    )}
                  </div>
                  <p className="mt-3 font-extrabold">{q.question}</p>
                  <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                    {q.options.map((o, i) => (
                      <li key={i} className={`flex items-center gap-1.5 ${i === q.answer ? "font-bold text-success" : "text-base-content/70"}`}>
                        {LETTERS[i]}) {o}
                        {i === q.answer && <Check className="h-4 w-4" strokeWidth={3} aria-label={t("to'g'ri javob")} />}
                      </li>
                    ))}
                  </ul>
                  {q.explanation && (
                    <p className="mt-2 flex gap-1.5 text-sm text-base-content/70">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-label={t("Savol izohi")} />
                      {q.explanation}
                    </p>
                  )}
                  <div className="mt-3 flex justify-end gap-1">
                    <button type="button" className="btn btn-ghost btn-sm rounded-full" onClick={() => handleEdit(raw)}>
                      <Pencil className="h-4 w-4" /> {t("Tahrirlash")}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm rounded-full text-error" onClick={() => setDeleteId(q.id)}>
                      <Trash2 className="h-4 w-4" /> {t("O'chirish")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          {filtered.length > visible.length && (
            <button type="button" className="btn btn-outline mt-4 w-full rounded-full" onClick={() => setLimit((n) => n + PAGE)}>
              {t("Yana {n} ta ko'rsatish", { n: Math.min(PAGE, filtered.length - visible.length) })}
            </button>
          )}
          {filtered.length === 0 && (
            <p className="py-10 text-center font-semibold text-base-content/60">
              {t("Bu filtr bo'yicha savol topilmadi. Filtrni o'zgartiring yoki yangi savol qo'shing.")}
            </p>
          )}
        </section>
      </div>

      {/* Bildirishnoma */}
      {toast.text && (
        <div className="toast toast-end z-50">
          <div
            className={`animate-rise flex items-center gap-2 rounded-full px-5 py-3 font-extrabold shadow-lg ${
              toast.ok ? "bg-success text-success-content" : "bg-error text-error-content"
            }`}
          >
            {toast.ok ? <CircleCheck className="h-5 w-5" /> : <TriangleAlert className="h-5 w-5" />}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteId !== null}
        title={t("Savolni o'chirasizmi?")}
        message={t("Bu savol bazadan butunlay o'chiriladi.")}
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
