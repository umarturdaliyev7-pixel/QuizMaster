import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  MEMORY_PAIRS,
  MEMORY_SETS,
  MAX_LEVEL,
  SECONDS_PER_STATEMENT,
  TF_LENGTHS,
  localizeStatement,
  makeMemoryDeck,
  makeProblem,
  makeStatements,
  memoryScore,
  speedPoints,
  trueFalseTime,
} from "../src/games/gameData.js";
import { GAMES, getGame, getGameById } from "../src/services/games.js";

describe("Tezkor hisob", () => {
  test("har darajada 4 ta turli variant, biri — to'g'ri javob", () => {
    for (let level = 1; level <= MAX_LEVEL; level++) {
      for (let i = 0; i < 200; i++) {
        const p = makeProblem(level);
        assert.equal(p.options.length, 4);
        assert.equal(new Set(p.options).size, 4, `takroriy variant: ${p.text} ${p.options}`);
        assert.ok(p.options.includes(p.answer));
        assert.ok(p.options.every((n) => Number.isInteger(n) && n >= 0));
      }
    }
  });

  test("misol javobi to'g'ri hisoblangan", () => {
    const evaluate = (text) => {
      const expr = text.replace(/×/g, "*").replace(/−/g, "-").replace(/:/g, "/");
      return Function(`"use strict"; return (${expr});`)();
    };
    for (let level = 1; level <= MAX_LEVEL; level++) {
      for (let i = 0; i < 100; i++) {
        const p = makeProblem(level);
        assert.equal(evaluate(p.text), p.answer, p.text);
      }
    }
  });

  test("ball: daraja × 10, har 5-seriyada +25", () => {
    assert.equal(speedPoints(1, 1), 10);
    assert.equal(speedPoints(3, 4), 30);
    assert.equal(speedPoints(3, 5), 55);
  });
});

describe("Rost yoki yolg'on", () => {
  test("10 / 15 / 20 savol, har biriga 6 soniya", () => {
    assert.deepEqual(TF_LENGTHS, [10, 15, 20]);
    assert.equal(SECONDS_PER_STATEMENT, 6);
    assert.equal(trueFalseTime(10), 60_000);
    assert.equal(trueFalseTime(20), 120_000);
  });

  const bank = Array.from({ length: 40 }, (_, i) => ({
    id: `q${i}`,
    question: `Savol ${i}`,
    options: ["A", "B", "C", "D"].map((l) => `${l}${i}`),
    questionRu: `Вопрос ${i}`,
    optionsRu: ["А", "Б", "В", "Г"].map((l) => `${l}${i}`),
    questionEn: `Question ${i}`,
    optionsEn: ["a", "b", "c", "d"].map((l) => `${l}${i}`),
    answer: i % 4,
  }));

  test("da'vo rost bo'lsa, ko'rsatilgan javob to'g'ri javobga teng", () => {
    for (const st of makeStatements(bank)) {
      assert.equal(st.shown === st.correct, st.truth);
      assert.equal(st.shownRu === st.correctRu, st.truth, "ruscha ham mos");
      assert.equal(st.shownEn === st.correctEn, st.truth, "inglizcha ham mos");
    }
  });

  test("ruscha ko'rinish", () => {
    const [st] = makeStatements(bank.slice(0, 1));
    const ru = localizeStatement(st, "ru");
    assert.equal(ru.question, "Вопрос 0");
    assert.equal(localizeStatement(st, "uz").question, "Savol 0");
    assert.equal(localizeStatement(st, "en").question, "Question 0");
  });
});

describe("Juftini top", () => {
  test("har to'plamda 6 juft = 12 karta, har juft ikki tomonli", () => {
    for (const set of MEMORY_SETS) {
      const { cards } = makeMemoryDeck(set.id);
      assert.equal(cards.length, MEMORY_PAIRS * 2, set.id);
      for (let pair = 0; pair < MEMORY_PAIRS; pair++) {
        const sides = cards.filter((c) => c.pair === pair).map((c) => c.side).sort();
        assert.deepEqual(sides, ["a", "b"]);
      }
    }
  });

  test("ruscha va inglizcha juftlar o'zbekchasi bilan bir xil sonda", () => {
    for (const set of MEMORY_SETS.filter((s) => s.pairs)) {
      if (set.pairsRu) assert.equal(set.pairsRu.length, set.pairs.length, `${set.id} ru`);
      if (set.pairsEn) assert.equal(set.pairsEn.length, set.pairs.length, `${set.id} en`);
    }
  });

  test("har kartaning inglizcha matni bor", () => {
    for (const set of MEMORY_SETS) {
      for (const card of makeMemoryDeck(set.id).cards) assert.ok(card.textEn, `${set.id}: ${card.text}`);
    }
  });

  test("ball: mukammal o'yin 1000 ga yaqin, eng kami 50", () => {
    assert.equal(memoryScore(MEMORY_PAIRS, 0), 1000);
    assert.equal(memoryScore(MEMORY_PAIRS + 2, 10), 1000 - 60 - 30);
    assert.equal(memoryScore(100, 600), 50);
  });
});

describe("O'yinlar ro'yxati", () => {
  test("bazadagi nomlar (game_scores check) bilan mos", () => {
    assert.deepEqual(GAMES.map((g) => g.id).sort(), ["memory", "speed_math", "true_false"]);
  });

  test("slug va id bo'yicha topiladi", () => {
    for (const g of GAMES) {
      assert.equal(getGame(g.slug), g);
      assert.equal(getGameById(g.id), g);
    }
    assert.equal(getGame("yoq"), null);
  });
});
