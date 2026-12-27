import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { categoryToRow, mapCategory, mapQuestion, questionToRow } from "../src/services/db.js";

const base = { category: "math", difficulty: "easy", question: "2 + 2 nechaga teng?", options: ["4", "3", "5", "22"], answer: 0 };

describe("Bazadagi qator ↔ ilova (uch til)", () => {
  test("tarjima ustunlari bo'lmasa (eski baza) — bo'sh qiymatlar", () => {
    const q = mapQuestion({ id: "q1", category_id: "math", difficulty: "easy", question: "Savol", options: ["a", "b", "c", "d"], answer: 1 });
    assert.equal(q.questionRu, "");
    assert.equal(q.questionEn, "");
    assert.equal(q.optionsEn, null);
    const c = mapCategory({ id: "math", name: "Matematika", description: "", icon: "calculator", color: "bg-lilac" });
    assert.equal(c.nameEn, "");
  });

  test("inglizcha ustunlar o'qiladi", () => {
    const q = mapQuestion({
      id: "q1",
      category_id: "math",
      question: "Savol",
      options: ["a", "b", "c", "d"],
      question_en: "Question",
      options_en: ["A", "B", "C", "D"],
      explanation_en: "Because",
    });
    assert.equal(q.questionEn, "Question");
    assert.deepEqual(q.optionsEn, ["A", "B", "C", "D"]);
    assert.equal(q.explanationEn, "Because");
  });

  test("tarjima yozilmagan savol saqlanganda *_en ustunlari yuborilmaydi (006 ishga tushirilmagan bazada ham ishlaydi)", () => {
    const row = questionToRow({ ...base, questionEn: "", optionsEn: null });
    assert.ok(!Object.keys(row).some((k) => k.endsWith("_en") || k.endsWith("_ru")));
    assert.ok(!Object.keys(categoryToRow({ name: "Fizika", description: "", icon: "atom", color: "bg-sun" })).some((k) => k.endsWith("_en")));
  });

  test("inglizcha tarjima yoziladi va kerak bo'lsa o'chiriladi", () => {
    const row = questionToRow({ ...base, questionEn: " What is 2 + 2? ", optionsEn: ["4", "3", "5", "22"], explanationEn: "" });
    assert.equal(row.question_en, "What is 2 + 2?");
    assert.deepEqual(row.options_en, ["4", "3", "5", "22"]);
    assert.equal(row.explanation_en, null);
    const cleared = questionToRow({ ...base, questionEn: "" }, { clearEn: true });
    assert.equal(cleared.question_en, null);
    assert.equal(cleared.options_en, null);
    assert.ok(!("question_ru" in cleared), "ruschasiga tegilmaydi");
    assert.equal(categoryToRow({ name: "Fizika", description: "", nameEn: "Physics", descriptionEn: "Motion" }).name_en, "Physics");
  });
});
