/**
 * QuestionCard — savol matni va 4 ta variant (pill tugmalar).
 * Test sahnasi (.quiz-stage) ichida ishlatiladi.
 *
 * @param {object}      question  savol ({ question, options, answer })
 * @param {number|null} selected  tanlangan variant (vaqt tugasa — null)
 * @param {boolean}     answered  javob berildimi (yoki vaqt tugadimi)
 * @param {number[]}    [hidden]  50/50 yordamchisi yashirgan variantlar
 * @param {Function}    onSelect  variant tanlanganda: onSelect(index)
 */
import { Check, X } from "lucide-react";
import { t } from "../i18n";

const LETTERS = ["A", "B", "C", "D"];

export default function QuestionCard({ question, selected, answered, hidden = [], onSelect }) {
  /** Variant rangi holatga qarab: to'g'ri — yashil, tanlangan xato — qizil */
  const stateClass = (index) => {
    if (hidden.includes(index) && index !== question.answer) return "option-idle invisible";
    if (!answered) return "option-idle";
    if (index === question.answer) return "btn-success animate-pop";
    if (index === selected) return "btn-error";
    return "option-idle opacity-45";
  };

  return (
    <div className="animate-rise">
      <h2 className="text-2xl font-black leading-tight sm:text-4xl">{question.question}</h2>
      <p className="mb-4 mt-6 text-sm font-bold opacity-70">{t("Javobni tanlang")}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => !answered && onSelect(index)}
            // "disabled" / "aria-disabled" ishlatilmaydi: daisyUI ularni kulrang qilib,
            // yashil/qizil ranglarni yashiradi. Bosish pointer-events-none bilan bloklanadi.
            tabIndex={answered ? -1 : 0}
            className={`btn h-auto min-h-15 justify-start gap-3 rounded-full border-0 py-2.5 pl-2.5 pr-5 text-left text-base font-extrabold normal-case shadow-none transition-all duration-200 ${
              answered ? "pointer-events-none" : ""
            } ${stateClass(index)}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/8 text-sm font-black">
              {LETTERS[index]}
            </span>
            <span className="flex-1 whitespace-normal">{option}</span>
            {answered && index === question.answer && <Check className="h-5 w-5 shrink-0" strokeWidth={3} />}
            {answered && index === selected && index !== question.answer && <X className="h-5 w-5 shrink-0" strokeWidth={3} />}
          </button>
        ))}
      </div>
    </div>
  );
}
