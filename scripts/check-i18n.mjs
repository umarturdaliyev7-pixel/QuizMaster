/**
 * Tarjimalarni tekshirish: npm run check:i18n
 *
 *  1. Koddagi barcha t("...") va tk("...") kalitlari ruscha va inglizcha lug'atlarda bormi.
 *  2. {n} kabi joylar tarjimada ham bormi (funksiya tarjimalar namunaviy qiymat bilan chaqirib ko'riladi).
 *  3. Lug'atda ishlatilmayotgan (eskirgan) kalitlar.
 *  4. Tarjimaga o'ralmagan matnlar: JSX ichidagi oddiy matn va aria-label/title/placeholder/alt qiymatlari.
 *
 * Xato bo'lsa, chiqish kodi 1.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(jsx?|mjs)$/.test(name)) files.push(full);
  }
})(src);

// Lug'atlar: har til uchun sayt + admin panel
const load = async (...parts) => (await import(pathToFileURL(join(src, ...parts)))).default;
const LANGS = ["ru", "en"];
const dicts = {};
for (const lang of LANGS) dicts[lang] = { ...(await load("i18n", `${lang}.js`)), ...(await load("admin", "i18n", `${lang}.js`)) };

const isDictFile = (f) => /[\\/]i18n[\\/]/.test(f);
const KEY_RE = /\b(?:t|tk)\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\$]|\\.)*`)/g;
const used = new Map(); // kalit → birinchi uchragan joy
const problems = [];

for (const file of files) {
  if (isDictFile(file)) continue;
  const code = readFileSync(file, "utf8");
  const rel = relative(root, file);
  for (const m of code.matchAll(KEY_RE)) {
    const key = new Function(`return ${m[1]}`)();
    const line = code.slice(0, m.index).split("\n").length;
    if (!used.has(key)) used.set(key, `${rel}:${line}`);
  }

  // Tarjimaga o'ralmagan matnlar (izohlar va satrlar ichidagi "<" belgilaridan adashmaslik uchun oddiy tekshiruv)
  const lines = code.split("\n");
  lines.forEach((text, i) => {
    const trimmed = text.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
    // JSX matni: >Matn< yoki qatorning o'zida turgan matn (teglar orasida)
    const jsxText = [...text.matchAll(/>([^<>{}]*[A-Za-zА-Яа-я'ʻ][^<>{}]*)</g)].map((x) => x[1].trim()).filter(Boolean);
    // placeholder="aziz@gmail.com" kabi namunalar (bo'sh joysiz) tarjima talab qilmaydi
    const attr = [...text.matchAll(/\b(aria-label|title|placeholder|alt)="([^"]*[A-Za-z][^"]*)"/g)]
      .filter((x) => !(x[1] === "placeholder" && /^[\w.@+-]+$/.test(x[2])))
      .map((x) => `${x[1]}="${x[2]}"`);
    const bare = /\.jsx$/.test(file) && /^[A-ZА-Я][^<>{}=;()]*[a-zа-я.!?:]$/.test(trimmed) && !/^(import|export|return|const|let|if|else)\b/.test(trimmed) && !trimmed.includes("=>")
      ? [trimmed]
      : [];
    for (const s of [...jsxText, ...bare]) {
      if (/^(QuizMaster|XP|IT|UZ|RU|CSV|Supabase|@|×|·|—|%|\d)/.test(s) && s.length < 14) continue;
      if (/^[\d\s.,:%+−×/()-]*$/.test(s)) continue;
      // JS kodi (taqqoslash, shart) — JSX matni emas
      if (/[=&|"`]|\w\.\w|^[:?]|[?:]$/.test(s)) continue;
      problems.push(`O'ralmagan matn  ${rel}:${i + 1}  ${s.slice(0, 80)}`);
    }
    for (const a of attr) problems.push(`O'ralmagan atribut  ${rel}:${i + 1}  ${a}`);
  });
}

const placeholdersOf = (text) => new Set(text.match(/\{\w+\}/g) ?? []);
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
let failed = problems.length > 0;
const summary = [];

for (const lang of LANGS) {
  const dict = dicts[lang];
  const missing = [...used].filter(([k]) => !(k in dict));
  const placeholders = [...used].filter(([k]) => {
    const entry = dict[k];
    if (typeof entry === "string") return !sameSet(placeholdersOf(k), placeholdersOf(entry));
    if (typeof entry !== "function") return false;
    // Funksiya (ko'plik): kalitdagi har joyga son berib chaqiramiz — "undefined", "NaN" yoki {…} qolmasin
    const vars = Object.fromEntries([...placeholdersOf(k)].map((x) => [x.slice(1, -1), 2]));
    const out = String(entry(vars));
    return /undefined|NaN|\{\w+\}/.test(out);
  });
  const unused = Object.keys(dict).filter((k) => !used.has(k));

  const tag = lang.toUpperCase();
  for (const [k, where] of missing) console.log(`[${tag}] Tarjima yo'q  ${where}  ${JSON.stringify(k)}`);
  for (const [k, where] of placeholders) console.log(`[${tag}] {...} mos emas  ${where}  ${JSON.stringify(k)}`);
  if (unused.length) console.log(`\n[${tag}] Ishlatilmayotgan kalitlar (${unused.length}):\n  ${unused.slice(0, 40).map((k) => JSON.stringify(k)).join("\n  ")}`);
  summary.push(`${tag}: lug'atda ${Object.keys(dict).length}, tarjimasi yo'q ${missing.length}, {…} mos emas ${placeholders.length}, ishlatilmayotgan ${unused.length}`);
  if (missing.length || placeholders.length) failed = true;
}
for (const p of problems) console.log(p);

console.log(`\nKalitlar: ${used.size}. ${summary.join("; ")}. O'ralmagan: ${problems.length}`);
process.exit(failed ? 1 : 0);
