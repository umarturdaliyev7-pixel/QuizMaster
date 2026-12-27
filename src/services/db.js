/**
 * Supabase bilan ishlash: so'rovlar, ma'lumotlarni ilova ko'rinishiga o'tkazish va xato xabarlari.
 *
 * Har bir funksiya Supabase mijozini parametr sifatida oladi, shuning uchun
 * sayt ham (supabase), admin panel ham (getAdminClient()) shu funksiyalardan foydalanadi.
 * Ruxsatlarni server tekshiradi (supabase/setup.sql dagi RLS qoidalari).
 *
 * Uch til: fan va savollarning ruscha matni *_ru (004_rus_tili.sql), inglizchasi *_en (006_ingliz_tili.sql)
 * ustunlarida. Ustunlar hali bo'lmasa ham ilova ishlaydi — tarjima o'rniga o'zbekchasi ko'rinadi.
 */
import { t, tk } from "../i18n";
import { todayKey } from "../utils/quizUtils";

/** Bir so'rovda olinadigan maksimal qatorlar (Supabase standarti — 1000) */
const PAGE_SIZE = 1000;

const RESULT_COLUMNS =
  "id, user_id, category, category_name, difficulty, score, correct, total, percent, max_streak, avg_time, created_at, profile:profiles(name, username)";
/** "grade" ustuni 003_sinflar_va_oyinlar.sql bilan qo'shiladi */
const RESULT_COLUMNS_WITH_GRADE = `${RESULT_COLUMNS}, grade`;

/** Ustun yo'qligi xatosi (migratsiya hali ishga tushirilmagan) */
export const isMissingColumn = (error) => error?.code === "42703" || error?.code === "PGRST204";

/** Jadval yo'qligi xatosi */
export const isMissingTable = (error) => error?.code === "PGRST205" || error?.code === "42P01";

/**
 * Natijalar so'rovi: avval "grade" bilan, ustun hali yo'q bo'lsa — usiz.
 * Bir marta aniqlangach, keyingi so'rovlar to'g'ridan-to'g'ri mos variant bilan ketadi.
 */
let resultsHaveGrade = true;
async function selectResults(build) {
  if (resultsHaveGrade) {
    try {
      return await build(RESULT_COLUMNS_WITH_GRADE);
    } catch (error) {
      if (!isMissingColumn(error)) throw error;
      resultsHaveGrade = false;
    }
  }
  return build(RESULT_COLUMNS);
}

/* ───────── DB qatori → ilova ko'rinishi ───────── */

/** Tarjimalar: ilovadagi maydon qo'shimchasi (nameRu, questionEn) va bazadagi ustun qo'shimchasi (name_ru, question_en) */
const TRANSLATIONS = [
  { suffix: "Ru", column: "_ru" }, // 004_rus_tili.sql
  { suffix: "En", column: "_en" }, // 006_ingliz_tili.sql
];

export const mapProfile = (row) =>
  row && { id: row.id, username: row.username, name: row.name, role: row.role, createdAt: row.created_at };

/** name / description — o'zbekcha; nameRu / descriptionRu — ruscha, nameEn / descriptionEn — inglizcha (bo'lmasa bo'sh) */
export const mapCategory = (row) => {
  const category = { id: row.id, name: row.name, description: row.description, icon: row.icon, color: row.color, sortOrder: row.sort_order };
  for (const { suffix, column } of TRANSLATIONS) {
    category[`name${suffix}`] = row[`name${column}`] ?? "";
    category[`description${suffix}`] = row[`description${column}`] ?? "";
  }
  return category;
};

