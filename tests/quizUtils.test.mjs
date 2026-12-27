import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  MIXED,
  POINTS,
  QUESTION_TIME,
  buildDailyQuiz,
  buildQuiz,
  calcPoints,
  getLevel,
  hashString,
  localizeQuestion,
  olympiadCategory,
  olympiadSubject,
  parseGrade,
  poolFingerprint,
  prepareQuestion,
  questionPool,
  seededRandom,
  shuffle,
  todayKey,
} from "../src/utils/quizUtils.js";

/** Sinov savollari: 2 fan, 3 daraja, ba'zilari sinfli */
const questions = [];
for (const category of ["math", "history"]) {
  for (const difficulty of ["easy", "medium", "hard"]) {
    for (let i = 0; i < 6; i++) {
      questions.push({
        id: `${category}-${difficulty}-${i}`,
        category,
        difficulty,
        grade: i < 2 ? 7 : null,
        question: `${category} ${difficulty} ${i}`,
        options: ["to'g'ri", "xato 1", "xato 2", "xato 3"],
        optionsRu: ["верно", "неверно 1", "неверно 2", "неверно 3"],
        // inglizchasi faqat bir qismida — tarjimasiz savollar ham aralash bo'ladi
        optionsEn: i % 2 ? null : ["right", "wrong 1", "wrong 2", "wrong 3"],
        questionEn: i % 2 ? null : `EN ${category} ${difficulty} ${i}`,
        answer: 0,
      });
    }
  }
}

describe("calcPoints", () => {
  test("xato javob — 0 ball", () => {
    assert.deepEqual(calcPoints(false, 20, 3), { base: 0, speedBonus: 0, streakBonus: 0, total: 0 });
  });

  test("tez to'g'ri javob — to'liq tezlik bonusi", () => {
    const p = calcPoints(true, QUESTION_TIME, 1);
    assert.equal(p.base, POINTS.correct);
    assert.equal(p.speedBonus, POINTS.maxSpeedBonus);
    assert.equal(p.total, POINTS.correct + POINTS.maxSpeedBonus);
  });

  test("vaqt tugay deganda — bonus yo'q", () => {
    assert.equal(calcPoints(true, 0, 1).speedBonus, 0);
  });

  test("+10 soniyadan keyin ham bonus maksimaldan oshmaydi", () => {
    assert.equal(calcPoints(true, QUESTION_TIME + 10, 1).speedBonus, POINTS.maxSpeedBonus);
  });

  test("har 3-ketma-ket to'g'ri javobda seriya bonusi", () => {
    assert.equal(calcPoints(true, 10, 2).streakBonus, 0);
    assert.equal(calcPoints(true, 10, 3).streakBonus, POINTS.streakBonus);
    assert.equal(calcPoints(true, 10, 6).streakBonus, POINTS.streakBonus);
  });

  test("olimpiada: 60 soniyalik savolda bonus 60 ga nisbatan", () => {
    assert.equal(calcPoints(true, 30, 1, 60).speedBonus, Math.round(0.5 * POINTS.maxSpeedBonus));
    assert.equal(calcPoints(true, 60, 1, 60).speedBonus, POINTS.maxSpeedBonus);
  });
});

describe("olimpiada kategoriyasi", () => {
  test("olympiadCategory va olympiadSubject bir-birini qaytaradi", () => {
    assert.equal(olympiadCategory("fizika"), "olympiad:fizika");
    assert.equal(olympiadSubject("olympiad:fizika"), "fizika");
  });

  test("oddiy fan olimpiada emas", () => {
    assert.equal(olympiadSubject("math"), null);
    assert.equal(olympiadSubject(MIXED), null);
    assert.equal(olympiadSubject(null), null);
  });
});

