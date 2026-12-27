import assert from "node:assert/strict";
import { after, describe, test } from "node:test";

// setLang() brauzerdagi <html lang> ni ham almashtiradi: Node'da kichik o'rinbosar yetarli
globalThis.document ??= { documentElement: {} };

const { getLang, langSuffix, localized, ruPlural, setLang, t } = await import("../src/i18n/index.js");
const { enCount } = await import("../src/i18n/plural.js");
const { displayLogin, loginToEmail, passwordStrength, validatePasswordChange, validateRegister } = await import(
  "../src/utils/auth.js"
);
const { canReloadOnce, isChunkError, reloadOnce } = await import("../src/utils/chunkReload.js");

describe("Tarjima", () => {
  after(() => setLang("uz"));

  test("o'zbekcha — kalitning o'zi, {…} joylari to'ldiriladi", () => {
    assert.equal(getLang(), "uz");
    assert.equal(t("Savol {i} / {n}", { i: 3, n: 10 }), "Savol 3 / 10");
  });

  test("ruscha — lug'atdan, ko'plik shakli bilan", () => {
    setLang("ru");
    assert.equal(t("Bosh sahifa"), "Главная");
    assert.equal(t("{sec} soniyada {n} ta to'g'ri javob", { sec: 60, n: 21 }), "21 правильный ответ за 60 секунд");
    assert.equal(t("{sec} soniyada {n} ta to'g'ri javob", { sec: 60, n: 15 }), "15 правильных ответов за 60 секунд");
  });

  test("inglizcha — lug'atdan, birlik/ko'plik bilan", () => {
    setLang("en");
    assert.equal(getLang(), "en");
    assert.equal(t("Bosh sahifa"), "Home");
    assert.equal(t("Savol {i} / {n}", { i: 3, n: 10 }), "Question 3 / 10");
    assert.equal(t("{sec} soniyada {n} ta to'g'ri javob", { sec: 60, n: 1 }), "1 correct answer in 60 seconds");
    assert.equal(t("{sec} soniyada {n} ta to'g'ri javob", { sec: 60, n: 15 }), "15 correct answers in 60 seconds");
  });

  test("enCount: 1 — birlik, qolgani ko'plik", () => {
    const f = enCount("question", "questions");
    assert.deepEqual([0, 1, 2, 21].map((n) => f({ n })), ["0 questions", "1 question", "2 questions", "21 questions"]);
  });

  test("noma'lum tilga o'tib bo'lmaydi", () => {
    setLang("ru");
    setLang("de");
    assert.equal(getLang(), "ru");
  });

  test("lug'atda yo'q kalit o'zgarmay qaytadi", () => {
    setLang("ru");
    assert.equal(t("Bunday kalit yo'q {x}", { x: 1 }), "Bunday kalit yo'q 1");
  });

  test("ruPlural: 1 / 2–4 / 5+ / 11–14", () => {
    const f = (n) => ruPlural(n, "вопрос", "вопроса", "вопросов");
    assert.deepEqual([1, 2, 5, 11, 14, 21, 22, 25, 111].map(f), [
      "вопрос",
      "вопроса",
      "вопросов",
      "вопросов",
      "вопросов",
      "вопрос",
      "вопроса",
      "вопросов",
      "вопросов",
    ]);
  });

  test("localized: tarjimasi bo'lmasa — o'zbekchasi", () => {
    const c = { name: "Fizika", nameRu: "Физика", nameEn: "Physics" };
    assert.equal(localized(c, "name", "ru"), "Физика");
    assert.equal(localized(c, "name", "en"), "Physics");
    assert.equal(localized(c, "name", "uz"), "Fizika");
    assert.equal(localized({ name: "Fizika", nameEn: "" }, "name", "en"), "Fizika");
    assert.equal(localized({ name: "Fizika" }, "name", "ru"), "Fizika");
    assert.deepEqual(["uz", "ru", "en"].map(langSuffix), ["", "Ru", "En"]);
  });
});

describe("Kirish va ro'yxatdan o'tish", () => {
  test("admin logini texnik emailga aylanadi va qaytadi", () => {
    assert.equal(loginToEmail("  Admin01 "), "admin01@quizmaster.invalid");
    assert.equal(loginToEmail("ali@gmail.com"), "ali@gmail.com");
    assert.equal(displayLogin("admin01@quizmaster.invalid"), "admin01");
    assert.equal(displayLogin("ali@gmail.com"), "ali@gmail.com");
  });

  test("ro'yxatdan o'tish formasi", () => {
    const ok = { name: "Aziz", username: "aziz_01", email: "aziz@example.com", password: "secret1", confirm: "secret1" };
    assert.deepEqual(validateRegister(ok), {});
    const bad = validateRegister({ name: "A", username: "a b", email: "aziz@", password: "123", confirm: "321" });
    assert.deepEqual(Object.keys(bad).sort(), ["confirm", "email", "name", "password", "username"]);
  });

  test("yangi parol eskisidan farq qilishi kerak", () => {
    assert.ok(validatePasswordChange({ current: "abc123", next: "abc123", confirm: "abc123" }).next);
    assert.deepEqual(validatePasswordChange({ current: "abc123", next: "xyz789", confirm: "xyz789" }), {});
  });

  test("parol kuchi 0–3", () => {
    assert.equal(passwordStrength("abc"), 0);
    assert.equal(passwordStrength("abcdefgh"), 1);
    assert.equal(passwordStrength("Abcdefgh1!"), 3);
  });
});

describe("Sayt yangilanganda avtomatik qayta yuklash", () => {
  /** sessionStorage o'rnini bosuvchi xotira */
  const memoryStorage = () => {
    const data = new Map();
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
  };

  test("faqat eski fayl (chunk) yuklanmagan xatolarni taniydi", () => {
    assert.ok(isChunkError(new TypeError("Failed to fetch dynamically imported module: /assets/Games-abc.js")));
    assert.ok(isChunkError(new Error("Importing a module script failed.")));
    assert.ok(isChunkError(new Error("Unable to preload CSS for /assets/x.css")));
    assert.ok(!isChunkError(new Error("Cannot read properties of undefined")));
    assert.ok(!isChunkError(null));
  });

  test("30 soniya ichida faqat bir marta qayta yuklaydi (cheksiz aylanish bo'lmaydi)", () => {
    const storage = memoryStorage();
    let reloads = 0;
    const reload = () => reloads++;
    const start = Date.UTC(2026, 11, 27, 10, 0, 0);
    assert.equal(reloadOnce(storage, start, reload), true);
    assert.equal(reloadOnce(storage, start + 20_000, reload), false);
    assert.equal(reloadOnce(storage, start + 40_000, reload), true);
    assert.equal(reloads, 2);
  });

  test("canReloadOnce faqat tekshiradi, hech narsa yozmaydi", () => {
    const storage = memoryStorage();
    const start = Date.UTC(2026, 11, 27, 10, 0, 0);
    assert.equal(canReloadOnce(storage, start), true);
    assert.equal(canReloadOnce(storage, start), true);
    assert.equal(storage.getItem("qm_chunk_reload"), null);
  });

  test("sessionStorage ishlamasa — qayta yuklamaydi, xato ekrani chiqadi", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    let reloads = 0;
    assert.equal(reloadOnce(broken, 1_000, () => reloads++), false);
    assert.equal(reloadOnce(null, 1_000, () => reloads++), false);
    assert.equal(reloads, 0);
  });
});
