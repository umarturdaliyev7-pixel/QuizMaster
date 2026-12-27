/**
 * Confetti — yaxshi natijadan keyin bir martalik konfetti (faqat CSS).
 * Tasodifiylik o'rniga indeksdan hisoblangan "psevdo-tasodifiy" qiymatlar ishlatiladi,
 * shuning uchun render toza (pure) qoladi. "Harakatni kamaytirish" sozlamasida ko'rsatilmaydi.
 */
const COLORS = ["#7b5cf5", "#ffc93c", "#3fcb91", "#ff8b4c", "#9fd3ff", "#ff5c7a"];
const PIECES = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 37) % 100, // gorizontal joylashuv, %
  delay: ((i * 53) % 60) / 100, // 0–0.6 s
  duration: 1.8 + ((i * 29) % 12) / 10, // 1.8–2.9 s
  rotate: (i * 71) % 360,
  color: COLORS[i % COLORS.length],
  wide: i % 3 === 0,
}));

export default function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute -top-4 block rounded-sm"
          style={{
            left: `${p.left}%`,
            width: p.wide ? 12 : 7,
            height: p.wide ? 7 : 12,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--rot": `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
