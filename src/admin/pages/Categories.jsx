/**
 * Categories — admin panelida fanlarni boshqarish (Supabase "categories" jadvali).
 * Fan qo'shish, nomi/tavsifi (o'zbekcha, ruscha va inglizcha)/ikonkasi/rangini o'zgartirish va o'chirish.
 */
import { CircleCheck, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import CategoryIcon from "../../components/CategoryIcon";
import ConfirmModal from "../../components/ConfirmModal";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "../../data/questions";
import { LANGS, langSuffix, localized, t, tk, useI18n } from "../../i18n";
import { useAdmin } from "../AdminContext";

/** Nom va tavsif uzunligi (004_rus_tili.sql va 006_ingliz_tili.sql dagi cheklovlar bilan bir xil) */
const MAX_NAME = 40;
const MAX_NAME_TR = 50;
const MAX_DESCRIPTION = 80;
const MAX_DESCRIPTION_TR = 100;

/** Tarjima maydonlari: nomlari, namuna matn va xato xabarlari */
const TRANSLATIONS = [
  {
    lang: "ru",
    suffix: "Ru",
    nameLabel: tk("Nomi (ruscha)"),
    descriptionLabel: tk("Tavsif (ruscha)"),
    nameExample: "Например: Биология",
    descriptionExample: "Например: Клетка, растения и животные",
    missing: tk("Ruscha nomi yo'q: {n} ta."),
    errors: {
      short: tk("Ruscha nom kamida 2 ta harfdan iborat bo'lsin"),
      long: tk("Ruscha nom {n} ta harfdan oshmasin"),
      noName: tk("Ruscha tavsif uchun ruscha nomni ham yozing"),
      description: tk("Ruscha tavsif {n} ta belgidan oshmasin"),
    },
  },
  {
    lang: "en",
    suffix: "En",
    nameLabel: tk("Nomi (inglizcha)"),
    descriptionLabel: tk("Tavsif (inglizcha)"),
    nameExample: "For example: Biology",
    descriptionExample: "For example: Cells, plants and animals",
    missing: tk("Inglizcha nomi yo'q: {n} ta."),
    errors: {
      short: tk("Inglizcha nom kamida 2 ta harfdan iborat bo'lsin"),
      long: tk("Inglizcha nom {n} ta harfdan oshmasin"),
      noName: tk("Inglizcha tavsif uchun inglizcha nomni ham yozing"),
      description: tk("Inglizcha tavsif {n} ta belgidan oshmasin"),
    },
  },
];

const emptyForm = {
  name: "",
  description: "",
  nameRu: "",
  descriptionRu: "",
  nameEn: "",
  descriptionEn: "",
  icon: CATEGORY_ICONS[0].id,
  color: CATEGORY_COLORS[0].id,
};

/** Fan nomidan identifikator yasash: "Ona tili" → "ona-tili" */
function makeId(name, taken) {
  const base =
    name
      .toLowerCase()
      .replace(/[ʻʼ'`‘’]/g, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || `fan-${Date.now().toString(36)}`;
  let id = base.length >= 2 ? base : `fan-${base}`;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

/** Forma tekshiruvi */
function validate(form) {
  const name = form.name.trim();
  if (name.length < 2) return t("Fan nomi kamida 2 ta harfdan iborat bo'lsin");
  if (name.length > MAX_NAME) return t("Fan nomi {n} ta harfdan oshmasin", { n: MAX_NAME });
  if (form.description.trim().length > MAX_DESCRIPTION) return t("Tavsif {n} ta belgidan oshmasin", { n: MAX_DESCRIPTION });
  for (const { suffix, errors } of TRANSLATIONS) {
    const trName = form[`name${suffix}`].trim();
    const trDescription = form[`description${suffix}`].trim();
    if (trName && trName.length < 2) return t(errors.short);
    if (trName.length > MAX_NAME_TR) return t(errors.long, { n: MAX_NAME_TR });
    if (!trName && trDescription) return t(errors.noName);
    if (trDescription.length > MAX_DESCRIPTION_TR) return t(errors.description, { n: MAX_DESCRIPTION_TR });
  }
  return null;
}

export default function Categories() {
  const { categories, questions, addCategory, updateCategory, deleteCategory } = useAdmin();
  const { lang } = useI18n();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState({ text: "", ok: true });

  const showToast = (text, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast({ text: "", ok: true }), 2500);
  };

  const update = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setError("");
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const countOf = (id) => questions.filter((q) => q.category === id).length;
  /** Fan nomi joriy tilda (tarjimasi bo'lmasa — o'zbekchasi) */
  const nameOf = (c) => localized(c, "name", lang);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) return setError(problem);

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      nameRu: form.nameRu.trim(),
      descriptionRu: form.descriptionRu.trim(),
      nameEn: form.nameEn.trim(),
      descriptionEn: form.descriptionEn.trim(),
      icon: form.icon,
      color: form.color,
    };
    setSaving(true);
    const result = editingId
      ? await updateCategory(editingId, data)
      : await addCategory({ ...data, id: makeId(data.name, new Set(categories.map((c) => c.id))) });
    setSaving(false);
    if (!result.ok) return setError(result.error);

    showToast(editingId ? t("Fan saqlandi") : t("Fan qo'shildi"));
    resetForm();
  };

  const handleEdit = (c) => {
    setForm({
      name: c.name,
      description: c.description ?? "",
      nameRu: c.nameRu ?? "",
      descriptionRu: c.descriptionRu ?? "",
      nameEn: c.nameEn ?? "",
      descriptionEn: c.descriptionEn ?? "",
      icon: c.icon,
      color: c.color,
    });
    setEditingId(c.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    const result = await deleteCategory(target.id);
    if (!result.ok) return showToast(result.error, false);
    if (editingId === target.id) resetForm();
    showToast(t("Fan o'chirildi"));
  };

  // Jonli ko'rinish joriy tilda (tarjimasi bo'lmasa — o'zbekchasi)
  const suffix = langSuffix(lang);
  const translatedName = lang === "uz" ? "" : form[`name${suffix}`].trim();
  const previewName = translatedName || form.name.trim();
  const previewDescription = (translatedName ? form[`description${suffix}`].trim() : form.description.trim()) || "";
  const untranslated = TRANSLATIONS.map((tr) => ({ ...tr, n: categories.filter((c) => !c[`name${tr.suffix}`]).length })).filter((tr) => tr.n > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{t("Fanlar")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {t("{n} ta fan. Foydalanuvchilar fanni \"Fanlar\" sahifasida tanlaydi.", { n: categories.length })}
          {untranslated.map((tr) => ` ${t(tr.missing, { n: tr.n })}`).join("")}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* ───────── Forma ───────── */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="h-fit rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 lg:sticky lg:top-6 lg:col-span-2"
        >
          <h2 className="flex items-center gap-2 text-xl font-black">
            {editingId ? <Pencil className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5 text-primary" strokeWidth={3} />}
            {editingId ? t("Fanni tahrirlash") : t("Yangi fan")}
          </h2>

          {/* Jonli ko'rinish */}
          <div className={`mt-4 flex items-center gap-3 rounded-3xl p-4 text-[#1e1a3c] ${form.color}`}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/60">
              <CategoryIcon name={form.icon} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-black">{previewName || t("Fan nomi")}</p>
              <p className="truncate text-sm font-semibold opacity-70">{previewDescription || t("Qisqa tavsif")}</p>
            </div>
          </div>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Nomi (o'zbekcha)")}</legend>
            <input
              type="text"
              className="input w-full rounded-full"
              placeholder={t("Masalan: Biologiya")}
              maxLength={MAX_NAME}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Tavsif (o'zbekcha)")}</legend>
            <input
              type="text"
              className="input w-full rounded-full"
              placeholder={t("Masalan: Hujayra, o'simliklar va hayvonlar")}
              maxLength={MAX_DESCRIPTION}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </fieldset>

          {TRANSLATIONS.map((tr) => (
            <div key={tr.suffix}>
              <fieldset className="fieldset">
                <legend className="fieldset-legend">{t(tr.nameLabel)}</legend>
                <input
                  type="text"
                  lang={tr.lang}
                  className="input w-full rounded-full"
                  placeholder={tr.nameExample}
                  maxLength={MAX_NAME_TR}
                  value={form[`name${tr.suffix}`]}
                  onChange={(e) => update(`name${tr.suffix}`, e.target.value)}
                />
              </fieldset>
              <fieldset className="fieldset">
                <legend className="fieldset-legend">{t(tr.descriptionLabel)}</legend>
                <input
                  type="text"
                  lang={tr.lang}
                  className="input w-full rounded-full"
                  placeholder={tr.descriptionExample}
                  maxLength={MAX_DESCRIPTION_TR}
                  value={form[`description${tr.suffix}`]}
                  onChange={(e) => update(`description${tr.suffix}`, e.target.value)}
                />
              </fieldset>
            </div>
          ))}
          <p className="label mt-1 whitespace-normal text-xs">{t("Tarjima bo'lmasa, o'sha tilda ham o'zbekcha nom ko'rinadi.")}</p>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Ikonka")}</legend>
            <div className="grid grid-cols-7 gap-1.5">
              {CATEGORY_ICONS.map((icon) => (
                <button
                  key={icon.id}
                  type="button"
                  title={t(icon.label)}
                  aria-label={t(icon.label)}
                  aria-pressed={form.icon === icon.id}
                  onClick={() => update("icon", icon.id)}
                  className={`btn btn-square btn-sm rounded-xl ${form.icon === icon.id ? "btn-primary" : "btn-ghost bg-base-200"}`}
                >
                  <CategoryIcon name={icon.id} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">{t("Rang")}</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  title={t(color.label)}
                  aria-label={t(color.label)}
                  aria-pressed={form.color === color.id}
                  onClick={() => update("color", color.id)}
                  className={`h-9 w-9 rounded-full ${color.id} ring-offset-2 ring-offset-base-100 ${
                    form.color === color.id ? "ring-2 ring-primary" : "ring-1 ring-base-300"
                  }`}
                />
              ))}
            </div>
          </fieldset>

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

        {/* ───────── Fanlar ro'yxati ───────── */}
        <section className="lg:col-span-3" aria-label={t("Fanlar ro'yxati")}>
          {categories.length === 0 ? (
            <p className="rounded-[2rem] bg-base-100 py-12 text-center font-semibold text-base-content/60 ring-1 ring-base-300">
              {t("Hali fan yo'q. Chapdagi forma orqali birinchi fanni qo'shing.")}
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {categories.map((c) => (
                <li
                  key={c.id}
                  className={`flex flex-col rounded-[1.75rem] p-5 text-[#1e1a3c] ${c.color} ${editingId === c.id ? "ring-4 ring-primary" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/60">
                      <CategoryIcon name={c.icon} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-lg font-black">{nameOf(c)}</p>
                      <p className="line-clamp-2 text-sm font-semibold opacity-70">
                        {(lang !== "uz" && c[`name${suffix}`] ? c[`description${suffix}`] : c.description) || t("Tavsif yo'q")}
                      </p>
                      {/* Boshqa tillardagi nomlar: tarjima borligini bir qarashda ko'rish uchun (yo'q bo'lsa — «—») */}
                      <p className="mt-1 truncate text-xs font-bold opacity-60">
                        {LANGS.filter((l) => l.id !== lang)
                          .map((l) => `${l.short}: ${c[`name${langSuffix(l.id)}`] || "—"}`)
                          .join("  ·  ")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/60 px-3 py-1 text-sm font-extrabold">{t("{n} ta savol", { n: countOf(c.id) })}</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="btn btn-circle btn-sm border-0 bg-white/60 text-[#1e1a3c] shadow-none hover:bg-white"
                        onClick={() => handleEdit(c)}
                        aria-label={t("{name} fanini tahrirlash", { name: nameOf(c) })}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-circle btn-sm border-0 bg-white/60 text-error shadow-none hover:bg-white"
                        onClick={() => setDeleting(c)}
                        aria-label={t("{name} fanini o'chirish", { name: nameOf(c) })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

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
        open={deleting !== null}
        title={t("Fanni o'chirasizmi?")}
        message={
          deleting
            ? t('"{name}" fani va undagi {n} ta savol butunlay o\'chiriladi. Natijalar reytingda qoladi.', {
                name: nameOf(deleting),
                n: countOf(deleting.id),
              })
            : ""
        }
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
