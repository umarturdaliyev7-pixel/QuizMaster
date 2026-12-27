/**
 * QuizContext — saytning global holati.
 *
 * Supabase'da saqlanadi:
 *  - hisoblar (Supabase Auth) va profillar
 *  - fanlar va savollar
 *  - test natijalari (reyting)
 *  - "xatolar ustida ishlash" ro'yxati
 *
 * Brauzerda saqlanadi:
 *  - mavzu (light / dark), ovoz va testdagi savollar soni (localStorage)
 *  - faol test va oxirgi natija (sessionStorage — sahifa yangilansa ham yo'qolmaydi)
 */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { localized, t, useI18n } from "../i18n";
import { authLinkError, getAdminClient, isSupabaseConfigured, openedFromRecoveryLink, supabase } from "../lib/supabase";
import {
  authErrorMessage,
  fetchCatalog,
  fetchMistakeIds,
  fetchProfile,
  fetchResult,
  fetchResults,
  friendlyError,
} from "../services/db";
import {
  loginToEmail,
  normalizeUsername,
  validateEmail,
  validateName,
  validateNewPassword,
  validatePasswordChange,
  validateRegister,
} from "../utils/auth";
import {
  MIXED,
  OLYMPIAD,
  OLYMPIAD_LENGTH,
  OLYMPIAD_TIME,
  QUIZ_LENGTH,
  QUIZ_LENGTHS,
  buildDailyQuiz,
  buildQuiz,
  parseGrade,
  poolFingerprint,
  prepareQuestion,
  questionPool,
  randomSeed,
  shuffle,
  olympiadCategory,
  olympiadSubject,
  todayKey,
  withGrade,
} from "../utils/quizUtils";

const QuizContext = createContext(null);

/** Brauzer xotirasi kalitlari */
const KEYS = {
  theme: "qm_theme",
  sound: "qm_sound", // ovoz effektlari yoqilganmi
  quizLength: "qm_quiz_length", // testdagi savollar soni (5 / 10 / 15 / 20)
  grade: "qm_grade", // fanlar sahifasida tanlangan sinf (null — barcha savollar)
  activeQuiz: "qm_active_quiz",
  lastResult: "qm_last_result",
};

