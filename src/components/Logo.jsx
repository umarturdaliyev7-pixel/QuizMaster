/**
 * Logo — QuizMaster logotipi.
 * Belgi: binafsha "squircle" ichida oq gap pufakchasi va savol belgisi,
 * burchakda sariq yulduzcha (to'g'ri javob / g'alaba ramzi).
 *
 * @param {boolean} [withText=true] yonida "QuizMaster" yozuvi ko'rinsinmi
 * @param {string}  [className]     o'lcham uchun klass (belgi uchun)
 */
export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="qm-grad" x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9B82FF" />
          <stop offset="1" stopColor="#6743EE" />
        </linearGradient>
      </defs>
      {/* Asos */}
      <rect x="1" y="3" width="44" height="44" rx="14" fill="url(#qm-grad)" />
      {/* Gap pufakchasi */}
      <path
        d="M15 12h16a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-9l-6.5 5.5V35.4A8 8 0 0 1 7 28v-8a8 8 0 0 1 8-8z"
        fill="#fff"
      />
      {/* Savol belgisi */}
      <path
        d="M19 20.2a4.2 4.2 0 1 1 6 3.8c-1.2.6-2 1.6-2 2.9v.6"
        stroke="#6743EE"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="23" cy="31.6" r="2" fill="#6743EE" />
      {/* Yulduzcha */}
      <path d="M41 0.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1-5.1-1.9 5.1-1.9z" fill="#FFC93C" />
    </svg>
  );
}

export default function Logo({ withText = true, className, textClassName = "" }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={className} />
      {withText && (
        <span className={`text-xl font-black tracking-tight text-base-content ${textClassName}`}>QuizMaster</span>
      )}
    </span>
  );
}
