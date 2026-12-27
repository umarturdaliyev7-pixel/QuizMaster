/**
 * ProgressChart — oxirgi testlar natijasi (foizda) vaqt bo'yicha: chiziqli grafik.
 *
 *  - Bitta qator, shuning uchun afsona (legend) yo'q: sarlavha nimani ko'rsatishini aytadi.
 *  - Chiziq 2px, ostida 10% shaffof maydon, uzuq chiziq — o'rtacha natija.
 *  - Sichqoncha yoki klaviatura (← →) bilan nuqta tanlanadi va izoh chiqadi.
 *  - Barcha qiymatlar "Jadval ko'rinishi"da ham bor — izohga bog'liq emas.
 *
 * @param {object[]} rows  foydalanuvchi natijalari ({ date, percent, score, categoryName })
 */
import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { formatDate } from "../utils/quizUtils";

/** Grafikda ko'rsatiladigan oxirgi testlar soni */
const CHART_POINTS = 20;

const HEIGHT = 208; // chizma balandligi (o'q yozuvlari bilan birga)
const PAD = { top: 16, right: 46, bottom: 28, left: 42 };
const TICKS = [0, 50, 100];
const TOOLTIP_HALF = 76; // izoh kengligining yarmi (chetga chiqib ketmasligi uchun)

/** "15.12.2026, 14:30" → "15.12" */
const shortDate = (iso) => formatDate(iso).slice(0, 5);

export default function ProgressChart({ rows }) {
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null); // tanlangan nuqta indeksi

  // Haqiqiy kenglik bo'yicha chizamiz: chiziq va yozuvlar har ekranda bir xil o'lchamda qoladi
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const points = [...rows].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-CHART_POINTS);
  const n = points.length;
  const avg = n ? Math.round(points.reduce((s, r) => s + r.percent, 0) / n) : 0;

  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (n === 1 ? plotW / 2 : (i * plotW) / (n - 1));
  const y = (p) => PAD.top + plotH * (1 - p / 100);

  const line = points.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(r.percent).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

  const last = points[n - 1];
  const lastY = last ? y(last.percent) : 0;
  const avgY = y(avg);
  // O'rtacha yozuvi oxirgi nuqtaga tegmasligi uchun chiziqning qarama-qarshi tomonida
  const avgLabelY = lastY < avgY ? avgY + 15 : avgY - 7;

  /** Sichqoncha qaysi testga eng yaqin */
  const pick = (clientX) => {
    if (n < 2 || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const i = Math.round(((clientX - rect.left - PAD.left) / plotW) * (n - 1));
    setActive(Math.min(n - 1, Math.max(0, i)));
  };

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      setActive((i) => Math.min(n - 1, Math.max(0, (i ?? n - 1) + step)));
    } else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Escape") setActive(null);
  };

  const current = active !== null ? points[active] : null;
  const tipLeft = current ? Math.min(Math.max(x(active), TOOLTIP_HALF), Math.max(TOOLTIP_HALF, width - TOOLTIP_HALF)) : 0;

  return (
    <div>
      <div
        ref={boxRef}
        className="relative rounded-2xl outline-offset-4"
        style={{ height: HEIGHT }}
        role="group"
        tabIndex={0}
        aria-label={t("Natijalar grafigi: oxirgi {n} ta test, o'rtacha {avg}%. Nuqtalarni chap va o'ng strelkalar bilan ko'ring.", { n, avg })}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((i) => i ?? n - 1)}
        onBlur={() => setActive(null)}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => {
          // Klaviatura bilan tanlangan nuqta sichqoncha chiqib ketganda yo'qolmaydi
          if (document.activeElement !== boxRef.current) setActive(null);
        }}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} className="block select-none" aria-hidden="true">
            {/* To'r chiziqlari va Y o'qi yozuvlari */}
            {TICKS.map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={PAD.left + plotW} y1={y(tick)} y2={y(tick)} className="stroke-base-300" strokeWidth={1} />
                <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-base-content/60 text-xs font-bold tabular-nums">
                  {tick}%
                </text>
              </g>
            ))}

            {/* Maydon va chiziq */}
            <path d={area} className="fill-primary" fillOpacity={0.1} />
            <path d={line} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

            {/* O'rtacha natija — uzuq chiziq, nomi va qiymati bilan */}
            <line
              x1={PAD.left}
              x2={PAD.left + plotW}
              y1={avgY}
              y2={avgY}
              className="stroke-base-content/50"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
            <text
              x={PAD.left + plotW - 4}
              y={avgLabelY}
              textAnchor="end"
              className="fill-base-content/70 stroke-base-100 text-xs font-bold"
              strokeWidth={4}
              paintOrder="stroke"
            >
              {t("O'rtacha {n}%", { n: avg })}
            </text>

            {/* Tanlangan nuqta: vertikal chiziq */}
            {current && (
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + plotH} className="stroke-base-content/30" strokeWidth={1} />
            )}

            {/* Oxirgi nuqta va uning qiymati */}
            <circle cx={x(n - 1)} cy={lastY} r={4} className="fill-primary stroke-base-100" strokeWidth={2} />
            <text x={x(n - 1) + 9} y={lastY + 4} className="fill-base-content text-xs font-black tabular-nums">
              {last.percent}%
            </text>

            {current && active !== n - 1 && (
              <circle cx={x(active)} cy={y(current.percent)} r={5} className="fill-primary stroke-base-100" strokeWidth={2} />
            )}

            {/* X o'qi: birinchi va oxirgi test sanasi */}
            <text x={x(0)} y={HEIGHT - 6} textAnchor={n === 1 ? "middle" : "start"} className="fill-base-content/60 text-xs font-bold tabular-nums">
              {shortDate(points[0].date)}
            </text>
            {n > 1 && (
              <text x={x(n - 1)} y={HEIGHT - 6} textAnchor="end" className="fill-base-content/60 text-xs font-bold tabular-nums">
                {shortDate(last.date)}
              </text>
            )}
          </svg>
        )}

        {/* Izoh (tooltip): avval qiymat, keyin fan va sana */}
        {current && (
          <div
            className="pointer-events-none absolute top-0 w-38 -translate-x-1/2 rounded-2xl bg-base-100 px-3 py-2 text-xs shadow-lg ring-1 ring-base-300"
            style={{ left: tipLeft }}
          >
            <p className="flex items-center gap-2 text-base font-black">
              <span className="h-0.5 w-3 rounded-full bg-primary" aria-hidden="true" />
              {current.percent}%
              <span className="text-xs font-bold text-base-content/60">{t("{n} ball", { n: current.score })}</span>
            </p>
            <p className="truncate font-bold">{current.categoryName}</p>
            <p className="text-base-content/60">{formatDate(current.date)}</p>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {current
            ? `${current.percent}%, ${t("{n} ball", { n: current.score })}, ${current.categoryName}, ${formatDate(current.date)}`
            : ""}
        </p>
      </div>

      {/* Jadval ko'rinishi — grafikdagi barcha qiymatlar */}
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-extrabold text-primary">{t("Jadval ko'rinishi")}</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>{t("Sana")}</th>
                <th>{t("Fan")}</th>
                <th className="text-right">{t("Natija")}</th>
                <th className="text-right">{t("Ball")}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...points].reverse().map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{formatDate(r.date)}</td>
                  <td>{r.categoryName}</td>
                  <td className="text-right font-bold">{r.percent}%</td>
                  <td className="text-right">{r.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
