/**
 * AdminContext — admin panelining holati (saytdan alohida).
 *
 * - Alohida Supabase mijozi va sessiyasi (sessionStorage): saytdagi hisob bilan aralashmaydi,
 *   brauzer yopilganda tugaydi.
 * - Panelga faqat profiles.role = 'admin' bo'lgan hisob kira oladi.
 * - Barcha o'zgarishlar (fanlar, savollar, natijalar, foydalanuvchilar, shikoyatlar) Supabase'ga
 *   yoziladi; ruxsatni server RLS qoidalari bilan tekshiradi.
 * - Shikoyatlar alohida yuklanadi: 002_features.sql hali ishga tushirilmagan bo'lsa ham
 *   panelning qolgan qismi ishlayveradi (reports.status = "missing").
 * - O'yin natijalari ham shunday: 003_sinflar_va_oyinlar.sql bo'lmasa gameScores.status = "missing".
 */
import { createContext, useContext, useEffect, useState } from "react";
import { t } from "../i18n";
import { getAdminClient, supabase } from "../lib/supabase";
import {
  authErrorMessage,
  categoryToRow,
  deleteRows,
  fetchCatalog,
  fetchProfile,
  fetchReports,
  fetchResults,
  fetchUsers,
  friendlyError,
  mapCategory,
  mapQuestion,
  questionToRow,
} from "../services/db";
import { fetchAllGameScores } from "../services/games";
import { displayLogin, loginToEmail, validatePasswordChange } from "../utils/auth";

const AdminContext = createContext(null);

const EMPTY_REPORTS = { status: "idle", list: [], error: "" };
const EMPTY_GAME_SCORES = { status: "idle", list: [], error: "" };
const EMPTY_DATA = {
  key: null,
  status: "idle",
  error: "",
  profile: null,
  categories: [],
  questions: [],
  results: [],
  users: [],
  reports: EMPTY_REPORTS,
  gameScores: EMPTY_GAME_SCORES,
};

/** Jadval yoki ustun hali yaratilmagan (migratsiya ishga tushirilmagan) */
const isMissingTable = (err) => ["PGRST205", "42P01"].includes(err?.code);

/** Bir so'rovda qo'shiladigan savollar soni (katta importni bo'laklab yuborish uchun) */
const IMPORT_CHUNK = 100;

/** Profil admin emasligini bildiruvchi xato */
const NOT_ADMIN = "not_admin";

