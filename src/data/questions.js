/**
 * QuizMaster — doimiy ro'yxatlar va boshlang'ich ma'lumotlar.
 *
 * MUHIM: ilova fanlar va savollarni Supabase'dan oladi (QuizContext).
 * Bu fayldagi seedCategories va seedQuestions faqat boshlang'ich to'plam:
 * supabase/setup.sql shulardan yaratilgan. Yangi savollarni admin panel orqali qo'shing.
 *
 * Savol tuzilishi:
 * {
 *   id: string,            // takrorlanmas identifikator
 *   category: string,      // fan identifikatori (categories[].id)
 *   difficulty: "easy" | "medium" | "hard",
 *   question: string,      // savol matni
 *   options: string[4],    // 4 ta variant
 *   answer: number         // to'g'ri variant indeksi (0–3)
 * }
 *
 * Ro'yxatlardagi label'lar o'zbekcha kalit (tk): ko'rsatishda t(label) bilan joriy tilga o'giriladi.
 * Boshlang'ich savollarning tarjimasi — supabase/content/ru/base.mjs (ruscha) va supabase/content/en/base.mjs (inglizcha).
 */
import { t, tk } from "../i18n";

/**
 * Boshlang'ich fanlar.
 * icon  — CategoryIcon komponentidagi ikonka kaliti (lucide-react)
 * color — kartochka foni uchun pastel rang klassi (index.css @theme da aniqlangan)
 */
export const seedCategories = [
  { id: "math", name: "Matematika", icon: "calculator", description: "Arifmetika, algebra va geometriya", color: "bg-lilac" },
  { id: "history", name: "Tarix", icon: "landmark", description: "O'zbekiston va jahon tarixi", color: "bg-sun" },
  { id: "english", name: "Ingliz tili", icon: "languages", description: "Lug'at, grammatika va tarjima", color: "bg-peach" },
  { id: "it", name: "IT", icon: "monitor", description: "Kompyuter, dasturlash va internet", color: "bg-sky" },
  { id: "general", name: "Umumiy bilim", icon: "globe", description: "Geografiya, tabiat va qiziqarli faktlar", color: "bg-mint" },
];

/**
 * Fan kartochkasi uchun ranglar (index.css @theme dagi pastel ranglar).
 * Ro'yxat supabase/setup.sql dagi categories.color tekshiruvi bilan bir xil bo'lishi kerak.
 */
export const CATEGORY_COLORS = [
  { id: "bg-lilac", label: tk("Binafsha") },
  { id: "bg-sun", label: tk("Sariq") },
  { id: "bg-peach", label: tk("Shaftoli") },
  { id: "bg-sky", label: tk("Havorang") },
  { id: "bg-mint", label: tk("Yalpiz") },
];

/** Fan ikonkalari (CategoryIcon komponentidagi kalitlar) */
export const CATEGORY_ICONS = [
  { id: "calculator", label: tk("Kalkulyator") },
  { id: "landmark", label: tk("Bino") },
  { id: "languages", label: tk("Tillar") },
  { id: "monitor", label: tk("Kompyuter") },
  { id: "globe", label: tk("Globus") },
  { id: "book", label: tk("Kitob") },
  { id: "flask", label: tk("Kolba") },
  { id: "atom", label: tk("Atom") },
  { id: "leaf", label: tk("Barg") },
  { id: "music", label: tk("Musiqa") },
  { id: "palette", label: tk("Palitra") },
  { id: "dumbbell", label: tk("Sport") },
  { id: "map", label: tk("Xarita") },
  { id: "sigma", label: tk("Sigma (algebra)") },
  { id: "shapes", label: tk("Shakllar") },
  { id: "pen", label: tk("Qalam") },
  { id: "feather", label: tk("Pero") },
  { id: "speech", label: tk("Nutq") },
  { id: "dna", label: tk("DNK") },
  { id: "scale", label: tk("Tarozi") },
  { id: "sparkles", label: tk("Yulduzcha") },
];

