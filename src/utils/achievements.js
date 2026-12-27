/**
 * Foydalanuvchi statistikasi, kunlik seriya va yutuqlar (nishonlar).
 * Hammasi reyting yozuvlaridan hisoblanadi — alohida saqlash shart emas.
 */
import { tk } from "../i18n";
import { MIXED, olympiadSubject, todayKey } from "./quizUtils";

/** Ketma-ket kunlar soni: bugun yoki kecha tugagan uzluksiz seriya */
export function dayStreak(days, today = new Date()) {
  const set = new Set(days);
  const cursor = new Date(today);
  // Bugun hali o'ynalmagan bo'lsa, seriya kechadan hisoblanadi (hali uzilmagan)
  if (!set.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(todayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/**
 * Bitta foydalanuvchining natijalaridan statistika.
 * @param {object[]} rows  shu foydalanuvchining reyting yozuvlari
 */
export function computeStats(rows) {
  const tests = rows.length;
  const sum = (fn) => rows.reduce((s, r) => s + (fn(r) ?? 0), 0);
  // Faqat haqiqiy fanlar: kunlik va aralash testlar alohida fan hisoblanmaydi; olimpiada — o'sha fan ("olympiad:math" → "math")
  const categories = new Set(
    rows.filter((r) => r.category !== "daily" && r.category !== MIXED).map((r) => olympiadSubject(r.category) ?? r.category),
  );

  return {
    tests,
    xp: sum((r) => r.score),
    totalCorrect: sum((r) => r.correct),
    avgPercent: tests ? Math.round(sum((r) => r.percent) / tests) : 0,
    bestScore: tests ? Math.max(...rows.map((r) => r.score)) : 0,
    perfect: rows.filter((r) => r.percent === 100).length,
    maxStreak: tests ? Math.max(...rows.map((r) => r.maxStreak ?? 0)) : 0,
    fastest: rows.some((r) => r.avgTime != null) ? Math.min(...rows.filter((r) => r.avgTime != null).map((r) => r.avgTime)) : null,
    dailyCount: rows.filter((r) => r.category === "daily").length,
    hardCount: rows.filter((r) => r.difficulty === "hard" && r.percent >= 70).length,
    categories,
    dayStreak: dayStreak(rows.map((r) => r.day)),
  };
}

/**
 * Yutuqlar ro'yxati.
 * value(stats) — joriy qiymat, target — kerakli qiymat.
 * icon — lucide ikonka kaliti (AchievementIcon komponentida), color — pastel rang.
 */
export const ACHIEVEMENTS = [
  { id: "first", title: tk("Birinchi qadam"), text: tk("Birinchi testni yakunlang"), icon: "footprints", color: "bg-mint", target: 1, value: (s) => s.tests },
  { id: "marathon", title: tk("Marafonchi"), text: tk("10 ta test ishlang"), icon: "medal", color: "bg-lilac", target: 10, value: (s) => s.tests },
  { id: "perfect", title: tk("Mukammal"), text: tk("Testni 100% natija bilan yakunlang"), icon: "crown", color: "bg-sun", target: 1, value: (s) => s.perfect },
  { id: "streak", title: tk("Olovli seriya"), text: tk("Bitta testda 5 ta ketma-ket to'g'ri javob"), icon: "flame", color: "bg-peach", target: 5, value: (s) => s.maxStreak },
  { id: "fast", title: tk("Chaqmoq"), text: tk("O'rtacha 5 soniyadan tez javob bering"), icon: "zap", color: "bg-sky", target: 1, value: (s) => (s.fastest != null && s.fastest <= 5 ? 1 : 0) },
  { id: "scholar", title: tk("Bilimdon"), text: tk("5 xil fandan test ishlang"), icon: "graduation", color: "bg-lilac", target: 5, value: (s) => s.categories.size },
  { id: "habit", title: tk("Kundalik odat"), text: tk("3 kun ketma-ket test ishlang"), icon: "calendar", color: "bg-mint", target: 3, value: (s) => s.dayStreak },
  { id: "daily", title: tk("Kun qahramoni"), text: tk("5 ta kunlik test ishlang"), icon: "sun", color: "bg-sun", target: 5, value: (s) => s.dailyCount },
  { id: "hard", title: tk("Qiyinchilik yo'q"), text: tk("Qiyin darajada 70% dan yuqori natija"), icon: "mountain", color: "bg-peach", target: 1, value: (s) => s.hardCount },
  { id: "xp", title: tk("Ball ovchisi"), text: tk("1000 XP to'plang"), icon: "star", color: "bg-sky", target: 1000, value: (s) => s.xp },
];

/** Har bir yutuq uchun holat: ochilganmi va qancha qolgan */
export function getAchievements(stats) {
  return ACHIEVEMENTS.map((a) => {
    const value = Math.min(a.value(stats), a.target);
    return { ...a, current: value, unlocked: value >= a.target, percent: Math.round((value / a.target) * 100) };
  });
}