/** question / options / explanation — o'zbekcha; *Ru — ruscha, *En — inglizcha (bo'lmasa bo'sh) */
export const mapQuestion = (row) => {
  const question = {
    id: row.id,
    category: row.category_id,
    difficulty: row.difficulty,
    question: row.question,
    options: row.options,
    answer: row.answer,
    explanation: row.explanation ?? "", // izoh (002_features.sql dan keyin)
    grade: row.grade ?? null, // sinf, 5–11 (003_sinflar_va_oyinlar.sql dan keyin); null — umumiy savol
    olympiad: row.olympiad === true, // olimpiada savoli (005_olimpiada.sql dan keyin)
    createdAt: row.created_at,
  };
  for (const { suffix, column } of TRANSLATIONS) {
    const options = row[`options${column}`];
    question[`question${suffix}`] = row[`question${column}`] ?? "";
    question[`options${suffix}`] = Array.isArray(options) && options.length === 4 ? options : null;
    question[`explanation${suffix}`] = row[`explanation${column}`] ?? "";
  }
  return question;
};

export const mapResult = (row) => ({
  id: row.id,
  userId: row.user_id,
  name: row.profile?.name ?? t("Foydalanuvchi"),
  username: row.profile?.username ?? null,
  category: row.category,
  categoryName: row.category_name,
  difficulty: row.difficulty,
  score: row.score,
  correct: row.correct,
  total: row.total,
  percent: row.percent,
  maxStreak: row.max_streak,
  avgTime: Number(row.avg_time),
  grade: row.grade ?? null,
  date: row.created_at,
  day: todayKey(new Date(row.created_at)),
});

/**
 * Ilovadagi savol → DB ustunlari.
 * "explanation" ustuni 002_features.sql bilan qo'shiladi. Migratsiya hali ishga tushirilmagan
 * bazada ham savol saqlanishi uchun izoh faqat kerak bo'lganda yuboriladi:
 * izoh yozilgan bo'lsa yoki avvalgi izohni o'chirish kerak bo'lsa (clearExplanation).
 * "grade" (sinf, 003_sinflar_va_oyinlar.sql) ham xuddi shunday: tanlangan bo'lsa yoki
 * avvalgi sinfni olib tashlash kerak bo'lsa (clearGrade).
 * Ruscha (004_rus_tili.sql) va inglizcha (006_ingliz_tili.sql) tarjima ham: yozilgan bo'lsa yoki
 * avvalgisini o'chirish kerak bo'lsa (clearRu, clearEn).
 * Olimpiada belgisi (005_olimpiada.sql) ham: belgilangan bo'lsa yoki avvalgisini olib tashlash kerak bo'lsa (clearOlympiad).
 */
export const questionToRow = (
  q,
  { clearExplanation = false, clearGrade = false, clearRu = false, clearEn = false, clearOlympiad = false } = {},
) => {
  const row = {
    category_id: q.category,
    difficulty: q.difficulty,
    question: q.question,
    options: q.options,
    answer: q.answer,
  };
  const explanation = q.explanation?.trim() ?? "";
  if (explanation) row.explanation = explanation;
  else if (clearExplanation) row.explanation = null;
  if (q.grade != null) row.grade = q.grade;
  else if (clearGrade) row.grade = null;
  if (q.olympiad) row.olympiad = true;
  else if (clearOlympiad) row.olympiad = false;

  const clear = { Ru: clearRu, En: clearEn };
  for (const { suffix, column } of TRANSLATIONS) {
    const text = q[`question${suffix}`]?.trim() ?? "";
    const options = (q[`options${suffix}`] ?? []).map((o) => o.trim());
    if (text !== "" && options.length === 4 && options.every(Boolean)) {
      row[`question${column}`] = text;
      row[`options${column}`] = options;
      row[`explanation${column}`] = q[`explanation${suffix}`]?.trim() || null;
    } else if (clear[suffix]) {
      row[`question${column}`] = null;
      row[`options${column}`] = null;
      row[`explanation${column}`] = null;
    }
  }
  return row;
};

/** Ilovadagi fan → DB ustunlari (ruscha nom — 004_rus_tili.sql dan, inglizcha — 006_ingliz_tili.sql dan keyin) */
export const categoryToRow = (c, { clearRu = false, clearEn = false } = {}) => {
  const row = { name: c.name.trim(), description: c.description.trim(), icon: c.icon, color: c.color };
  const clear = { Ru: clearRu, En: clearEn };
  for (const { suffix, column } of TRANSLATIONS) {
    const name = c[`name${suffix}`]?.trim() ?? "";
    if (name) {
      row[`name${column}`] = name;
      row[`description${column}`] = c[`description${suffix}`]?.trim() ?? "";
    } else if (clear[suffix]) {
      row[`name${column}`] = null;
      row[`description${column}`] = null;
    }
  }
  return row;
};

