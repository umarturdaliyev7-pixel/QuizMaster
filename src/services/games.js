/**
 * O'yinlar: ro'yxat va Supabase'dagi natijalar (game_scores jadvali).
 * Jadval 003_sinflar_va_oyinlar.sql bilan yaratiladi. U hali yo'q bo'lsa,
 * o'yinlar ishlayveradi, faqat natija saqlanmaydi va reyting ko'rinmaydi.
 */
import { t, tk } from "../i18n";
import { fetchAll, friendlyError, isMissingTable } from "./db";

/**
 * O'yinlar ro'yxati. id — bazadagi nom, slug — manzil (/games/:slug).
 * title / text / rules — tarjima kalitlari: ko'rsatishda t(...) bilan chiqariladi.
 */
export const GAMES = [
  {
    id: "speed_math",
    slug: "tezkor-hisob",
    title: tk("Tezkor hisob"),
    text: tk("60 soniyada iloji boricha ko'p misol yeching. Har 5 ta to'g'ri javobdan keyin misollar qiyinlashadi."),
    rules: [
      tk("Misolning javobini 4 ta variantdan tanlang (klaviaturada 1–4)."),
      tk("To'g'ri javob: 10 × daraja ball. Har 5 ta ketma-ket to'g'ri javobga +25 bonus."),
      tk("Xato javob seriyani uzadi, vaqt esa kamaymaydi: o'yin roppa-rosa 60 soniya davom etadi."),
      tk("Oxirida 60 soniyada nechta to'g'ri javob berganingiz ko'rsatiladi."),
    ],
    icon: "zap",
    color: "bg-sun",
  },
  {
    id: "true_false",
    slug: "rost-yolgon",
    title: tk("Rost yoki yolg'on"),
    text: tk("Savol va javob ko'rsatiladi — javob to'g'rimi? 10, 15 yoki 20 ta savolga tez va aniq qaror qiling."),
    rules: [
      tk("Savollar sonini tanlang: 10, 15 yoki 20. Har savolga 6 soniyadan vaqt beriladi."),
      tk("Javob to'g'ri bo'lsa «Rost», noto'g'ri bo'lsa «Yolg'on»ni bosing (klaviaturada ← va →)."),
      tk("To'g'ri qaror: 10 ball. Har 5 ta ketma-ket to'g'ri qarorga +20 bonus."),
      tk("Xato qaror vaqtdan 3 soniya oladi. Hammasiga javob bersangiz, qolgan har soniya uchun +1 ball."),
    ],
    icon: "check",
    color: "bg-mint",
  },
  {
    id: "memory",
    slug: "juftini-top",
    title: tk("Juftini top"),
    text: tk("Kartalarni ochib, mos juftlarni toping: davlat — poytaxt, element — belgisi, so'z — tarjimasi."),
    rules: [
      tk("Bir yurishda ikkita karta ochiladi. Mos kelsa — ochiq qoladi."),
      tk("6 ta juftning hammasini toping. Yurish va vaqt qancha kam bo'lsa, ball shuncha ko'p."),
      tk("Eng yuqori ball — 1000."),
    ],
    icon: "grid",
    color: "bg-sky",
  },
];

export const getGame = (slug) => GAMES.find((g) => g.slug === slug) ?? null;
export const getGameById = (id) => GAMES.find((g) => g.id === id) ?? null;

/** Reyting uchun olinadigan eng yaxshi natijalar soni (har o'yin uchun) */
const BOARD_ROWS = 500;

/**
 * O'yin reytingi: har bir ishtirokchining eng yaxshi natijasi, top 10.
 * @returns {Promise<{status: "ready" | "missing", rows: object[]}>}
 */
export async function fetchGameBoard(client, game, top = 10) {
  const { data, error } = await client
    .from("game_scores")
    .select("id, user_id, score, created_at, profile:profiles(name, username)")
    .eq("game", game)
    .order("score", { ascending: false })
    .order("created_at")
    .limit(BOARD_ROWS);
  if (error) {
    if (isMissingTable(error)) return { status: "missing", rows: [] };
    throw error;
  }
  const seen = new Set();
  const rows = [];
  for (const r of data) {
    if (seen.has(r.user_id)) continue;
    seen.add(r.user_id);
    rows.push({
      id: r.id,
      userId: r.user_id,
      score: r.score,
      date: r.created_at,
      name: r.profile?.name ?? t("Foydalanuvchi"),
      username: r.profile?.username ?? null,
    });
    if (rows.length === top) break;
  }
  return { status: "ready", rows };
}

/**
 * Foydalanuvchining har bir o'yindagi eng yaxshi natijasi: { speed_math: 420, ... }
 * Jadval yo'q bo'lsa — bo'sh obyekt.
 */
export async function fetchMyBests(client, userId) {
  const { data, error } = await client
    .from("game_scores")
    .select("game, score")
    .eq("user_id", userId)
    .order("score", { ascending: false })
    .limit(1000);
  if (error) {
    if (isMissingTable(error)) return {};
    throw error;
  }
  const best = {};
  for (const r of data) if (best[r.game] === undefined) best[r.game] = r.score;
  return best;
}

/**
 * Admin uchun: barcha o'yin natijalari (yangilari avval), ko'pi bilan `max` ta.
 * Jadval yo'q bo'lsa status "missing" qaytadi: panelning qolgan qismi ishlayveradi.
 * @returns {Promise<{status: "ready" | "missing" | "error", list: object[], error: string}>}
 */
export async function fetchAllGameScores(client, max = 5000) {
  try {
    const data = await fetchAll(
      () =>
        client
          .from("game_scores")
          .select("id, user_id, game, score, created_at, profile:profiles(name, username)")
          .order("created_at", { ascending: false })
          .order("id"),
      max,
    );
    const list = data.map((r) => ({
      id: r.id,
      userId: r.user_id,
      game: r.game,
      score: r.score,
      date: r.created_at,
      name: r.profile?.name ?? t("Foydalanuvchi"),
      username: r.profile?.username ?? null,
    }));
    return { status: "ready", list, error: "" };
  } catch (error) {
    if (isMissingTable(error)) return { status: "missing", list: [], error: "" };
    return { status: "error", list: [], error: friendlyError(error) };
  }
}

/**
 * O'yin natijasini saqlash.
 * @returns {Promise<{ok: boolean, missing?: boolean, error?: string}>}
 */
export async function saveGameScore(client, game, score) {
  const { error } = await client.from("game_scores").insert({ game, score: Math.max(0, Math.min(10000, Math.round(score))) });
  if (error) {
    if (isMissingTable(error)) {
      return { ok: false, missing: true, error: t("O'yinlar reytingi hali yoqilmagan (admin 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak).") };
    }
    return { ok: false, error: friendlyError(error) };
  }
  return { ok: true };
}
