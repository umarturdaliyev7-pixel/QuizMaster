/**
 * Challenge — do'st yuborgan bellashuv havolasi (/challenge/:kod).
 * Havolada fan, daraja, savollar soni, seed va do'stning natijasi bor.
 * "Bellashuvni boshlash" bosilganda aynan o'sha savollar o'sha tartibda tuziladi.
 */
import { Play, Swords } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import CategoryIcon from "../components/CategoryIcon";
import { useQuiz } from "../context/QuizContext";
import { getDifficulty } from "../data/questions";
import { t, useI18n } from "../i18n";
import { decodeChallenge } from "../utils/challenge";
import { MIXED, QUESTION_TIME, gradeLabel, poolFingerprint, questionPool } from "../utils/quizUtils";

/** Havola ishlamaganda ko'rsatiladigan karta */
function Problem({ title, text }) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-12 text-center sm:px-6">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-peach text-[#1e1a3c]">
        <Swords className="h-8 w-8" strokeWidth={2.4} />
      </span>
      <h1 className="mt-5 text-3xl font-black">{title}</h1>
      <p className="mt-2 font-semibold text-base-content/60">{text}</p>
      <Link to="/categories" className="btn btn-primary mt-6 rounded-full px-6">
        {t("O'zim test tanlayman")}
      </Link>
    </div>
  );
}

export default function Challenge() {
  const { code } = useParams();
  const { questions, getCategory, startQuiz } = useQuiz();
  useI18n(); // til almashganda qayta chizish
  const navigate = useNavigate();
  const challenge = decodeChallenge(code);

  if (!challenge) {
    return (
      <Problem
        title={t("Havola ishlamayapti")}
        text={t("Bellashuv havolasi buzilgan yoki to'liq nusxalanmagan. Do'stingizdan havolani qayta yuborishini so'rang.")}
      />
    );
  }

  const isMixed = challenge.category === MIXED;
  const category = isMixed
    ? { name: t("Aralash test"), icon: "sparkles", color: "bg-secondary" }
    : getCategory(challenge.category);

  if (!category) {
    return (
      <Problem
        title={t("Bu fan endi yo'q")}
        text={t("Do'stingiz ishlagan fan o'chirilgan. Boshqa fandan test tanlab, unga o'zingiz bellashuv yuboring.")}
      />
    );
  }

  const difficulty = getDifficulty(challenge.difficulty);
  // Admin savol qo'shgan yoki o'chirgan bo'lsa, savollar biroz farq qilishi mumkin
  const changed =
    poolFingerprint(questionPool(questions, challenge.category, challenge.grade)) !== challenge.fingerprint;

  const accept = () => {
    const ok = startQuiz({
      mode: isMixed ? "mixed" : "category",
      category: challenge.category,
      difficulty: challenge.difficulty,
      grade: challenge.grade,
      count: challenge.count,
      seed: challenge.seed,
      challenge: { name: challenge.name, score: challenge.score, correct: challenge.correct, total: challenge.total },
    });
    if (ok) navigate("/quiz");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
      <section className="quiz-stage rounded-[2.25rem] p-6 sm:p-10">
        <div className="flex items-center gap-4">
          <Avatar name={challenge.name} size="w-16" textSize="text-2xl" ring="ring-4 ring-white/40" />
          <div className="min-w-0">
            <p className="font-bold opacity-75">{t("Bellashuvga chaqiruv")}</p>
            <h1 className="text-3xl font-black leading-tight sm:text-4xl">{t("{name} sizni chaqirdi", { name: challenge.name })}</h1>
          </div>
        </div>

        <div className="mt-8 rounded-[1.75rem] bg-white/15 p-5">
          <p className="text-sm font-bold opacity-75">{t("{name} natijasi", { name: challenge.name })}</p>
          <p className="mt-1 text-5xl font-black tabular-nums text-secondary">{challenge.score}</p>
          <p className="font-bold opacity-80">
            {t("ball, {correct}/{total} to'g'ri javob", { correct: challenge.correct, total: challenge.total })}
          </p>
        </div>

        <ul className="mt-5 flex flex-wrap gap-2 text-sm font-extrabold">
          <li className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[#1e1a3c] ${category.color}`}>
            <CategoryIcon name={category.icon} className="h-4 w-4" /> {category.name}
          </li>
          {challenge.grade && <li className="rounded-full bg-white/15 px-3 py-1">{gradeLabel(challenge.grade)}</li>}
          <li className="rounded-full bg-white/15 px-3 py-1">
            {difficulty ? t("{level} daraja", { level: t(difficulty.label) }) : t("Aralash daraja")}
          </li>
          <li className="rounded-full bg-white/15 px-3 py-1">{t("{n} ta savol", { n: challenge.count })}</li>
          <li className="rounded-full bg-white/15 px-3 py-1">{t("har biriga {n} soniya", { n: QUESTION_TIME })}</li>
        </ul>

        <button
          type="button"
          className="btn btn-lg mt-8 w-full rounded-full border-0 bg-secondary text-secondary-content hover:bg-white sm:w-auto sm:px-10"
          onClick={accept}
        >
          <Play className="h-5 w-5" fill="currentColor" /> {t("Bellashuvni boshlash")}
        </button>
      </section>

      <p className="mt-4 px-2 text-sm font-semibold text-base-content/60">
        {t("Siz ham aynan shu savollarni oling. Ko'proq ball to'plagan g'olib bo'ladi, natijangiz reytingga ham qo'shiladi.")}
      </p>
      {changed && (
        <p role="note" className="mt-3 rounded-2xl bg-warning/20 px-4 py-2.5 text-sm font-bold">
          {t("Do'stingiz test ishlagandan keyin bu fandagi savollar o'zgargan. Savollaringiz uning savollaridan biroz farq qilishi mumkin.")}
        </p>
      )}
    </div>
  );
}
