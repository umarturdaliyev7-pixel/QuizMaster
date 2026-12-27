/**
 * O'yinlar uchun ma'lumotlar va generatorlar (sof funksiyalar).
 */
import { CONTENT_LANGS, langSuffix, tk } from "../i18n";
import { shuffle } from "../utils/quizUtils";

/* ───────── Tezkor hisob ───────── */

/** Necha to'g'ri javobdan keyin daraja oshadi va eng yuqori daraja */
export const LEVEL_EVERY = 5;
export const MAX_LEVEL = 6;

const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Darajaga mos misol: { text: "7 × 8", answer: 56 } */
function makeExpression(level) {
  switch (level) {
    case 1: {
      const a = rand(2, 20);
      const b = rand(2, 20);
      return { text: `${a} + ${b}`, answer: a + b };
    }
    case 2: {
      const a = rand(10, 50);
      const b = rand(1, a);
      return { text: `${a} − ${b}`, answer: a - b };
    }
    case 3: {
      const a = rand(2, 9);
      const b = rand(2, 9);
      return { text: `${a} × ${b}`, answer: a * b };
    }
    case 4: {
      const b = rand(2, 9);
      const q = rand(2, 10);
      return { text: `${b * q} : ${b}`, answer: q };
    }
    case 5: {
      const a = rand(10, 99);
      const b = rand(10, 99);
      return Math.random() < 0.5
        ? { text: `${a} + ${b}`, answer: a + b }
        : { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.max(a, b) - Math.min(a, b) };
    }
    default: {
      const kind = pick(["mul", "mixed", "div"]);
      if (kind === "mul") {
        const a = rand(11, 25);
        const b = rand(2, 9);
        return { text: `${a} × ${b}`, answer: a * b };
      }
      if (kind === "mixed") {
        const a = rand(2, 30);
        const b = rand(2, 9);
        const c = rand(2, 9);
        return { text: `${a} + ${b} × ${c}`, answer: a + b * c };
      }
      const b = rand(3, 12);
      const q = rand(6, 15);
      return { text: `${b * q} : ${b}`, answer: q };
    }
  }
}

/** Misol va 4 ta variant (biri to'g'ri, qolganlari unga yaqin sonlar) */
export function makeProblem(level) {
  const { text, answer } = makeExpression(level);
  const near = [1, 2, 3, 10, -1, -2, -3, -10, 5, -5, 11, -11].map((d) => answer + d).filter((n) => n >= 0 && n !== answer);
  const wrong = [...new Set(shuffle(near))].slice(0, 3);
  for (let n = answer + 4; wrong.length < 3; n++) if (!wrong.includes(n)) wrong.push(n);
  const options = shuffle([answer, ...wrong]);
  return { text, answer, options };
}

/** Tezkor hisob: to'g'ri javob uchun ball */
export const speedPoints = (level, streak) => 10 * level + (streak > 0 && streak % LEVEL_EVERY === 0 ? 25 : 0);

/* ───────── Rost yoki yolg'on ───────── */

/**
 * Savollar bankidan da'volar to'plami: savol + ko'rsatilgan javob, to'g'rimi yoki yo'q.
 * Taxminan yarmi to'g'ri, yarmi xato javob bilan.
 * Ruscha va inglizcha tarjimasi bo'lsa, ular ham saqlanadi (til o'yin davomida almashsa ham to'g'ri chiqadi):
 * questionRu / shownRu / correctRu, questionEn / shownEn / correctEn.
 */
export function makeStatements(questions) {
  return shuffle(questions).map((q) => {
    const truth = Math.random() < 0.5;
    const wrongIndexes = [0, 1, 2, 3].filter((i) => i !== q.answer);
    const shownIndex = truth ? q.answer : pick(wrongIndexes);
    const statement = { id: q.id, question: q.question, shown: q.options[shownIndex], correct: q.options[q.answer], truth };
    for (const lang of CONTENT_LANGS) {
      const s = langSuffix(lang);
      const has = Boolean(q[`question${s}`] && q[`options${s}`]);
      statement[`question${s}`] = has ? q[`question${s}`] : null;
      statement[`shown${s}`] = has ? q[`options${s}`][shownIndex] : null;
      statement[`correct${s}`] = has ? q[`options${s}`][q.answer] : null;
    }
    return statement;
  });
}

/** Da'vo joriy tilda */
export function localizeStatement(st, lang) {
  const s = langSuffix(lang);
  if (lang === "uz" || !st[`question${s}`]) return st;
  return { ...st, question: st[`question${s}`], shown: st[`shown${s}`], correct: st[`correct${s}`] };
}