/** Qiyinlik darajalari (label — t() bilan ko'rsatiladi) */
export const difficulties = [
  { id: "easy", label: tk("Oson"), badge: "badge-success" },
  { id: "medium", label: tk("O'rta"), badge: "badge-warning" },
  { id: "hard", label: tk("Qiyin"), badge: "badge-error" },
];

/** Boshlang'ich savollar (har bir fan uchun 12 ta) */
export const seedQuestions = [
  // ───────────── Matematika ─────────────
  { id: "math-1", category: "math", difficulty: "easy", question: "7 × 8 nechaga teng?", options: ["54", "56", "64", "48"], answer: 1 },
  { id: "math-2", category: "math", difficulty: "easy", question: "15 + 27 nechaga teng?", options: ["42", "32", "41", "52"], answer: 0 },
  { id: "math-3", category: "math", difficulty: "easy", question: "Uchburchak ichki burchaklarining yig'indisi necha gradus?", options: ["90°", "360°", "270°", "180°"], answer: 3 },
  { id: "math-4", category: "math", difficulty: "easy", question: "100 ning 25 foizi nechaga teng?", options: ["20", "4", "25", "75"], answer: 2 },
  { id: "math-5", category: "math", difficulty: "medium", question: "√144 nechaga teng?", options: ["12", "14", "11", "16"], answer: 0 },
  { id: "math-6", category: "math", difficulty: "medium", question: "2 ning 10-darajasi nechaga teng?", options: ["512", "2048", "1024", "100"], answer: 2 },
  { id: "math-7", category: "math", difficulty: "medium", question: "3x + 5 = 20 tenglamada x nechaga teng?", options: ["3", "5", "6", "15"], answer: 1 },
  { id: "math-8", category: "math", difficulty: "medium", question: "Quyidagilardan qaysi biri tub son?", options: ["15", "21", "27", "17"], answer: 3 },
  { id: "math-9", category: "math", difficulty: "hard", question: "log₂64 nechaga teng?", options: ["8", "6", "5", "32"], answer: 1 },
  { id: "math-10", category: "math", difficulty: "hard", question: "5! (5 faktorial) nechaga teng?", options: ["25", "60", "120", "720"], answer: 2 },
  { id: "math-11", category: "math", difficulty: "hard", question: "Radiusi r bo'lgan doiraning yuzi qaysi formula bilan topiladi?", options: ["πr²", "2πr", "πd", "r²/2"], answer: 0 },
  { id: "math-12", category: "math", difficulty: "hard", question: "Arifmetik progressiyada a₁ = 3, d = 4 bo'lsa, a₁₀ nechaga teng?", options: ["43", "40", "36", "39"], answer: 3 },

  // ───────────── Tarix ─────────────
  { id: "history-1", category: "history", difficulty: "easy", question: "O'zbekiston mustaqilligi qaysi yili e'lon qilingan?", options: ["1990", "1991", "1992", "1989"], answer: 1 },
  { id: "history-2", category: "history", difficulty: "easy", question: "Amir Temur qaysi yili tug'ilgan?", options: ["1336", "1370", "1405", "1220"], answer: 0 },
  { id: "history-3", category: "history", difficulty: "easy", question: "Ikkinchi jahon urushi qaysi yili tugagan?", options: ["1918", "1941", "1939", "1945"], answer: 3 },
  { id: "history-4", category: "history", difficulty: "easy", question: "Koinotga birinchi bo'lib uchgan inson kim?", options: ["Nil Armstrong", "German Titov", "Yuriy Gagarin", "Valentina Tereshkova"], answer: 2 },
  { id: "history-5", category: "history", difficulty: "medium", question: "Mirzo Ulug'bek rasadxonasi qaysi shaharda joylashgan?", options: ["Buxoro", "Samarqand", "Xiva", "Toshkent"], answer: 1 },
  { id: "history-6", category: "history", difficulty: "medium", question: "Hindistondagi Boburiylar sulolasiga kim asos solgan?", options: ["Zahiriddin Muhammad Bobur", "Akbarshoh", "Humoyun", "Shoh Jahon"], answer: 0 },
  { id: "history-7", category: "history", difficulty: "medium", question: "1492-yilda Amerika qit'asiga yetib kelgan sayyoh kim?", options: ["Vasko da Gama", "Fernan Magellan", "Marko Polo", "Kristofor Kolumb"], answer: 3 },
  { id: "history-8", category: "history", difficulty: "medium", question: "Buyuk Ipak yo'li qaysi mamlakatdan boshlangan?", options: ["Hindiston", "Eron", "Xitoy", "Misr"], answer: 2 },
  { id: "history-9", category: "history", difficulty: "hard", question: "Muhammad al-Xorazmiy qaysi fanning asoschisi hisoblanadi?", options: ["Algebra", "Kimyo", "Astronomiya", "Tibbiyot"], answer: 0 },
  { id: "history-10", category: "history", difficulty: "hard", question: "Buyuk Fransuz inqilobi qaysi yili boshlangan?", options: ["1776", "1812", "1789", "1848"], answer: 2 },
  { id: "history-11", category: "history", difficulty: "hard", question: "Ibn Sinoning mashhur tibbiy asari qanday nomlanadi?", options: ["Boburnoma", "Tib qonunlari", "Qutadg'u bilig", "Devonu lug'otit turk"], answer: 1 },
  { id: "history-12", category: "history", difficulty: "hard", question: "Rim imperiyasining birinchi imperatori kim bo'lgan?", options: ["Yuliy Sezar", "Neron", "Mark Antoniy", "Avgust (Oktavian)"], answer: 3 },

  // ───────────── Ingliz tili ─────────────
  { id: "english-1", category: "english", difficulty: "easy", question: "\"Apple\" so'zining tarjimasi qaysi?", options: ["Nok", "Olma", "Uzum", "Shaftoli"], answer: 1 },
  { id: "english-2", category: "english", difficulty: "easy", question: "\"Kitob\" ingliz tilida qanday bo'ladi?", options: ["Book", "Pen", "Desk", "Bag"], answer: 0 },
  { id: "english-3", category: "english", difficulty: "easy", question: "\"Qizil\" rang ingliz tilida qanday ataladi?", options: ["Blue", "Green", "Yellow", "Red"], answer: 3 },
  { id: "english-4", category: "english", difficulty: "easy", question: "\"Go\" fe'lining o'tgan zamon (Past Simple) shakli qaysi?", options: ["Goed", "Gone", "Went", "Going"], answer: 2 },
  { id: "english-5", category: "english", difficulty: "medium", question: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1 },
  { id: "english-6", category: "english", difficulty: "medium", question: "\"Child\" so'zining ko'plik shakli qaysi?", options: ["Childs", "Childes", "Children", "Childrens"], answer: 2 },
  { id: "english-7", category: "english", difficulty: "medium", question: "\"Expensive\" so'zining antonimi qaysi?", options: ["Cheap", "Rich", "Costly", "Large"], answer: 0 },
  { id: "english-8", category: "english", difficulty: "medium", question: "I have been living here ___ 2010.", options: ["for", "from", "at", "since"], answer: 3 },
  { id: "english-9", category: "english", difficulty: "hard", question: "\"Write\" fe'lining uchinchi shakli (Past Participle) qaysi?", options: ["Wrote", "Written", "Writed", "Writing"], answer: 1 },
  { id: "english-10", category: "english", difficulty: "hard", question: "If I ___ you, I would study harder.", options: ["am", "was being", "were", "be"], answer: 2 },
  { id: "english-11", category: "english", difficulty: "hard", question: "\"Enormous\" so'zining sinonimi qaysi?", options: ["Huge", "Tiny", "Narrow", "Quiet"], answer: 0 },
  { id: "english-12", category: "english", difficulty: "hard", question: "Neither John nor his friends ___ coming to the party.", options: ["is", "was", "be", "are"], answer: 3 },

  // ───────────── IT ─────────────
  { id: "it-1", category: "it", difficulty: "easy", question: "CPU nima?", options: ["Videokarta", "Markaziy protsessor", "Qattiq disk", "Monitor"], answer: 1 },
  { id: "it-2", category: "it", difficulty: "easy", question: "1 bayt necha bitga teng?", options: ["8", "4", "16", "1024"], answer: 0 },
  { id: "it-3", category: "it", difficulty: "easy", question: "RAM qanday xotira turi?", options: ["Doimiy xotira", "Tashqi xotira", "Operativ xotira", "Bulutli xotira"], answer: 2 },
  { id: "it-4", category: "it", difficulty: "easy", question: "HTML nima?", options: ["Dasturlash tili", "Ma'lumotlar bazasi", "Operatsion tizim", "Gipermatnni belgilash tili"], answer: 3 },
  { id: "it-5", category: "it", difficulty: "medium", question: "CSS asosan nima uchun ishlatiladi?", options: ["Ma'lumot saqlash uchun", "Sahifa ko'rinishini bezash uchun", "Server yaratish uchun", "Rasm tahrirlash uchun"], answer: 1 },
  { id: "it-6", category: "it", difficulty: "medium", question: "HTTP 404 status kodi nimani bildiradi?", options: ["Sahifa topilmadi", "Server xatosi", "Muvaffaqiyatli so'rov", "Ruxsat yo'q"], answer: 0 },
  { id: "it-7", category: "it", difficulty: "medium", question: "Git nima?", options: ["Matn muharriri", "Brauzer", "Antivirus", "Versiyalarni boshqarish tizimi"], answer: 3 },
  { id: "it-8", category: "it", difficulty: "medium", question: "JavaScript'da massiv elementlari sonini qaysi xususiyat beradi?", options: ["size", "count", "length", "total"], answer: 2 },
  { id: "it-9", category: "it", difficulty: "hard", question: "Ikkilik qidiruv (binary search) algoritmining vaqt murakkabligi qanday?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 1 },
  { id: "it-10", category: "it", difficulty: "hard", question: "Stek (stack) ma'lumotlar tuzilmasi qaysi tamoyil asosida ishlaydi?", options: ["FIFO", "Tasodifiy", "LIFO", "Ustuvorlik bo'yicha"], answer: 2 },
  { id: "it-11", category: "it", difficulty: "hard", question: "IPv4 manzili necha bitdan iborat?", options: ["32", "64", "128", "16"], answer: 0 },
  { id: "it-12", category: "it", difficulty: "hard", question: "React'da komponent holatini (state) boshqarish uchun qaysi hook ishlatiladi?", options: ["useEffect", "useRef", "useMemo", "useState"], answer: 3 },

  // ───────────── Umumiy bilim ─────────────
  { id: "general-1", category: "general", difficulty: "easy", question: "O'zbekistonning poytaxti qaysi shahar?", options: ["Samarqand", "Toshkent", "Buxoro", "Namangan"], answer: 1 },
  { id: "general-2", category: "general", difficulty: "easy", question: "Quyosh tizimida nechta sayyora bor?", options: ["7", "9", "8", "10"], answer: 2 },
  { id: "general-3", category: "general", difficulty: "easy", question: "Dunyodagi eng katta okean qaysi?", options: ["Tinch okeani", "Atlantika okeani", "Hind okeani", "Shimoliy Muz okeani"], answer: 0 },
  { id: "general-4", category: "general", difficulty: "easy", question: "Suv dengiz sathida necha gradusda qaynaydi?", options: ["90°C", "80°C", "120°C", "100°C"], answer: 3 },
  { id: "general-5", category: "general", difficulty: "medium", question: "Dunyodagi eng baland tog' cho'qqisi qaysi?", options: ["K2", "Everest", "Elbrus", "Monblan"], answer: 1 },
  { id: "general-6", category: "general", difficulty: "medium", question: "Inson tanasidagi eng katta a'zo qaysi?", options: ["Jigar", "Yurak", "Teri", "O'pka"], answer: 2 },
  { id: "general-7", category: "general", difficulty: "medium", question: "Qaysi sayyora \"Qizil sayyora\" deb ataladi?", options: ["Mars", "Venera", "Yupiter", "Merkuriy"], answer: 0 },
  { id: "general-8", category: "general", difficulty: "medium", question: "\"Mona Liza\" kartinasining muallifi kim?", options: ["Pablo Pikasso", "Vinsent van Gog", "Mikelanjelo", "Leonardo da Vinchi"], answer: 3 },
  { id: "general-9", category: "general", difficulty: "hard", question: "\"Au\" qaysi kimyoviy elementning belgisi?", options: ["Kumush", "Oltin", "Alyuminiy", "Mis"], answer: 1 },
  { id: "general-10", category: "general", difficulty: "hard", question: "Yorug'likning vakuumdagi tezligi taxminan qancha?", options: ["300 000 km/s", "150 000 km/s", "30 000 km/s", "1 000 000 km/s"], answer: 0 },
  { id: "general-11", category: "general", difficulty: "hard", question: "Katta yoshli inson skeletida nechta suyak bor?", options: ["186", "256", "206", "212"], answer: 2 },
  { id: "general-12", category: "general", difficulty: "hard", question: "Dunyodagi eng uzun daryolardan biri, Afrikadan oqib o'tadigan daryo qaysi?", options: ["Kongo", "Niger", "Zambezi", "Nil"], answer: 3 },
];

/** Qiyinlik identifikatori bo'yicha ma'lumotni topish */
export const getDifficulty = (id) => difficulties.find((d) => d.id === id);

/** Savol haqidagi shikoyat sabablari (savoldagi xato haqida xabar berish) */
export const REPORT_REASONS = [
  { id: "wrong_answer", label: tk("To'g'ri javob noto'g'ri belgilangan") },
  { id: "typo", label: tk("Imlo yoki matn xatosi") },
  { id: "unclear", label: tk("Savol tushunarsiz") },
  { id: "other", label: tk("Boshqa sabab") },
];

/** Shikoyat sababi nomi (joriy tilda) */
export const getReportReason = (id) => {
  const label = REPORT_REASONS.find((r) => r.id === id)?.label;
  return label ? t(label) : id;
};

/**
 * Boshlang'ich savollar uchun izohlar (natija sahifasida "nega shu javob to'g'ri" ko'rinadi).
 * Bazaga supabase/002_features.sql (yoki setup.sql) orqali yoziladi; admin keyin tahrirlay oladi.
 */
export const seedExplanations = {
  "math-1": "7 × 8 = 56. Eslab qolish oson: 5, 6, 7, 8 — ya'ni 56 = 7 × 8.",
  "math-2": "15 + 27 = 42: avval 15 + 25 = 40, keyin yana 2 qo'shiladi.",
  "math-3": "Har qanday uchburchakda ichki burchaklar yig'indisi 180° ga teng.",
  "math-4": "25% — bu to'rtdan bir qism: 100 : 4 = 25.",
  "math-5": "12 × 12 = 144, shuning uchun √144 = 12.",
  "math-6": "2¹⁰ = 1024: 2⁵ = 32, 32 × 32 = 1024.",
  "math-7": "3x = 20 − 5 = 15, demak x = 15 : 3 = 5.",
  "math-8": "17 faqat 1 ga va o'ziga bo'linadi. 15 = 3 × 5, 21 = 3 × 7, 27 = 3 × 9 — ular tub emas.",
  "math-9": "2⁶ = 64, shuning uchun log₂64 = 6.",
  "math-10": "5! = 1 × 2 × 3 × 4 × 5 = 120.",
  "math-11": "Doira yuzi S = πr². 2πr esa aylana uzunligi formulasi.",
  "math-12": "aₙ = a₁ + (n − 1)·d, ya'ni a₁₀ = 3 + 9 × 4 = 39.",

  "history-1": "O'zbekiston mustaqilligi 1991-yil 31-avgustda e'lon qilingan, 1-sentyabr esa Mustaqillik kuni deb belgilangan.",
  "history-2": "Amir Temur 1336-yil 9-aprelda Kesh (hozirgi Shahrisabz) yaqinidagi Xo'ja Ilg'or qishlog'ida tug'ilgan.",
  "history-3": "Ikkinchi jahon urushi 1939-yilda boshlanib, 1945-yilda tugagan: Yevropada mayda, Osiyoda sentyabrda.",
  "history-4": "Yuriy Gagarin 1961-yil 12-aprelda «Vostok-1» kemasida Yer atrofida birinchi parvozni amalga oshirgan.",
  "history-5": "Ulug'bek rasadxonasi XV asrda, 1420-yillarda Samarqandda qurilgan.",
  "history-6": "Zahiriddin Muhammad Bobur 1526-yilda Panipat jangida g'alaba qozonib, Hindistonda Boburiylar sulolasiga asos solgan.",
  "history-7": "Kristofor Kolumb 1492-yilda Ispaniya homiyligida Atlantika okeanini kesib o'tib, Amerika qirg'oqlariga yetib kelgan.",
  "history-8": "Buyuk Ipak yo'li Xitoydan boshlanib, O'rta Osiyo orqali O'rta Yer dengizigacha cho'zilgan.",
  "history-9": "Al-Xorazmiyning «Al-jabr val-muqobala» asari algebraga asos solgan, «algebra» so'zi ham shu nomdan kelib chiqqan.",
  "history-10": "Buyuk Fransuz inqilobi 1789-yilda Bastiliya qal'asining olinishi bilan boshlangan.",
  "history-11": "Ibn Sinoning «Tib qonunlari» asari asrlar davomida Sharq va Yevropada asosiy tibbiyot darsligi bo'lgan.",
  "history-12": "Oktavian miloddan avvalgi 27-yilda «Avgust» unvonini olib, Rimning birinchi imperatori bo'lgan. Yuliy Sezar imperator bo'lmagan.",

  "english-1": "Apple — olma. Nok — pear, uzum — grapes, shaftoli — peach.",
  "english-2": "Book — kitob. Pen — ruchka, desk — parta, bag — sumka.",
  "english-3": "Red — qizil. Blue — ko'k, green — yashil, yellow — sariq.",
  "english-4": "Go noto'g'ri fe'l: go — went — gone. O'tgan zamon shakli — went.",
  "english-5": "Present Simple'da he, she, it bilan fe'lga -s yoki -es qo'shiladi: she goes.",
  "english-6": "Child so'zining ko'pligi qoidadan tashqari yasaladi: child — children.",
  "english-7": "Expensive — qimmat, cheap — arzon. Costly esa «qimmat»ning sinonimi.",
  "english-8": "Since vaqt nuqtasi bilan (since 2010), for esa davomiylik bilan (for 5 years) ishlatiladi.",
  "english-9": "Write — wrote — written. Uchinchi shakl (Past Participle) — written.",
  "english-10": "Ikkinchi tur shart gapda barcha shaxslar uchun «were» ishlatiladi: If I were you.",
  "english-11": "Enormous va huge — «ulkan, juda katta». Tiny esa aksincha — «juda kichik».",
  "english-12": "Neither ... nor tuzilmasida fe'l o'ziga yaqin turgan egaga moslashadi: friends — ko'plik, shuning uchun are.",

  "it-1": "CPU (Central Processing Unit) — markaziy protsessor, kompyuterdagi hisob-kitoblarni bajaradi.",
  "it-2": "1 bayt = 8 bit. Bit — eng kichik axborot birligi (0 yoki 1).",
  "it-3": "RAM — operativ xotira: ishlayotgan dasturlar ma'lumotini vaqtincha saqlaydi, kompyuter o'chsa tozalanadi.",
  "it-4": "HTML (HyperText Markup Language) — veb-sahifa tuzilishini belgilaydigan til, dasturlash tili emas.",
  "it-5": "CSS veb-sahifaning ko'rinishini belgilaydi: ranglar, shriftlar, joylashuv.",
  "it-6": "404 Not Found — so'ralgan sahifa topilmadi. 500 — server xatosi, 200 — muvaffaqiyatli so'rov, 403 — ruxsat yo'q.",
  "it-7": "Git — fayllardagi o'zgarishlar tarixini saqlaydigan va jamoada ishlashga yordam beradigan versiyalarni boshqarish tizimi.",
  "it-8": "JavaScript'da massiv elementlari soni length xususiyatida: [1, 2, 3].length → 3.",
  "it-9": "Ikkilik qidiruv har qadamda qidirish oralig'ini ikki baravar qisqartiradi, shuning uchun O(log n). U faqat saralangan ro'yxatda ishlaydi.",
  "it-10": "Stek LIFO (Last In, First Out) tamoyilida ishlaydi: oxirgi qo'shilgan element birinchi olinadi. FIFO — navbat (queue) tamoyili.",
  "it-11": "IPv4 manzili 32 bitdan iborat: masalan, 192.168.0.1 — to'rtta 8 bitli son. IPv6 esa 128 bit.",
  "it-12": "useState komponent holatini saqlaydi va o'zgartiradi. useEffect — yon ta'sirlar uchun, useRef — qiymatni qayta chizmasdan saqlash uchun.",

  "general-1": "Toshkent — O'zbekistonning poytaxti va eng katta shahri.",
  "general-2": "Quyosh tizimida 8 ta sayyora bor: Merkuriy, Venera, Yer, Mars, Yupiter, Saturn, Uran, Neptun. Pluton 2006-yildan mitti sayyora hisoblanadi.",
  "general-3": "Tinch okeani eng katta va eng chuqur okean: u Yer yuzasining qariyb uchdan bir qismini egallaydi.",
  "general-4": "Dengiz sathida, normal atmosfera bosimida suv 100°C da qaynaydi. Tog'da bosim past bo'lgani uchun pastroq haroratda qaynaydi.",
  "general-5": "Everest (Jomolungma) — dengiz sathidan qariyb 8849 metr balandlikdagi eng baland cho'qqi. K2 ikkinchi o'rinda.",
  "general-6": "Teri — inson tanasidagi eng katta a'zo: katta yoshli odamda uning yuzasi taxminan 1,5–2 m².",
  "general-7": "Mars yuzasidagi temir oksidi (zang) unga qizg'ish rang beradi, shuning uchun u «Qizil sayyora» deb ataladi.",
  "general-8": "«Mona Liza»ni Uyg'onish davri ustasi Leonardo da Vinchi XVI asr boshida chizgan, kartina Parijdagi Luvr muzeyida saqlanadi.",
  "general-9": "Au — lotincha «aurum» (oltin) so'zidan. Kumush — Ag, mis — Cu, alyuminiy — Al.",
  "general-10": "Yorug'lik vakuumda sekundiga taxminan 300 000 km (aniqrog'i 299 792 km) tezlikda tarqaladi.",
  "general-11": "Katta yoshli odam skeletida 206 ta suyak bor. Chaqaloqlarda 300 ga yaqin — o'sish davomida ba'zilari qo'shilib ketadi.",
  "general-12": "Nil — Afrikadagi eng uzun daryo (taxminan 6650 km), u O'rta Yer dengiziga quyiladi.",
};