export const mapReport = (row) => ({
  id: row.id,
  questionId: row.question_id,
  userId: row.user_id,
  reason: row.reason,
  comment: row.comment ?? "",
  status: row.status,
  date: row.created_at,
  name: row.reporter?.name ?? t("Foydalanuvchi"),
  username: row.reporter?.username ?? null,
});

/* ───────── Xato xabarlari ───────── */

/**
 * SQL funksiyalari va triggerlarning o'z xabarlari (o'zbekcha keladi) — tarjima uchun ro'yxat.
 * t(message) ruscha tanlanganda shu matnlarni tarjima qiladi, boshqalarini o'zgartirmaydi.
 */
tk("Natija juda tez yuborildi. Birozdan keyin qayta urining.");
tk("Avval hisobga kiring");
tk("Faqat admin uchun");
tk("O'z hisobingizni bu yerdan o'chira olmaysiz");

/** Ma'lumotlar bazasi / tarmoq xatosini tushunarli matnga aylantirish */
export function friendlyError(error) {
  if (!error) return t("Noma'lum xato");
  const code = error.code ?? "";
  const message = error.message ?? String(error);
  if (code === "PGRST205" || code === "42P01" || code === "PGRST202") {
    return t(
      "Supabase'da kerakli jadval yoki funksiya topilmadi. supabase/setup.sql faylini (yangilash uchun — 002_features.sql va 003_sinflar_va_oyinlar.sql) SQL Editor'da ishga tushiring.",
    );
  }
  if (code === "PGRST204" || code === "42703") {
    return t("Bazada kerakli ustun yo'q. supabase/ papkasidagi 002–006 SQL fayllarini SQL Editor'da ishga tushiring.");
  }
  // Trigger xabari (masalan, o'yin natijasi juda tez yuborilganda)
  if (code === "P0001") return t(message);
  if (code === "42501") {
    // Jadval/funksiya ruxsati yo'q — Supabase sozlamasi to'liq emas
    if (/permission denied for (table|function|schema|column)/i.test(message)) {
      return t("Supabase ruxsatlari sozlanmagan. supabase/setup.sql faylining oxirgi versiyasini SQL Editor'da qayta ishga tushiring.");
    }
    // RLS qoidasi rad etdi
    if (/row-level security/i.test(message)) return t("Bu amal uchun ruxsat yo'q");
    // setup.sql dagi funksiyalarning o'z xabarlari ("Faqat admin uchun" va h.k.)
    return t(message);
  }
  if (code === "23505") return t("Bunday yozuv allaqachon mavjud");
  if (code === "23503") return t("Bog'liq yozuv topilmadi (u o'chirilgan bo'lishi mumkin)");
  if (code === "23514") return t("Ma'lumot talablarga mos emas");
  if (/Failed to fetch|NetworkError|Load failed/i.test(message)) {
    return t("Server bilan bog'lanib bo'lmadi. Internetni tekshiring.");
  }
  return message;
}

/** Supabase Auth xatolari (kod → matn) */
const AUTH_MESSAGES = {
  invalid_credentials: tk("Email yoki parol noto'g'ri"),
  email_not_confirmed: tk("Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing."),
  user_already_exists: tk("Bu email bilan hisob allaqachon bor"),
  email_exists: tk("Bu email bilan hisob allaqachon bor"),
  weak_password: tk("Parol juda oddiy. Uzunroq va murakkabroq parol tanlang."),
  same_password: tk("Yangi parol eskisidan farq qilsin"),
  email_address_invalid: tk("Bu email manzilini qabul qilib bo'lmadi"),
  signup_disabled: tk("Ro'yxatdan o'tish vaqtincha yopilgan"),
  over_email_send_rate_limit: tk("Juda ko'p xat yuborildi. Birozdan keyin qayta urining."),
  over_request_rate_limit: tk("Juda ko'p urinish. Birozdan keyin qayta urining."),
};