/** O'yin boshlash uchun kerakli eng kam savollar soni */
export const MIN_STATEMENTS = 10;
/** Bitta o'yindagi da'volar soni (tanlanadi) */
export const TF_LENGTHS = [10, 15, 20];
/** Bitta da'voga beriladigan vaqt (soniya): 10 ta — 60 soniya */
export const SECONDS_PER_STATEMENT = 6;
/** O'yinning umumiy vaqti (ms) */
export const trueFalseTime = (length) => length * SECONDS_PER_STATEMENT * 1000;

/* ───────── Juftini top ───────── */

/** Bitta o'yindagi juftlar soni */
export const MEMORY_PAIRS = 6;

/** Ko'paytirish jadvali: natijalari takrorlanmaydigan 6 ta misol */
function multiplicationPairs() {
  const pairs = [];
  const used = new Set();
  while (pairs.length < 12) {
    const a = rand(3, 9);
    const b = rand(3, 9);
    if (used.has(a * b)) continue;
    used.add(a * b);
    pairs.push([`${a} × ${b}`, String(a * b)]);
  }
  return pairs;
}

/**
 * Juftlar to'plamlari: [chap, o'ng]. pairsRu / pairsEn — xuddi shu tartibda ruscha va inglizcha juftlar
 * (o'yin davomida til almashsa, kartalar ham shu tilga o'tadi).
 * "So'z va tarjimasi": o'zbekcha va ruschada — so'z va uning inglizchasi, inglizchada — so'z va uning o'zbekchasi.
 */
export const MEMORY_SETS = [
  {
    id: "capitals",
    title: tk("Davlat va poytaxt"),
    pairs: [
      ["Fransiya", "Parij"],
      ["Yaponiya", "Tokio"],
      ["Misr", "Qohira"],
      ["Italiya", "Rim"],
      ["Turkiya", "Anqara"],
      ["Qozog'iston", "Astana"],
      ["Germaniya", "Berlin"],
      ["Xitoy", "Pekin"],
      ["Rossiya", "Moskva"],
      ["Hindiston", "Nyu-Dehli"],
      ["Kanada", "Ottava"],
      ["Avstraliya", "Kanberra"],
    ],
    pairsRu: [
      ["Франция", "Париж"],
      ["Япония", "Токио"],
      ["Египет", "Каир"],
      ["Италия", "Рим"],
      ["Турция", "Анкара"],
      ["Казахстан", "Астана"],
      ["Германия", "Берлин"],
      ["Китай", "Пекин"],
      ["Россия", "Москва"],
      ["Индия", "Нью-Дели"],
      ["Канада", "Оттава"],
      ["Австралия", "Канберра"],
    ],
    pairsEn: [
      ["France", "Paris"],
      ["Japan", "Tokyo"],
      ["Egypt", "Cairo"],
      ["Italy", "Rome"],
      ["Turkey", "Ankara"],
      ["Kazakhstan", "Astana"],
      ["Germany", "Berlin"],
      ["China", "Beijing"],
      ["Russia", "Moscow"],
      ["India", "New Delhi"],
      ["Canada", "Ottawa"],
      ["Australia", "Canberra"],
    ],
  },
  {
    id: "elements",
    title: tk("Element va belgisi"),
    pairs: [
      ["Oltin", "Au"],
      ["Kumush", "Ag"],
      ["Temir", "Fe"],
      ["Mis", "Cu"],
      ["Natriy", "Na"],
      ["Kaliy", "K"],
      ["Kislorod", "O"],
      ["Vodorod", "H"],
      ["Uglerod", "C"],
      ["Azot", "N"],
      ["Simob", "Hg"],
      ["Qo'rg'oshin", "Pb"],
    ],
    pairsRu: [
      ["Золото", "Au"],
      ["Серебро", "Ag"],
      ["Железо", "Fe"],
      ["Медь", "Cu"],
      ["Натрий", "Na"],
      ["Калий", "K"],
      ["Кислород", "O"],
      ["Водород", "H"],
      ["Углерод", "C"],
      ["Азот", "N"],
      ["Ртуть", "Hg"],
      ["Свинец", "Pb"],
    ],
    pairsEn: [
      ["Gold", "Au"],
      ["Silver", "Ag"],
      ["Iron", "Fe"],
      ["Copper", "Cu"],
      ["Sodium", "Na"],
      ["Potassium", "K"],
      ["Oxygen", "O"],
      ["Hydrogen", "H"],
      ["Carbon", "C"],
      ["Nitrogen", "N"],
      ["Mercury", "Hg"],
      ["Lead", "Pb"],
    ],
  },
  {
    id: "english",
    title: tk("So'z va tarjimasi"),
    pairs: [
      ["olma", "apple"],
      ["kitob", "book"],
      ["uy", "house"],
      ["suv", "water"],
      ["quyosh", "sun"],
      ["daraxt", "tree"],
      ["it", "dog"],
      ["mushuk", "cat"],
      ["maktab", "school"],
      ["do'st", "friend"],
      ["oy", "moon"],
      ["gul", "flower"],
    ],
    pairsRu: [
      ["яблоко", "apple"],
      ["книга", "book"],
      ["дом", "house"],
      ["вода", "water"],
      ["солнце", "sun"],
      ["дерево", "tree"],
      ["собака", "dog"],
      ["кошка", "cat"],
      ["школа", "school"],
      ["друг", "friend"],
      ["луна", "moon"],
      ["цветок", "flower"],
    ],
    pairsEn: [
      ["apple", "olma"],
      ["book", "kitob"],
      ["house", "uy"],
      ["water", "suv"],
      ["sun", "quyosh"],
      ["tree", "daraxt"],
      ["dog", "it"],
      ["cat", "mushuk"],
      ["school", "maktab"],
      ["friend", "do'st"],
      ["moon", "oy"],
      ["flower", "gul"],
    ],
  },
  {
    id: "books",
    title: tk("Asar va muallif"),
    pairs: [
      ["O'tkan kunlar", "Abdulla Qodiriy"],
      ["Xamsa", "Alisher Navoiy"],
      ["Boburnoma", "Bobur"],
      ["Kecha va kunduz", "Cho'lpon"],
      ["Shum bola", "G'afur G'ulom"],
      ["Sarob", "Abdulla Qahhor"],
      ["Ufq", "Said Ahmad"],
      ["Dunyoning ishlari", "O'tkir Hoshimov"],
      ["Qutlug' qon", "Oybek"],
      ["Sariq devni minib", "X. To'xtaboyev"],
      ["Yulduzli tunlar", "Pirimqul Qodirov"],
      ["Ulug'bek xazinasi", "Odil Yoqubov"],
    ],
    pairsRu: [
      ["Минувшие дни", "Абдулла Кадыри"],
      ["Хамса", "Алишер Навои"],
      ["Бабур-наме", "Бабур"],
      ["Ночь и день", "Чулпан"],
      ["Озорник", "Гафур Гулям"],
      ["Мираж", "Абдулла Каххар"],
      ["Горизонт", "Саид Ахмад"],
      ["Дела мирские", "Уткир Хашимов"],
      ["Священная кровь", "Айбек"],
      ["Верхом на жёлтом драконе", "Х. Тухтабаев"],
      ["Звёздные ночи", "Пиримкул Кадыров"],
      ["Сокровища Улугбека", "Адыл Якубов"],
    ],
    pairsEn: [
      ["Days Gone By", "Abdulla Qodiriy"],
      ["Khamsa", "Alisher Navoi"],
      ["Baburnama", "Babur"],
      ["Night and Day", "Cholpon"],
      ["The Naughty Boy", "Gafur Gulom"],
      ["Mirage", "Abdulla Qahhor"],
      ["Horizon", "Said Ahmad"],
      ["The Affairs of the World", "Utkir Hoshimov"],
      ["Sacred Blood", "Oybek"],
      ["Riding the Yellow Giant", "Kh. Tukhtaboev"],
      ["Starry Nights", "Pirimqul Qodirov"],
      ["Ulugbek's Treasure", "Odil Yoqubov"],
    ],
  },
  { id: "multiply", title: tk("Karra jadvali"), pairs: null },
];

