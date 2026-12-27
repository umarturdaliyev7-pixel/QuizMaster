import { useEffect, useRef, useState } from "react";

/**
 * O'yin soati: qolgan vaqtni hisoblaydi, vaqt tugaganda onEnd ni bir marta chaqiradi.
 * Vaqt Date.now() bo'yicha hisoblanadi (brauzer sekinlashsa ham to'g'ri qoladi).
 * penalize(ms) — jarima: qolgan vaqtni kamaytiradi.
 */
export function useGameClock(totalMs, onEnd) {
  const [left, setLeft] = useState(totalMs);
  const deadline = useRef(0);
  const endRef = useRef(onEnd);

  useEffect(() => {
    endRef.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    deadline.current = Date.now() + totalMs;
    const id = setInterval(() => {
      const ms = Math.max(0, deadline.current - Date.now());
      setLeft(ms);
      if (ms === 0) {
        clearInterval(id);
        endRef.current();
      }
    }, 100);
    return () => clearInterval(id);
  }, [totalMs]);

  const penalize = (ms) => {
    deadline.current -= ms;
  };

  return { left, penalize };
}