describe("tasodifiylik", () => {
  test("seededRandom bir xil seed bilan bir xil ketma-ketlik beradi", () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    for (let i = 0; i < 5; i++) assert.equal(a(), b());
  });

  test("seededRandom 0 va 1 oralig'ida", () => {
    const r = seededRandom(7);
    for (let i = 0; i < 100; i++) {
      const x = r();
      assert.ok(x >= 0 && x < 1);
    }
  });

  test("hashString barqaror va manfiy emas", () => {
    assert.equal(hashString("2026-12-27"), hashString("2026-12-27"));
    assert.notEqual(hashString("a"), hashString("b"));
    assert.ok(hashString("juda uzun matn ".repeat(50)) >= 0);
  });

  test("shuffle asl massivni o'zgartirmaydi va elementlarni yo'qotmaydi", () => {
    const list = [1, 2, 3, 4, 5, 6];
    const mixed = shuffle(list, seededRandom(1));
    assert.deepEqual(list, [1, 2, 3, 4, 5, 6]);
    assert.deepEqual([...mixed].sort(), list);
  });

  test("prepareQuestion to'g'ri javobni uchala tilda ham kuzatadi", () => {
    for (let seed = 0; seed < 20; seed++) {
      const q = prepareQuestion(questions[0], seededRandom(seed));
      assert.equal(q.options[q.answer], "to'g'ri");
      assert.equal(q.optionsRu[q.answer], "верно");
      assert.equal(q.optionsEn[q.answer], "right");
      assert.equal(prepareQuestion(questions[1], seededRandom(seed)).optionsEn, null, "tarjimasi yo'q — null");
    }
  });

  test("localizeQuestion: tanlangan til, tarjimasi bo'lmasa — o'zbekcha", () => {
    const q = { ...questions[0], questionRu: "Вопрос", explanation: "Izoh", explanationEn: "", explanationRu: "Пояснение" };
    const en = localizeQuestion(q, "en");
    assert.equal(en.question, "EN math easy 0");
    assert.deepEqual(en.options, q.optionsEn);
    assert.equal(en.explanation, "Izoh", "inglizcha izoh yo'q — o'zbekchasi");
    assert.equal(localizeQuestion(q, "ru").explanation, "Пояснение");
    assert.equal(localizeQuestion(questions[1], "en").question, questions[1].question);
    assert.equal(localizeQuestion(q, "uz"), q);
  });
});

describe("test tuzish", () => {
  test("questionPool fan va sinf bo'yicha filtrlaydi", () => {
    assert.equal(questionPool(questions, "math").length, 18);
    assert.equal(questionPool(questions, MIXED).length, 36);
    assert.equal(questionPool(questions, "math", 7).length, 6);
  });

  test("buildQuiz: kerakli son, kerakli fan, avval tanlangan daraja", () => {
    const quiz = buildQuiz(questions, { category: "math", difficulty: "hard", count: 5, seed: 3 });
    assert.equal(quiz.length, 5);
    assert.ok(quiz.every((q) => q.category === "math" && q.difficulty === "hard"));
  });

  test("buildQuiz: daraja savollari yetmasa, boshqasi bilan to'ldiradi", () => {
    const quiz = buildQuiz(questions, { category: "math", difficulty: "easy", count: 10, seed: 5 });
    assert.equal(quiz.length, 10);
    assert.equal(quiz.filter((q) => q.difficulty === "easy").length, 6);
    assert.equal(new Set(quiz.map((q) => q.id)).size, 10, "savollar takrorlanmaydi");
  });

  test("buildQuiz: bir xil seed — aynan bir xil test (do'stga havola)", () => {
    const a = buildQuiz(questions, { category: MIXED, difficulty: "medium", count: 8, seed: 99 });
    const b = buildQuiz([...questions].reverse(), { category: MIXED, difficulty: "medium", count: 8, seed: 99 });
    assert.deepEqual(a, b);
  });

  test("buildDailyQuiz: bir kunda bir xil, boshqa kunda boshqacha", () => {
    const today = buildDailyQuiz(questions, "2026-12-27").map((q) => q.id);
    assert.deepEqual(buildDailyQuiz(questions, "2026-12-27").map((q) => q.id), today);
    assert.notDeepEqual(buildDailyQuiz(questions, "2026-12-28").map((q) => q.id), today);
  });

  test("poolFingerprint tartibga bog'liq emas", () => {
    assert.equal(poolFingerprint(questions), poolFingerprint([...questions].reverse()));
    assert.notEqual(poolFingerprint(questions), poolFingerprint(questions.slice(1)));
  });
});

describe("yordamchilar", () => {
  test("parseGrade faqat 5–11 ni qabul qiladi", () => {
    assert.equal(parseGrade("8"), 8);
    assert.equal(parseGrade(11), 11);
    assert.equal(parseGrade("4"), null);
    assert.equal(parseGrade(""), null);
    assert.equal(parseGrade("7.5"), null);
  });

  test("todayKey: YYYY-MM-DD", () => {
    assert.equal(todayKey(new Date(2026, 0, 5)), "2026-01-05");
  });

  test("getLevel: har 200 XP — yangi daraja", () => {
    const board = [
      { username: "ali", score: 150 },
      { username: "ali", score: 100 },
      { username: "vali", score: 999 },
    ];
    assert.deepEqual(getLevel(board, "ali"), { xp: 250, level: 2, current: 50, percent: 25 });
    assert.deepEqual(getLevel(board, "yoq"), { xp: 0, level: 1, current: 0, percent: 0 });
  });
});