/**
 * Karta: { key, pair, text, textRu, textEn, side } — side "a" (chap) yoki "b" (o'ng).
 * title — tarjima kaliti (t(title) bilan ko'rsatiladi).
 */
export function makeMemoryDeck(setId) {
  const set = MEMORY_SETS.find((s) => s.id === setId) ?? pick(MEMORY_SETS);
  const source = set.pairs ?? multiplicationPairs();
  const ruSource = set.pairs ? (set.pairsRu ?? set.pairs) : source;
  const enSource = set.pairs ? (set.pairsEn ?? set.pairs) : source;
  const chosen = shuffle(source.map((_, i) => i)).slice(0, MEMORY_PAIRS);
  const cards = chosen.flatMap((index, i) => {
    const [a, b] = source[index];
    const [aRu, bRu] = ruSource[index];
    const [aEn, bEn] = enSource[index];
    return [
      { key: `${i}a`, pair: i, text: a, textRu: aRu, textEn: aEn, side: "a" },
      { key: `${i}b`, pair: i, text: b, textRu: bRu, textEn: bEn, side: "b" },
    ];
  });
  return { title: set.title, cards: shuffle(cards) };
}

/** Juftini top: ball (6 yurish — mukammal o'yin) */
export const memoryScore = (moves, seconds) =>
  Math.max(50, 1000 - Math.max(0, moves - MEMORY_PAIRS) * 30 - seconds * 3);
