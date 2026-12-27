import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { prepareImport, templateCsv, validateQuestion } from "../src/admin/questionRules.js";
import { parseCsv, toCsv } from "../src/utils/csv.js";

const categories = [
  { id: "math", name: "Matematika", nameRu: "Математика" },
  { id: "history", name: "Tarix", nameRu: "История" },
];

const good = {
  category: "math",
  difficulty: "easy",
  question: "2 + 2 nechaga teng?",
  options: ["4", "3", "5", "22"],
  answer: 0,
  explanation: "",
  grade: null,
};

describe("CSV", () => {
  test("qo'shtirnoq ichidagi vergul va qator uzilishi", () => {
    const rows = parseCsv('a,b\r\n"1,5","ikki\nqator"\n');
    assert.deepEqual(rows, [["a", "b"], ["1,5", "ikki\nqator"]]);
  });

  test("nuqtali vergul ajratuvchisi avtomatik aniqlanadi (Excel)", () => {
    assert.deepEqual(parseCsv("fan;savol\nmath;Necha?"), [["fan", "savol"], ["math", "Necha?"]]);
  });

  test("BOM va bo'sh qatorlar tashlab yuboriladi", () => {
    assert.deepEqual(parseCsv("\uFEFFa,b\n\n,\n1,2"), [["a", "b"], ["1", "2"]]);
  });

  test("toCsv → parseCsv qiymatlarni o'zgartirmaydi", () => {
    const rows = [["savol", "izoh"], ['U "katta" dedi', "bir, ikki"], ["-5", "7"]];
    assert.deepEqual(parseCsv(toCsv(rows)), rows);
  });

  test("Excel formulasi sifatida bajarilmaydi", () => {
    assert.equal(toCsv([["=1+1", "@cmd", "-5"]]), "'=1+1,'@cmd,-5");
  });
});

describe("validateQuestion", () => {
  test("to'g'ri savol o'tadi", () => {
    assert.equal(validateQuestion(good), null);
  });

  test("bir xil variantlar rad etiladi", () => {
    assert.ok(validateQuestion({ ...good, options: ["4", "4", "5", "6"] }));
  });

  test("bo'sh variant rad etiladi", () => {
    assert.ok(validateQuestion({ ...good, options: ["4", "", "5", "6"] }));
  });

  test("noto'g'ri sinf va javob rad etiladi", () => {
    assert.ok(validateQuestion({ ...good, grade: 4 }));
    assert.ok(validateQuestion({ ...good, answer: 4 }));
  });

  test("boshlangan inglizcha tarjima ham to'liq bo'lishi kerak", () => {
    assert.ok(validateQuestion({ ...good, questionEn: "What is 2 + 2?", optionsEn: ["4", "3", "", ""] }));
    assert.ok(validateQuestion({ ...good, questionEn: "What is 2 + 2?", optionsEn: ["4", "4", "5", "22"] }));
    assert.equal(validateQuestion({ ...good, questionEn: "What is 2 + 2?", optionsEn: ["4", "3", "5", "22"] }), null);
  });

  test("boshlangan ruscha tarjima to'liq bo'lishi kerak", () => {
    assert.ok(validateQuestion({ ...good, questionRu: "Сколько будет 2 + 2?", optionsRu: ["4", "", "", ""] }));
    assert.equal(
      validateQuestion({ ...good, questionRu: "Сколько будет 2 + 2?", optionsRu: ["4", "3", "5", "22"], explanationRu: "" }),
      null,
    );
  });
});

describe("prepareImport", () => {
  test("namuna fayl xatosiz o'qiladi", () => {
    const result = prepareImport("namuna.csv", templateCsv(), categories, []);
    assert.equal(result.total, 2);
    assert.equal(result.errors.length, 0);
    assert.equal(result.valid.length, 2);
    const [first, second] = result.valid;
    assert.equal(first.grade, 5);
    assert.equal(first.questionRu, "Сколько будет 12 × 3?");
    assert.equal(first.questionEn, "What is 12 × 3?");
    assert.equal(first.optionsEn[first.answer], "36");
    assert.equal(second.questionEn, "", "ikkinchi qatorda inglizchasi yo'q");
    assert.equal(second.category, "history", "fan nomi (Tarix) id ga aylanadi");
    assert.equal(second.answer, 1);
    assert.equal(second.difficulty, "medium");
  });

  test("sarlavha nomlari, javob raqami va olimpiada belgisi", () => {
    const csv = [
      "fan,daraja,savol,A,B,C,D,javob,sinf,olimpiada",
      "Математика,qiyin,Eng kichik tub son qaysi?,1,2,3,4,2,7-sinf,ha",
    ].join("\n");
    const { valid, errors } = prepareImport("s.csv", csv, categories, []);
    assert.deepEqual(errors, []);
    assert.equal(valid[0].category, "math");
    assert.equal(valid[0].difficulty, "hard");
    assert.equal(valid[0].answer, 1);
    assert.equal(valid[0].grade, 7);
    assert.equal(valid[0].olympiad, true);
  });

  test("xatolar qator raqami bilan qaytadi", () => {
    const csv = ["fan,daraja,savol,A,B,C,D,javob", "biologiya,oson,Hujayra nima?,a,b,c,d,A", "math,oson,Qisqa,1,2,3,4,E"].join("\n");
    const { valid, errors } = prepareImport("s.csv", csv, categories, []);
    assert.equal(valid.length, 0);
    assert.deepEqual(errors.map((e) => e.line), [2, 3]);
  });

  test("takroriy savollar (bazada va fayl ichida) o'tkazib yuboriladi", () => {
    const csv = [
      "fan,daraja,savol,A,B,C,D,javob",
      "math,oson,2 + 2 nechaga teng?,4,3,5,22,A",
      "math,oson,3 + 3 nechaga teng?,6,5,7,33,A",
      "math,oson,3  +  3 NECHAGA teng?,6,5,7,33,A",
    ].join("\n");
    const { valid, duplicates } = prepareImport("s.csv", csv, categories, [good]);
    assert.equal(valid.length, 1);
    assert.equal(duplicates, 2);
  });

  test("JSON formati ham o'qiladi", () => {
    const json = JSON.stringify([{ ...good, question: "5 × 5 nechaga teng?", options: ["25", "10", "55", "20"], grade: 6 }]);
    const { valid, errors } = prepareImport("savollar.json", json, categories, []);
    assert.deepEqual(errors, []);
    assert.equal(valid[0].grade, 6);
  });
});