export function AdminProvider({ children }) {
  const [client] = useState(getAdminClient);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!client);
  /** Foydalanuvchi o'zi "Chiqish"ni bosdimi — unda oddiy kirish sahifasiga qaytariladi */
  const [signedOut, setSignedOut] = useState(false);
  const [data, setData] = useState(EMPTY_DATA);
  const [reloadKey, setReloadKey] = useState(0);

  const userId = session?.user?.id ?? null;
  const loadKey = userId ? `${userId}:${reloadKey}` : null;

  // Sessiyani tiklash va kuzatish
  useEffect(() => {
    if (!client) return;
    let active = true;
    client.auth.getSession().then(({ data: res }) => {
      if (!active) return;
      setSession(res.session);
      setAuthReady(true);
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [client]);

  // Kirgandan keyin: admin ekanini tekshirish va barcha ma'lumotlarni yuklash
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const profile = await fetchProfile(client, userId);
      if (profile?.role !== "admin") throw Object.assign(new Error(t("Bu hisobda admin huquqi yo'q")), { code: NOT_ADMIN });
      // Shikoyatlar yuklanmasa ham panel ochiladi
      const reportsRequest = fetchReports(client)
        .then((list) => ({ status: "ready", list, error: "" }))
        .catch((err) => ({ status: isMissingTable(err) ? "missing" : "error", list: [], error: friendlyError(err) }));
      const [catalog, results, users, reports, gameScores] = await Promise.all([
        fetchCatalog(client),
        fetchResults(client),
        fetchUsers(client),
        reportsRequest,
        fetchAllGameScores(client),
      ]);
      return { profile, ...catalog, results, users, reports, gameScores };
    })()
      .then((loaded) => {
        if (!cancelled) setData({ key: loadKey, status: "ready", error: "", ...loaded });
      })
      .catch((err) => {
        if (cancelled) return;
        // Admin bo'lmagan hisob sessiyasini darhol yopamiz
        if (err.code === NOT_ADMIN) client.auth.signOut({ scope: "local" });
        setData({ ...EMPTY_DATA, key: loadKey, status: "error", error: friendlyError(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [client, userId, loadKey]);

  /** "idle" (kirmagan) | "loading" | "ready" | "error" */
  const status = !userId ? "idle" : data.key !== loadKey ? "loading" : data.status;
  const ready = status === "ready";

  /** Joriy foydalanuvchi ma'lumotlarini yangilash */
  const patch = (fn) => setData((d) => (d.key === loadKey ? { ...d, ...fn(d) } : d));

  /* ───────── Kirish / chiqish ───────── */

  /**
   * Admin sifatida kirish: login (masalan, "Admin01") yoki email va parol.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const login = async (loginOrEmail, password) => {
    const { data: res, error } = await client.auth.signInWithPassword({ email: loginToEmail(loginOrEmail), password });
    if (error) {
      return { ok: false, error: error.code === "invalid_credentials" ? t("Login yoki parol noto'g'ri") : authErrorMessage(error) };
    }
    try {
      const profile = await fetchProfile(client, res.user.id);
      if (profile?.role === "admin") return { ok: true };
    } catch (err) {
      await client.auth.signOut({ scope: "local" });
      return { ok: false, error: friendlyError(err) };
    }
    await client.auth.signOut({ scope: "local" });
    return { ok: false, error: t("Bu hisobda admin huquqi yo'q") };
  };

  /**
   * Chiqish: avval sayt sessiyasi, keyin admin panel sessiyasi yopiladi
   * (shu tartibda — kirish sahifasi ochilganda saytdan ham chiqilgan bo'ladi).
   * AdminLayout foydalanuvchini oddiy kirish sahifasiga (/login) qaytaradi.
   */
  const logout = async () => {
    setSignedOut(true);
    await supabase?.auth.signOut({ scope: "local" });
    await client.auth.signOut({ scope: "local" });
  };

  /** Parolni almashtirish (joriy parol tekshiriladi) */
  const changePassword = async ({ current, next, confirm }) => {
    const errors = validatePasswordChange({ current, next, confirm });
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { error: checkError } = await client.auth.signInWithPassword({ email: session.user.email, password: current });
    if (checkError) {
      return { ok: false, errors: { current: checkError.code === "invalid_credentials" ? t("Joriy parol noto'g'ri") : authErrorMessage(checkError) } };
    }
    const { error } = await client.auth.updateUser({ password: next });
    if (error) return { ok: false, errors: { next: authErrorMessage(error) } };
    return { ok: true };
  };

  /* ───────── Fanlar ───────── */

  const addCategory = async (category) => {
    const sortOrder = Math.max(0, ...data.categories.map((c) => c.sortOrder ?? 0)) + 1;
    const { data: row, error } = await client
      .from("categories")
      .insert({ id: category.id, ...categoryToRow(category), sort_order: sortOrder })
      .select()
      .single();
    if (error) return { ok: false, error: friendlyError(error) };
    patch((d) => ({ categories: [...d.categories, mapCategory(row)] }));
    return { ok: true };
  };

  const updateCategory = async (id, changes) => {
    // Avval ruscha yoki inglizcha nom bo'lgan-u, endi o'chirilgan bo'lsa — bazada ham tozalanadi
    const before = data.categories.find((c) => c.id === id);
    const changesRow = categoryToRow(changes, { clearRu: Boolean(before?.nameRu), clearEn: Boolean(before?.nameEn) });
    const { data: row, error } = await client.from("categories").update(changesRow).eq("id", id).select().maybeSingle();
    if (error) return { ok: false, error: friendlyError(error) };
    if (!row) return { ok: false, error: t("Saqlab bo'lmadi: fan topilmadi yoki ruxsat yo'q") };
    patch((d) => ({ categories: d.categories.map((c) => (c.id === id ? mapCategory(row) : c)) }));
    return { ok: true };
  };

  /** Fanni o'chirish: undagi savollar ham o'chadi (ON DELETE CASCADE) */
  const deleteCategory = async (id) => {
    const result = await deleteRows(client.from("categories").delete().eq("id", id));
    if (result.ok) {
      patch((d) => {
        const removed = new Set(d.questions.filter((q) => q.category === id).map((q) => q.id));
        return {
          categories: d.categories.filter((c) => c.id !== id),
          questions: d.questions.filter((q) => q.category !== id),
          reports: { ...d.reports, list: d.reports.list.filter((r) => !removed.has(r.questionId)) },
        };
      });
    }
    return result;
  };

  /* ───────── Savollar ───────── */

  const addQuestion = async (question) => {
    const { data: row, error } = await client.from("questions").insert(questionToRow(question)).select().single();
    if (error) return { ok: false, error: friendlyError(error) };
    patch((d) => ({ questions: [...d.questions, mapQuestion(row)] }));
    return { ok: true };
  };

  const updateQuestion = async (id, question) => {
    // Avval izoh, sinf, tarjima yoki olimpiada belgisi bo'lgan-u, endi olib tashlangan bo'lsa — bazada ham tozalanadi
    const before = data.questions.find((q) => q.id === id);
    const hadExplanation = Boolean(before?.explanation);
    const hadGrade = before?.grade != null;
    const hadRu = Boolean(before?.questionRu || before?.optionsRu);
    const hadEn = Boolean(before?.questionEn || before?.optionsEn);
    const { data: row, error } = await client
      .from("questions")
      .update(
        questionToRow(question, {
          clearExplanation: hadExplanation,
          clearGrade: hadGrade,
          clearRu: hadRu,
          clearEn: hadEn,
          clearOlympiad: Boolean(before?.olympiad),
        }),
      )
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) return { ok: false, error: friendlyError(error) };
    if (!row) return { ok: false, error: t("Saqlab bo'lmadi: savol topilmadi yoki ruxsat yo'q") };
    patch((d) => ({ questions: d.questions.map((q) => (q.id === id ? mapQuestion(row) : q)) }));
    return { ok: true };
  };

  const deleteQuestion = async (id) => {
    const result = await deleteRows(client.from("questions").delete().eq("id", id));
    // Savolga tegishli shikoyatlar ham o'chadi (ON DELETE CASCADE)
    if (result.ok) {
      patch((d) => ({
        questions: d.questions.filter((q) => q.id !== id),
        reports: { ...d.reports, list: d.reports.list.filter((r) => r.questionId !== id) },
      }));
    }
    return result;
  };

  /**
   * Ko'p savolni birdaniga qo'shish (CSV/JSON import). 100 tadan bo'lib yuboriladi;
   * xato bo'lsa, shu paytgacha qo'shilganlar saqlanib qoladi va soni qaytariladi.
   * @returns {Promise<{ok: boolean, count: number, error?: string}>}
   */
  const importQuestions = async (list) => {
    let count = 0;
    for (let i = 0; i < list.length; i += IMPORT_CHUNK) {
      const chunk = list.slice(i, i + IMPORT_CHUNK).map((q) => questionToRow(q));
      const { data: rows, error } = await client.from("questions").insert(chunk).select();
      if (error) return { ok: false, count, error: friendlyError(error) };
      count += rows.length;
      patch((d) => ({ questions: [...d.questions, ...rows.map(mapQuestion)] }));
    }
    return { ok: true, count };
  };

  /* ───────── Shikoyatlar ───────── */

  /** Shikoyat holatini o'zgartirish: "open" (ochiq) yoki "resolved" (hal qilindi) */
  const setReportStatus = async (id, status) => {
    const { data: row, error } = await client.from("question_reports").update({ status }).eq("id", id).select("id").maybeSingle();
    if (error) return { ok: false, error: friendlyError(error) };
    if (!row) return { ok: false, error: t("Saqlab bo'lmadi: shikoyat topilmadi yoki ruxsat yo'q") };
    patch((d) => ({ reports: { ...d.reports, list: d.reports.list.map((r) => (r.id === id ? { ...r, status } : r)) } }));
    return { ok: true };
  };

  const deleteReport = async (id) => {
    const result = await deleteRows(client.from("question_reports").delete().eq("id", id));
    if (result.ok) patch((d) => ({ reports: { ...d.reports, list: d.reports.list.filter((r) => r.id !== id) } }));
    return result;
  };

  /* ───────── Natijalar ───────── */

  const deleteResult = async (id) => {
    const result = await deleteRows(client.from("results").delete().eq("id", id));
    if (result.ok) patch((d) => ({ results: d.results.filter((r) => r.id !== id) }));
    return result;
  };

  /** Barcha natijalarni o'chirish (reytingni tozalash) */
  const clearResults = async () => {
    const result = await deleteRows(client.from("results").delete().not("id", "is", null));
    if (result.ok) patch(() => ({ results: [] }));
    return result;
  };

  /* ───────── O'yin natijalari ───────── */

  const deleteGameScore = async (id) => {
    const result = await deleteRows(client.from("game_scores").delete().eq("id", id));
    if (result.ok) patch((d) => ({ gameScores: { ...d.gameScores, list: d.gameScores.list.filter((g) => g.id !== id) } }));
    return result;
  };

  /** Bitta o'yinning (game = "all" bo'lsa — barcha o'yinlarning) natijalarini o'chirish */
  const clearGameScores = async (game = "all") => {
    const query = client.from("game_scores").delete();
    const result = await deleteRows(game === "all" ? query.not("id", "is", null) : query.eq("game", game));
    if (result.ok) {
      patch((d) => ({
        gameScores: { ...d.gameScores, list: game === "all" ? [] : d.gameScores.list.filter((g) => g.game !== game) },
      }));
    }
    return result;
  };

  /* ───────── Foydalanuvchilar ───────── */

  /** Hisobni o'chirish: natijalari va xatolari ham o'chadi */
  const deleteUser = async (id) => {
    const { error } = await client.rpc("admin_delete_user", { target: id });
    if (error) return { ok: false, error: friendlyError(error) };
    patch((d) => ({
      users: d.users.filter((u) => u.id !== id),
      results: d.results.filter((r) => r.userId !== id),
      reports: { ...d.reports, list: d.reports.list.filter((r) => r.userId !== id) },
      gameScores: { ...d.gameScores, list: d.gameScores.list.filter((g) => g.userId !== id) },
    }));
    return { ok: true };
  };

  const profile = ready ? data.profile : null;

  const value = {
    // holat
    authReady,
    isAuthenticated: Boolean(session),
    status,
    error: status === "error" ? data.error : "",
    reload: () => setReloadKey((k) => k + 1),
    admin: profile
      ? { ...profile, email: session?.user?.email ?? "", login: displayLogin(session?.user?.email ?? "") }
      : null,
    // ma'lumotlar
    categories: ready ? data.categories : [],
    questions: ready ? data.questions : [],
    results: ready ? data.results : [],
    users: ready ? data.users : [],
    reports: ready ? data.reports : EMPTY_REPORTS,
    gameScores: ready ? data.gameScores : EMPTY_GAME_SCORES,
    // amallar
    login,
    logout,
    signedOut,
    changePassword,
    addCategory,
    updateCategory,
    deleteCategory,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    importQuestions,
    setReportStatus,
    deleteReport,
    deleteResult,
    clearResults,
    deleteGameScore,
    clearGameScores,
    deleteUser,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
