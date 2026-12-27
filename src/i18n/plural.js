/** Ko'plik shakllari: ruscha (ruPlural, ruCount) va inglizcha (enCount). Lug'atlar ham, i18n/index.js ham shu yerdan oladi */

/** ruPlural(5, "вопрос", "вопроса", "вопросов") → "вопросов" */
export function ruPlural(n, one, few, many) {
  const abs = Math.abs(Number(n)) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

/** Lug'at uchun: ruCount("вопрос", "вопроса", "вопросов") → ({ n }) => "5 вопросов" */
export const ruCount = (one, few, many, name = "n") => (vars) => `${vars[name]} ${ruPlural(vars[name], one, few, many)}`;

/** Inglizcha: enCount("question", "questions") → ({ n }) => "1 question" / "5 questions" */
export const enCount = (one, many, name = "n") => (vars) => `${vars[name]} ${Number(vars[name]) === 1 ? one : many}`;