/** Xotiradan JSON qiymatni xavfsiz o'qish */
function readStorage(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * useState + avtomatik saqlash.
 * Qiymat null bo'lsa, kalit xotiradan o'chiriladi.
 */
function usePersistentState(key, fallback, storage = window.localStorage) {
  const [value, setValue] = useState(() => readStorage(storage, key, fallback));

  useEffect(() => {
    if (value === null || value === undefined) storage.removeItem(key);
    else storage.setItem(key, JSON.stringify(value));
  }, [key, value, storage]);

  return [value, setValue];
}

/** Tizim mavzusini aniqlash (birinchi kirishda) */
const systemTheme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";

/** Realtime kanallari uchun takrorlanmas nom (StrictMode'da kanal qayta ochilganda to'qnashmasligi uchun) */
let channelSeq = 0;

/** Barqaror bo'sh ro'yxat (useMemo har safar qayta hisoblamasin) */
const EMPTY_LIST = [];

/** Serverdan yuklangan ma'lumotlarning boshlang'ich holati */
const EMPTY_DATA = {
  key: null, // qaysi foydalanuvchi va qaysi yuklash uchun ("userId:reloadKey")
  status: "idle", // "ready" | "error"
  error: "",
  profile: null,
  categories: [],
  questions: [],
  leaderboard: [],
  mistakeIds: [],
};

export function QuizProvider({ children }) {
  const [theme, setTheme] = usePersistentState(KEYS.theme, systemTheme());
  const [sound, setSound] = usePersistentState(KEYS.sound, true);
  const [storedLength, setQuizLength] = usePersistentState(KEYS.quizLength, QUIZ_LENGTH);
  /** Testdagi savollar soni (xotirada noto'g'ri qiymat bo'lsa — standart 10) */
  const quizLength = QUIZ_LENGTHS.includes(storedLength) ? storedLength : QUIZ_LENGTH;
  const [storedGrade, setGrade] = usePersistentState(KEYS.grade, null);
  /** Tanlangan sinf (5–11) yoki null — barcha savollar */
  const grade = parseGrade(storedGrade);
  const [activeQuiz, setActiveQuiz] = usePersistentState(KEYS.activeQuiz, null, window.sessionStorage);
  const [lastResult, setLastResult] = usePersistentState(KEYS.lastResult, null, window.sessionStorage);

  // Supabase sessiyasi
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  // Parolni tiklash havolasi orqali kelindi: yangi parol o'rnatilguncha true
  const [recoveryMode, setRecoveryMode] = useState(openedFromRecoveryLink);

  // Serverdan yuklangan ma'lumotlar
  const [data, setData] = useState(EMPTY_DATA);
  const [reloadKey, setReloadKey] = useState(0);

  const userId = session?.user?.id ?? null;
  const loadKey = userId ? `${userId}:${reloadKey}` : null;

  // Mavzuni <html data-theme> ga ham yozamiz (sahifa yuklanganda miltillamasligi uchun)
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Sessiyani tiklash va kuzatish (kirish, chiqish, token yangilanishi)
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data: res }) => {
      if (!active) return;
      setSession(res.session);
      setAuthReady(true);
    });
    // Eslatma: bu callback ichida boshqa Supabase so'rovlarini kutish (await) mumkin emas
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Foydalanuvchi kirganda: profil, fanlar, savollar, reyting va xatolarni yuklash
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([fetchProfile(supabase, userId), fetchCatalog(supabase), fetchResults(supabase), fetchMistakeIds(supabase, userId)])
      .then(([profile, catalog, leaderboard, mistakeIds]) => {
        if (cancelled) return;
        if (!profile) {
          setData({ ...EMPTY_DATA, key: loadKey, status: "error", error: t("Profilingiz topilmadi. supabase/setup.sql ishga tushirilganini tekshiring.") });
          return;
        }
        setData({ key: loadKey, status: "ready", error: "", profile, ...catalog, leaderboard, mistakeIds });
      })
      .catch((err) => {
        if (!cancelled) setData({ ...EMPTY_DATA, key: loadKey, status: "error", error: friendlyError(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, loadKey]);

  /** Ma'lumotlar holati: "idle" (kirmagan) | "loading" | "ready" | "error" */
  const dataStatus = !userId ? "idle" : data.key !== loadKey ? "loading" : data.status;
  const ready = dataStatus === "ready";

  /*
   * Jonli reyting: boshqa ishtirokchilarning yangi natijalari sahifani yangilamasdan ko'rinadi.
   * 002_features.sql results jadvalini supabase_realtime ga qo'shadi. Qo'shilmagan bo'lsa,
   * kanal ochiladi-yu, xabar kelmaydi — sayt odatdagidek ishlayveradi.
   */
  useEffect(() => {
    if (!ready) return;
    const key = loadKey;
    const patch = (fn) => setData((d) => (d.key === key ? { ...d, ...fn(d) } : d));
    const channel = supabase
      .channel(`results-live-${++channelSeq}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "results" }, ({ new: row }) => {
        // Xabarda ism yo'q — natijani profil bilan birga qayta olamiz
        fetchResult(supabase, row.id)
          .then((result) => {
            if (result) patch((d) => ({ leaderboard: [result, ...d.leaderboard.filter((r) => r.id !== result.id)] }));
          })
          .catch(() => {});
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "results" }, ({ old }) => {
        if (old?.id) patch((d) => ({ leaderboard: d.leaderboard.filter((r) => r.id !== old.id) }));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [ready, loadKey]);

  /** Ma'lumotlarni qayta yuklash (xatodan keyin) */
  const reload = () => setReloadKey((k) => k + 1);

  /** Faqat joriy foydalanuvchi ma'lumotlarini yangilash */
  const patchData = (fn) => setData((d) => (d.key === loadKey ? { ...d, ...fn(d) } : d));

  /* ───────── Hisob (akkaunt) ───────── */

  const profile = ready ? data.profile : null;
  /** Joriy hisob: { id, username, name, role, createdAt, email } */
  const account = profile ? { ...profile, email: session?.user?.email ?? "" } : null;
  /** Ko'rinadigan ism */
  const user = account?.name ?? null;

  /**
   * Ro'yxatdan o'tish.
   * Supabase'da "Confirm email" yoqilgan bo'lsa, foydalanuvchi avval emailni tasdiqlaydi.
   * @returns {Promise<{ok: boolean, needsConfirm?: boolean, errors?: object}>}
   */
  const register = async ({ name, username, email, password, confirm }) => {
    const errors = validateRegister({ name, username, email, password, confirm });
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    const handle = normalizeUsername(username);
    const { data: free, error: rpcError } = await supabase.rpc("username_available", { p_username: handle });
    if (rpcError) return { ok: false, errors: { form: friendlyError(rpcError) } };
    if (!free) return { ok: false, errors: { username: t("Bu login band. Boshqasini tanlang") } };

    const { data: res, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { username: handle, name: name.trim() },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) {
      const text = authErrorMessage(error);
      if (["user_already_exists", "email_exists", "email_address_invalid"].includes(error.code)) return { ok: false, errors: { email: text } };
      if (error.code === "weak_password") return { ok: false, errors: { password: text } };
      return { ok: false, errors: { form: text } };
    }
    // Email tasdiqlash yoqilganda mavjud email uchun Supabase xato bermaydi, identities bo'sh keladi
    if (res.user && res.user.identities?.length === 0) {
      return { ok: false, errors: { email: t("Bu email bilan hisob allaqachon bor") } };
    }
    return { ok: true, needsConfirm: !res.session };
  };

  /**
   * Kirish: email yoki admin logini ("@" bo'lmasa — login, texnik emailga aylanadi) va parol.
   * Hisob admin bo'lsa, admin panelning alohida sessiyasi ham ochiladi —
   * kirish sahifasi uni to'g'ridan-to'g'ri panelga olib o'tadi.
   * @returns {Promise<{ok: boolean, error?: string, isAdmin?: boolean}>}
   */
  const login = async (identifier, password) => {
    const byLogin = !identifier.includes("@");
    const email = loginToEmail(identifier);
    const { data: res, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      // Login bilan faqat admin hisoblari kiradi; oddiy foydalanuvchiga email bilan kirishni eslatamiz
      if (byLogin && error.code === "invalid_credentials") {
        return { ok: false, error: t("Login yoki parol noto'g'ri. Oddiy hisobga email bilan kiriladi.") };
      }
      return { ok: false, error: authErrorMessage(error) };
    }
    const { data: prof } = await supabase.from("profiles").select("role").eq("id", res.user.id).maybeSingle();
    if (prof?.role !== "admin") return { ok: true, isAdmin: false };
    const { error: adminError } = await getAdminClient().auth.signInWithPassword({ email, password });
    return { ok: true, isAdmin: !adminError };
  };

  /** Chiqish (faqat shu brauzerdagi sessiya). Admin panel sessiyasi ham yopiladi — ikkalasiga bitta kirish bilan kiriladi */
  const logout = async () => {
    setActiveQuiz(null);
    setLastResult(null);
    await Promise.all([supabase.auth.signOut({ scope: "local" }), getAdminClient()?.auth.signOut({ scope: "local" })]);
  };

  /**
   * Ko'rinadigan ismni o'zgartirish. Reytingdagi natijalar ham yangi ism bilan ko'rinadi.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const updateName = async (name) => {
    const error = validateName(name);
    if (error) return { ok: false, error };
    const trimmed = name.trim();
    const { error: dbError } = await supabase.from("profiles").update({ name: trimmed }).eq("id", userId);
    if (dbError) return { ok: false, error: friendlyError(dbError) };
    patchData((d) => ({
      profile: { ...d.profile, name: trimmed },
      leaderboard: d.leaderboard.map((r) => (r.userId === userId ? { ...r, name: trimmed } : r)),
    }));
    return { ok: true };
  };

  /**
   * Parolni o'zgartirish: avval joriy parol tekshiriladi.
   * @returns {Promise<{ok: boolean, errors?: object}>}
   */
  const changePassword = async ({ current, next, confirm }) => {
    const errors = validatePasswordChange({ current, next, confirm });
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    const { error: checkError } = await supabase.auth.signInWithPassword({ email: session.user.email, password: current });
    if (checkError) {
      return { ok: false, errors: { current: checkError.code === "invalid_credentials" ? t("Joriy parol noto'g'ri") : authErrorMessage(checkError) } };
    }
    const { error } = await supabase.auth.updateUser({ password: next });
    if (error) return { ok: false, errors: { next: authErrorMessage(error) } };
    return { ok: true };
  };

  /**
   * Parolni tiklash: emailga havola yuboriladi. Havola /reset-password sahifasiga olib keladi.
   * Supabase bunday email bor-yo'qligini oshkor qilmaydi, shuning uchun javob har doim bir xil.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const requestPasswordReset = async (email) => {
    const emailError = validateEmail(email);
    if (emailError) return { ok: false, error: emailError };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { ok: false, error: authErrorMessage(error) };
    return { ok: true };
  };

  /**
   * Tiklash havolasidan keyin yangi parol o'rnatish (joriy parol so'ralmaydi).
   * @returns {Promise<{ok: boolean, errors?: object}>}
   */
  const setNewPassword = async ({ password, confirm }) => {
    const errors = validateNewPassword({ password, confirm });
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      if (error.name === "AuthSessionMissingError") {
        return { ok: false, errors: { form: t("Havola eskirgan. Parolni tiklashni qaytadan so'rang.") } };
      }
      return { ok: false, errors: { password: authErrorMessage(error) } };
    }
    setRecoveryMode(false);
    return { ok: true };
  };

  /**
   * Hisobni o'chirish: hisob, natijalar va xatolar serverdan butunlay o'chiriladi.
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const deleteAccount = async () => {
    const { error } = await supabase.rpc("delete_my_account");
    if (error) return { ok: false, error: friendlyError(error) };
    await logout();
    return { ok: true };
  };

  /* ───────── Mavzu va ovoz ───────── */
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const toggleSound = () => setSound((s) => !s);

  /* ───────── Fanlar va savollar ───────── */
  const { lang } = useI18n();
  const rawCategories = ready ? data.categories : null;
  /**
   * Fanlar joriy tilda: name / description — tanlangan tildagi matn (tarjimasi bo'lmasa o'zbekchasi),
   * nameUz — bazaga yoziladigan o'zbekcha nom.
   */
  const categories = useMemo(
    () =>
      (rawCategories ?? []).map((c) => ({
        ...c,
        nameUz: c.name,
        name: localized(c, "name", lang),
        description: localized(c, "description", lang),
      })),
    [rawCategories, lang],
  );
  /** Savollar uch tilda keladi (question / questionRu / questionEn ...) — ko'rsatishda localizeQuestion() */
  const allQuestions = ready ? data.questions : EMPTY_LIST;
  /** Oddiy testlar, o'yinlar, kunlik test va statistikalar uchun — olimpiada savollarisiz */
  const questions = useMemo(() => allQuestions.filter((q) => !q.olympiad), [allQuestions]);
  /** Olimpiada savollari (005_olimpiada.sql) — faqat "Olimpiada" bo'limida */
  const olympiadQuestions = useMemo(() => allQuestions.filter((q) => q.olympiad), [allQuestions]);
  const leaderboard = ready ? data.leaderboard : [];

  /** Fan identifikatori bo'yicha fan ma'lumoti */
  const getCategory = (id) => categories.find((c) => c.id === id);

  /**
   * Test yoki natija nomi joriy tilda: "Fizika, 8-sinf", "Kunlik test", "Aralash test".
   * row — { category, grade, categoryName } (natija, faol test yoki reyting qatori).
   * Fan o'chirilgan bo'lsa — saqlangan nom.
   */
  const categoryLabel = (row) => {
    const id = row?.category;
    if (id === "daily") return t("Kunlik test");
    if (id === "review") return t("Xatolar ustida ishlash");
    const subject = olympiadSubject(id);
    if (subject) {
      const subjectName = getCategory(subject)?.name;
      return subjectName ? t("Olimpiada: {name}", { name: subjectName }) : (row?.categoryName ?? id);
    }
    const name = id === MIXED ? t("Aralash test") : getCategory(id)?.name;
    return name ? withGrade(name, row.grade ?? null) : (row?.categoryName ?? id ?? "");
  };

  /** Reytingni serverdan qayta olish (boshqalarning yangi natijalarini ko'rish uchun) */
  const refreshResults = async () => {
    if (!ready) return;
    try {
      const fresh = await fetchResults(supabase);
      patchData(() => ({ leaderboard: fresh }));
    } catch (err) {
      console.error("Reytingni yangilab bo'lmadi:", friendlyError(err));
    }
  };

  /* ───────── Xatolar ustida ishlash ───────── */

  /** Joriy foydalanuvchining xato javob bergan savollari (bazada hali mavjudlari) */
  const mistakeIds = ready ? data.mistakeIds : [];
  const mistakes = questions.filter((q) => mistakeIds.includes(q.id));

  /**
   * Test javoblari asosida xatolar ro'yxatini yangilash:
   * xato javob — ro'yxatga qo'shiladi, to'g'ri javob — ro'yxatdan chiqariladi.
   */
  const updateMistakes = async (answers) => {
    if (!ready) return;
    const wrong = [...new Set(answers.filter((a) => a.questionId && !a.isCorrect).map((a) => a.questionId))];
    const right = [...new Set(answers.filter((a) => a.questionId && a.isCorrect).map((a) => a.questionId))];

    patchData((d) => {
      const set = new Set(d.mistakeIds);
      wrong.forEach((id) => set.add(id));
      right.forEach((id) => set.delete(id));
      return { mistakeIds: [...set] };
    });

    const requests = [];
    if (wrong.length) {
      requests.push(
        supabase
          .from("mistakes")
          .upsert(wrong.map((id) => ({ question_id: id })), { onConflict: "user_id,question_id", ignoreDuplicates: true }),
      );
    }
    if (right.length) requests.push(supabase.from("mistakes").delete().eq("user_id", userId).in("question_id", right));
    for (const { error } of await Promise.all(requests)) {
      if (error) console.error("Xatolar ro'yxatini saqlab bo'lmadi:", friendlyError(error));
    }
  };

  /* ───────── Test ───────── */

  /**
   * Yangi test boshlash.
   *  - "category" — bitta fan; "mixed" — barcha fanlardan aralash (category = "mixed")
   *  - "daily"    — kunlik test (hamma uchun bir xil 10 ta savol)
   *  - "review"   — xatolar ustida ishlash (reytingga qo'shilmaydi)
   *  - "olympiad" — olimpiada: bitta fanning olimpiada savollari, har biriga 60 soniya
   * seed — testni aynan takrorlash uchun (do'stni chaqirish havolasi);
   * challenge — chaqiruvchining natijasi (natija sahifasida solishtiriladi).
   * @returns {boolean} test tuzildimi (savollar yetarlimi)
   */
  const startQuiz = ({
    mode = "category",
    category,
    difficulty = "easy",
    count = quizLength,
    seed = randomSeed(),
    challenge = null,
    grade = null,
  }) => {
    if (mode === OLYMPIAD) {
      const subject = olympiadSubject(category) ?? category;
      const list = buildQuiz(olympiadQuestions, { category: subject, difficulty: "hard", count: OLYMPIAD_LENGTH, seed });
      if (list.length === 0) return false;
      setActiveQuiz({
        mode: OLYMPIAD,
        category: olympiadCategory(subject),
        // Bazaga yoziladigan nom — o'zbekcha (ekranda categoryLabel() joriy tilda)
        categoryName: `Olimpiada: ${getCategory(subject)?.nameUz ?? subject}`,
        difficulty: "hard",
        grade: null,
        questionTime: OLYMPIAD_TIME,
        seed: null,
        fingerprint: null,
        challenge: null,
        questions: list,
        status: "active",
        startedAt: Date.now(),
      });
      return true;
    }

    const isDaily = mode === "daily";
    const isReview = mode === "review";
    const isMixed = !isDaily && !isReview && (mode === "mixed" || category === MIXED);
    const topic = isMixed ? MIXED : category;
    // Sinf faqat fan va aralash testlarda (kunlik test va xatolar — barcha savollardan)
    const quizGrade = isDaily || isReview ? null : parseGrade(grade);

    const list = isDaily
      ? buildDailyQuiz(questions)
      : isReview
        ? shuffle(mistakes).slice(0, count).map((q) => prepareQuestion(q))
        : buildQuiz(questions, { category: topic, difficulty, count, seed, grade: quizGrade });

    if (list.length === 0) return false;

    const replayable = !isDaily && !isReview; // shu testga do'stni chaqirish mumkinmi
    // Bazaga yoziladigan nom — o'zbekcha (ekranda categoryLabel() joriy tilda ko'rsatadi)
    const baseName = isMixed ? "Aralash test" : (getCategory(category)?.nameUz ?? category);
    setActiveQuiz({
      mode: isDaily ? "daily" : isReview ? "review" : isMixed ? "mixed" : "category",
      category: isDaily ? "daily" : isReview ? "review" : topic,
      categoryName: isDaily
        ? "Kunlik test"
        : isReview
          ? "Xatolar ustida ishlash"
          : quizGrade
            ? `${baseName}, ${quizGrade}-sinf`
            : baseName,
      difficulty: isDaily || isReview ? "mixed" : difficulty,
      grade: quizGrade,
      seed: replayable ? seed : null,
      fingerprint: replayable ? poolFingerprint(questionPool(questions, topic, quizGrade)) : null,
      challenge,
      questions: list,
      status: "active", // "active" | "done" | "exited"
      startedAt: Date.now(),
    });
    return true;
  };

  /**
   * Savoldagi xato haqida adminga xabar berish.
   * @param {{questionId: string, reason: string, comment?: string}} report
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const reportQuestion = async ({ questionId, reason, comment = "" }) => {
    const { error } = await supabase
      .from("question_reports")
      .insert({ question_id: questionId, reason, comment: comment.trim() || null });
    if (error) {
      if (error.code === "23505") return { ok: false, error: t("Bu savol haqida xabaringiz allaqachon adminga yuborilgan") };
      return { ok: false, error: friendlyError(error) };
    }
    return { ok: true };
  };

  /**
   * Testni yakunlash yoki to'xtatish.
   * Test o'chirilmaydi, faqat holati belgilanadi: "done" (yakunlandi) yoki "exited" (chiqildi).
   * Shunda /quiz sahifasi uni qayta boshlamaydi va to'g'ri sahifaga yo'naltiriladi.
   */
  const endQuiz = (status) => setActiveQuiz((q) => (q ? { ...q, status } : q));

  /* ───────── Reyting ───────── */

  /**
   * Natijani Supabase'ga saqlash. Natija darhol reytingda ko'rinadi,
   * saqlash holati lastResult.saveStatus da: "saving" → "saved" | "error".
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  const saveResult = async (result) => {
    const setStatus = (saveStatus, saveError = "") =>
      setLastResult((r) => (r?.id === result.id ? { ...r, saveStatus, saveError } : r));

    setStatus("saving");
    patchData((d) => ({
      leaderboard: [
        {
          id: result.id,
          userId,
          name: result.name,
          username: result.username,
          category: result.category,
          categoryName: result.categoryName,
          difficulty: result.difficulty,
          score: result.score,
          correct: result.correct,
          total: result.total,
          percent: result.percent,
          maxStreak: result.maxStreak,
          avgTime: result.avgTime,
          grade: result.grade ?? null,
          date: result.date,
          day: todayKey(new Date(result.date)),
        },
        ...d.leaderboard.filter((r) => r.id !== result.id),
      ],
    }));

    const row = {
      id: result.id,
      category: result.category,
      category_name: result.categoryName,
      difficulty: result.difficulty,
      score: result.score,
      correct: result.correct,
      total: result.total,
      percent: result.percent,
      max_streak: result.maxStreak,
      avg_time: result.avgTime,
    };
    // "grade" ustuni 003_sinflar_va_oyinlar.sql bilan qo'shiladi — faqat sinf testida yuboriladi
    if (result.grade != null) row.grade = result.grade;
    const { error } = await supabase.from("results").insert(row);

    // 23505 — bu natija avval saqlangan (masalan, qayta urinishda)
    if (error && error.code !== "23505") {
      patchData((d) => ({ leaderboard: d.leaderboard.filter((r) => r.id !== result.id) }));
      setStatus("error", friendlyError(error));
      return { ok: false, error: friendlyError(error) };
    }
    setStatus("saved");
    return { ok: true };
  };

  const value = {
    // holat
    authReady,
    isAuthenticated: Boolean(session),
    recoveryMode,
    linkError: authLinkError,
    dataStatus,
    dataError: dataStatus === "error" ? data.error : "",
    reload,
    // ma'lumotlar
    categories,
    questions,
    olympiadQuestions,
    leaderboard,
    user,
    account,
    theme,
    sound,
    quizLength,
    grade,
    mistakes,
    activeQuiz,
    lastResult,
    getCategory,
    categoryLabel,
    // amallar
    register,
    login,
    logout,
    updateName,
    changePassword,
    requestPasswordReset,
    setNewPassword,
    deleteAccount,
    toggleTheme,
    toggleSound,
    setQuizLength,
    setGrade,
    reportQuestion,
    updateMistakes,
    startQuiz,
    endQuiz,
    setLastResult,
    saveResult,
    refreshResults,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

/** Kontekstdan foydalanish uchun qulay hook */
// eslint-disable-next-line react-refresh/only-export-components
export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuiz faqat QuizProvider ichida ishlatilishi mumkin");
  return ctx;
}