/** Supabase Auth xatosini tushunarli matnga aylantirish */
export function authErrorMessage(error) {
  if (AUTH_MESSAGES[error?.code]) return t(AUTH_MESSAGES[error.code]);
  if (/Database error saving new user/i.test(error?.message ?? "")) {
    return t("Hisob yaratib bo'lmadi: login band bo'lishi yoki Supabase sozlanmagan bo'lishi mumkin (setup.sql).");
  }
  return friendlyError(error);
}

/* ───────── So'rovlar ───────── */

/** Barcha qatorlarni sahifalab olish (1000 tadan ko'p bo'lsa ham) */
export async function fetchAll(build, max = Infinity) {
  const rows = [];
  for (let from = 0; from < max; from += PAGE_SIZE) {
    const { data, error } = await build().range(from, Math.min(from + PAGE_SIZE, max) - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }
  return rows;
}

/** Profil (yo'q bo'lsa — null) */
export async function fetchProfile(client, userId) {
  const { data, error } = await client
    .from("profiles")
    .select("id, username, name, role, created_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return mapProfile(data);
}

/** Fanlar va savollar */
export async function fetchCatalog(client) {
  const [categories, questions] = await Promise.all([
    fetchAll(() => client.from("categories").select("*").order("sort_order").order("created_at").order("id")),
    fetchAll(() => client.from("questions").select("*").order("created_at").order("id")),
  ]);
  return { categories: categories.map(mapCategory), questions: questions.map(mapQuestion) };
}

/** Natijalar (eng yangilari, ko'pi bilan 5000 ta) */
export async function fetchResults(client) {
  const rows = await selectResults((columns) =>
    fetchAll(() => client.from("results").select(columns).order("created_at", { ascending: false }).order("id"), 5000),
  );
  return rows.map(mapResult);
}

/** Bitta natija (realtime orqali kelgan yangi natijani ism bilan olish uchun) */
export async function fetchResult(client, id) {
  const data = await selectResults(async (columns) => {
    const { data, error } = await client.from("results").select(columns).eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  });
  return data && mapResult(data);
}

/** Login bo'yicha ommaviy profil (yo'q bo'lsa — null) */
export async function fetchProfileByUsername(client, username) {
  const { data, error } = await client
    .from("profiles")
    .select("id, username, name, role, created_at")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (error) throw error;
  return mapProfile(data);
}

/** Admin: savollar haqidagi shikoyatlar (eng yangilari birinchi) */
export async function fetchReports(client) {
  const rows = await fetchAll(() =>
    client
      .from("question_reports")
      .select("id, question_id, user_id, reason, comment, status, created_at, reporter:profiles(name, username)")
      .order("created_at", { ascending: false })
      .order("id"),
  );
  return rows.map(mapReport);
}

/** Foydalanuvchining xato javob bergan savollari */
export async function fetchMistakeIds(client, userId) {
  const rows = await fetchAll(() => client.from("mistakes").select("question_id").eq("user_id", userId).order("question_id"));
  return rows.map((r) => r.question_id);
}

/** Admin: foydalanuvchilar ro'yxati (email bilan) */
export async function fetchUsers(client) {
  const { data, error } = await client.rpc("admin_list_users");
  if (error) throw error;
  return data.map((u) => ({
    id: u.id,
    email: u.email,
    username: u.username,
    name: u.name,
    role: u.role,
    createdAt: u.created_at,
    lastSignInAt: u.last_sign_in_at,
  }));
}

/**
 * O'chirish va o'chirilgan qatorlar sonini tekshirish.
 * RLS ruxsat bermasa, Supabase xato qaytarmaydi — 0 ta qator o'chadi. Shuni aniqlaymiz.
 */
export async function deleteRows(query) {
  const { data, error } = await query.select("id");
  if (error) return { ok: false, error: friendlyError(error) };
  if (!data?.length) return { ok: false, error: t("O'chirib bo'lmadi: yozuv topilmadi yoki ruxsat yo'q") };
  return { ok: true, count: data.length };
}
