/**
 * Asosiy 60 ta savolning (setup.sql) inglizcha tarjimasi.
 * Har biri: [savol, variantlar, izoh]
 *   variantlar — bazadagi tartibda (setup.sql dagi array[...] bilan bir xil), to'g'ri javob o'rni o'zgarmaydi;
 *   null — variantlar tilga bog'liq emas (sonlar, formulalar, inglizcha so'zlar), o'zbekchasi bilan bir xil.
 */
export default {
  "math-1": ["What is 7 × 8?", null, "7 × 8 = 56. An easy way to remember: 5, 6, 7, 8 — that is, 56 = 7 × 8."],
  "math-2": ["What is 15 + 27?", null, "15 + 27 = 42: first 15 + 25 = 40, then add 2 more."],
  "math-3": ["What is the sum of the interior angles of a triangle?", null, "In any triangle the interior angles add up to 180°."],
  "math-4": ["What is 25 percent of 100?", null, "25% is one quarter: 100 : 4 = 25."],
  "math-5": ["What is √144?", null, "12 × 12 = 144, so √144 = 12."],
  "math-6": ["What is 2 to the power of 10?", null, "2¹⁰ = 1024: 2⁵ = 32, and 32 × 32 = 1024."],
  "math-7": ["In the equation 3x + 5 = 20, what is x?", null, "3x = 20 − 5 = 15, so x = 15 : 3 = 5."],
  "math-8": ["Which of these numbers is prime?", null, "17 is divisible only by 1 and itself. 15 = 3 × 5, 21 = 3 × 7, 27 = 3 × 9 — they are not prime."],
  "math-9": ["What is log₂64?", null, "2⁶ = 64, so log₂64 = 6."],
  "math-10": ["What is 5! (5 factorial)?", null, "5! = 1 × 2 × 3 × 4 × 5 = 120."],
  "math-11": ["Which formula gives the area of a circle with radius r?", null, "The area of a circle is S = πr². 2πr is the formula for the circumference."],
  "math-12": ["In an arithmetic progression a₁ = 3 and d = 4. What is a₁₀?", null, "aₙ = a₁ + (n − 1)·d, so a₁₀ = 3 + 9 × 4 = 39."],

  "history-1": ["In what year was the independence of Uzbekistan declared?", null, "Uzbekistan declared independence on 31 August 1991, and 1 September became Independence Day."],
  "history-2": ["In what year was Amir Temur born?", null, "Amir Temur was born on 9 April 1336 in the village of Khoja Ilgar near Kesh (today's Shahrisabz)."],
  "history-3": ["In what year did the Second World War end?", null, "The Second World War began in 1939 and ended in 1945: in May in Europe and in September in Asia."],
  "history-4": [
    "Who was the first person to fly into space?",
    ["Neil Armstrong", "Gherman Titov", "Yuri Gagarin", "Valentina Tereshkova"],
    "On 12 April 1961, Yuri Gagarin made the first flight around the Earth aboard Vostok 1.",
  ],
  "history-5": [
    "In which city is the observatory of Mirzo Ulugbek?",
    ["Bukhara", "Samarkand", "Khiva", "Tashkent"],
    "Ulugbek's observatory was built in Samarkand in the 15th century, in the 1420s.",
  ],
  "history-6": [
    "Who founded the Baburid (Mughal) dynasty in India?",
    ["Zahiriddin Muhammad Babur", "Akbar", "Humayun", "Shah Jahan"],
    "In 1526 Zahiriddin Muhammad Babur won the Battle of Panipat and founded the Baburid dynasty in India.",
  ],
  "history-7": [
    "Which navigator reached America in 1492?",
    ["Vasco da Gama", "Ferdinand Magellan", "Marco Polo", "Christopher Columbus"],
    "In 1492 Christopher Columbus, backed by Spain, crossed the Atlantic Ocean and reached the shores of America.",
  ],
  "history-8": [
    "In which country did the Great Silk Road begin?",
    ["India", "Iran", "China", "Egypt"],
    "The Great Silk Road began in China and ran through Central Asia to the Mediterranean Sea.",
  ],
  "history-9": [
    "Muhammad al-Khwarizmi is considered the founder of which science?",
    ["Algebra", "Chemistry", "Astronomy", "Medicine"],
    "Al-Khwarizmi's book \"Al-jabr wa'l-muqabala\" laid the foundation of algebra, and the word \"algebra\" itself comes from its title.",
  ],
  "history-10": ["In what year did the French Revolution begin?", null, "The French Revolution began in 1789 with the storming of the Bastille."],
  "history-11": [
    "What is the name of Ibn Sina's famous medical work?",
    ["Baburnama", "The Canon of Medicine", "Kutadgu Bilig", "Diwan Lughat al-Turk"],
    "Ibn Sina's \"The Canon of Medicine\" was the main medical textbook in the East and in Europe for centuries.",
  ],
  "history-12": [
    "Who was the first emperor of the Roman Empire?",
    ["Julius Caesar", "Nero", "Mark Antony", "Augustus (Octavian)"],
    "In 27 BC Octavian received the title \"Augustus\" and became Rome's first emperor. Julius Caesar was never emperor.",
  ],

  "english-1": ["What does the word \"apple\" mean in Uzbek?", null, "Apple is \"olma\" in Uzbek. \"Nok\" is pear, \"uzum\" is grapes, \"shaftoli\" is peach."],
  "english-2": ["What is the Uzbek word \"kitob\" in English?", null, "\"Kitob\" is book. Pen is \"ruchka\", desk is \"parta\", bag is \"sumka\"."],
  "english-3": ["What is the colour \"qizil\" called in English?", null, "\"Qizil\" is red. Blue is \"ko'k\", green is \"yashil\", yellow is \"sariq\"."],
  "english-4": ["What is the past simple form of the verb \"go\"?", null, "Go is an irregular verb: go — went — gone. The past simple form is went."],
  "english-5": ["She ___ to school every day.", null, "In the Present Simple, he, she and it take -s or -es on the verb: she goes."],
  "english-6": ["What is the plural of \"child\"?", null, "The plural of child is irregular: child — children."],
  "english-7": ["What is the opposite of \"expensive\"?", null, "Expensive means costing a lot; cheap is its opposite. Costly is a synonym of expensive."],
  "english-8": ["I have been living here ___ 2010.", null, "Since is used with a point in time (since 2010), and for with a period (for 5 years)."],
  "english-9": ["What is the past participle of the verb \"write\"?", null, "Write — wrote — written. The third form (past participle) is written."],
  "english-10": ["If I ___ you, I would study harder.", null, "In second conditional sentences, \"were\" is used for every person: If I were you."],
  "english-11": ["Which word is a synonym of \"enormous\"?", null, "Enormous and huge both mean very big. Tiny means the opposite — very small."],
  "english-12": ["Neither John nor his friends ___ coming to the party.", null, "With neither ... nor, the verb agrees with the nearer subject: friends is plural, so are."],

  "it-1": ["What is a CPU?", ["Graphics card", "Central processing unit", "Hard drive", "Monitor"], "The CPU (Central Processing Unit) is the processor that carries out the computer's calculations."],
  "it-2": ["How many bits are in 1 byte?", null, "1 byte = 8 bits. A bit is the smallest unit of information (0 or 1)."],
  "it-3": [
    "What kind of memory is RAM?",
    ["Read-only memory", "External storage", "Main (working) memory", "Cloud storage"],
    "RAM is the main working memory: it temporarily holds the data of running programs and is cleared when the computer turns off.",
  ],
  "it-4": [
    "What is HTML?",
    ["A programming language", "A database", "An operating system", "A hypertext markup language"],
    "HTML (HyperText Markup Language) describes the structure of a web page; it is not a programming language.",
  ],
  "it-5": [
    "What is CSS mainly used for?",
    ["Storing data", "Styling how a page looks", "Building a server", "Editing images"],
    "CSS sets how a web page looks: colours, fonts and the layout of elements.",
  ],
  "it-6": [
    "What does the HTTP status code 404 mean?",
    ["Page not found", "Server error", "Successful request", "Access forbidden"],
    "404 Not Found means the requested page doesn't exist. 500 is a server error, 200 a successful request, 403 access forbidden.",
  ],
  "it-7": [
    "What is Git?",
    ["A text editor", "A browser", "An antivirus", "A version control system"],
    "Git is a version control system: it keeps the history of file changes and helps people work as a team.",
  ],
  "it-8": ["Which JavaScript property gives the number of elements in an array?", null, "In JavaScript the number of elements in an array is stored in the length property: [1, 2, 3].length → 3."],
  "it-9": [
    "What is the time complexity of the binary search algorithm?",
    null,
    "Binary search halves the search range at every step, so it is O(log n). It works only on a sorted list.",
  ],
  "it-10": [
    "On what principle does the stack data structure work?",
    ["FIFO", "Random order", "LIFO", "By priority"],
    "A stack works on the LIFO principle (Last In, First Out): the last item added is the first taken out. FIFO is how a queue works.",
  ],
  "it-11": ["How many bits make up an IPv4 address?", null, "An IPv4 address has 32 bits: for example, 192.168.0.1 is four 8-bit numbers. IPv6 has 128 bits."],
  "it-12": [
    "Which React hook is used to manage a component's state?",
    null,
    "useState stores and updates a component's state. useEffect is for side effects, and useRef keeps a value without re-rendering.",
  ],

  "general-1": ["What is the capital of Uzbekistan?", ["Samarkand", "Tashkent", "Bukhara", "Namangan"], "Tashkent is the capital and the largest city of Uzbekistan."],
  "general-2": [
    "How many planets are in the Solar System?",
    null,
    "The Solar System has 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Since 2006 Pluto has been classed as a dwarf planet.",
  ],
  "general-3": [
    "Which is the largest ocean in the world?",
    ["Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean"],
    "The Pacific Ocean is the largest and the deepest: it covers almost a third of the Earth's surface.",
  ],
  "general-4": [
    "At what temperature does water boil at sea level?",
    null,
    "At sea level, under normal atmospheric pressure, water boils at 100 °C. In the mountains the pressure is lower, so it boils at a lower temperature.",
  ],
  "general-5": [
    "Which is the highest mountain peak in the world?",
    ["K2", "Everest", "Elbrus", "Mont Blanc"],
    "Everest (Chomolungma) is the highest peak, about 8,849 m above sea level. K2 is second.",
  ],
  "general-6": [
    "Which is the largest organ of the human body?",
    ["Liver", "Heart", "Skin", "Lungs"],
    "The skin is the largest human organ: in an adult it covers about 1.5–2 m².",
  ],
  "general-7": [
    "Which planet is called the \"Red Planet\"?",
    ["Mars", "Venus", "Jupiter", "Mercury"],
    "Iron oxide (rust) on the surface of Mars gives it a reddish colour, which is why it is called the \"Red Planet\".",
  ],
  "general-8": [
    "Who painted the \"Mona Lisa\"?",
    ["Pablo Picasso", "Vincent van Gogh", "Michelangelo", "Leonardo da Vinci"],
    "The \"Mona Lisa\" was painted by the Renaissance master Leonardo da Vinci in the early 16th century; it hangs in the Louvre in Paris.",
  ],
  "general-9": [
    "\"Au\" is the symbol of which chemical element?",
    ["Silver", "Gold", "Aluminium", "Copper"],
    "Au comes from the Latin \"aurum\" (gold). Silver is Ag, copper is Cu, aluminium is Al.",
  ],
  "general-10": [
    "Roughly how fast does light travel in a vacuum?",
    ["300,000 km/s", "150,000 km/s", "30,000 km/s", "1,000,000 km/s"],
    "In a vacuum light travels at about 300,000 km per second (more precisely, 299,792 km/s).",
  ],
  "general-11": [
    "How many bones are in an adult human skeleton?",
    null,
    "An adult skeleton has 206 bones. Babies have about 300 — some of them fuse together as they grow.",
  ],
  "general-12": [
    "Which river, one of the longest in the world, flows through Africa?",
    ["Congo", "Niger", "Zambezi", "Nile"],
    "The Nile is Africa's longest river (about 6,650 km); it flows into the Mediterranean Sea.",
  ],
};
