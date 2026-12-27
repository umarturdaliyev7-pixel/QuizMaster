/**
 * "Do'stni chaqirish" havolasi.
 *
 * Havolada test sozlamalari (fan, daraja, savollar soni, seed) va chaqiruvchining natijasi
 * saqlanadi. Seed tufayli do'st aynan shu savollarni aynan shu tartibda oladi.
 * Server kerak emas: hammasi URL ichida (base64url ko'rinishidagi JSON).
 *
 * Eslatma: natija havolaning o'zida turadi, shuning uchun bu do'stona bellashuv —
 * rasmiy reyting baribir serverdagi natijalardan tuziladi.
 */
import { MIXED, parseGrade } from "./quizUtils";

const VERSION = 1;
const DIFFICULTIES = ["easy", "medium", "hard"];

/** Matn → base64url (UTF-8, ismlarda kirill/o'zbek harflari bo'lishi mumkin) */
function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** base64url → matn */
function fromBase64Url(code) {
  const base64 = code.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

/** Butun son va chegaralar ichidami */
const intIn = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

/**
 * Chaqiruv havolasi uchun kod.
 * @param {{category: string, difficulty: string, grade?: number|null, count: number, seed: number,
 *          fingerprint: number, name: string, score: number, correct: number, total: number}} data
 */
export function encodeChallenge({ category, difficulty, grade = null, count, seed, fingerprint, name, score, correct, total }) {
  const payload = { v: VERSION, c: category, d: difficulty, n: count, s: seed, f: fingerprint, u: name, p: score, k: correct, t: total };
  // Sinf testi bo'lsa — sinf ham (eski havolalarda "g" bo'lmaydi)
  if (parseGrade(grade)) payload.g = parseGrade(grade);
  return toBase64Url(JSON.stringify(payload));
}

/** To'liq havola */
export const challengeUrl = (data) => `${window.location.origin}/challenge/${encodeChallenge(data)}`;

/**
 * Havoladagi kodni o'qish. Kod buzilgan yoki eskirgan bo'lsa — null.
 * @returns {{category, difficulty, grade, count, seed, fingerprint, name, score, correct, total} | null}
 */
export function decodeChallenge(code) {
  try {
    const x = JSON.parse(fromBase64Url(String(code ?? "")));
    if (x?.v !== VERSION) return null;
    const valid =
      typeof x.c === "string" &&
      (x.c === MIXED || /^[a-z0-9-]{2,40}$/.test(x.c)) &&
      DIFFICULTIES.includes(x.d) &&
      intIn(x.n, 1, 50) &&
      intIn(x.s, 0, 2 ** 31) &&
      intIn(x.f, 0, 2 ** 31) &&
      typeof x.u === "string" &&
      x.u.trim().length > 0 &&
      intIn(x.p, 0, 1000) &&
      intIn(x.t, 1, 50) &&
      intIn(x.k, 0, x.t) &&
      (x.g === undefined || parseGrade(x.g) !== null);
    if (!valid) return null;
    return {
      category: x.c,
      difficulty: x.d,
      grade: x.g === undefined ? null : x.g,
      count: x.n,
      seed: x.s,
      fingerprint: x.f,
      name: x.u.trim().slice(0, 30),
      score: x.p,
      correct: x.k,
      total: x.t,
    };
  } catch {
    return null;
  }
}
