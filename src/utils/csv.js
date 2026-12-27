/**
 * CSV bilan ishlash: o'qish (import) va yozish (eksport).
 *
 * - Ajratuvchi avtomatik aniqlanadi: vergul, nuqtali vergul (Excel'ning ba'zi tillari) yoki Tab.
 * - Qo'shtirnoq ichidagi vergul, qator uzilishi va "" (qo'shtirnoq) to'g'ri o'qiladi.
 * - Eksport faylining boshida BOM bor — Excel o'zbekcha harflarni (o', g') buzmasdan ochadi.
 */

const DELIMITERS = [",", ";", "\t"];

/** Birinchi qatordagi (qo'shtirnoqdan tashqaridagi) belgilar soni bo'yicha ajratuvchini tanlash */
function detectDelimiter(text) {
  const counts = Object.fromEntries(DELIMITERS.map((d) => [d, 0]));
  let quoted = false;
  for (const ch of text) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && (ch === "\n" || ch === "\r")) break;
    else if (!quoted && ch in counts) counts[ch]++;
  }
  return DELIMITERS.reduce((best, d) => (counts[d] > counts[best] ? d : best), ",");
}

/**
 * CSV matnni qatorlarga ajratish.
 * @returns {string[][]} bo'sh qatorlarsiz
 */
export function parseCsv(input) {
  const text = input.replace(/^﻿/, "");
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/**
 * Excel'da formula sifatida bajarilib ketmasligi uchun (=, +, -, @ bilan boshlangan matn).
 * Sonlar o'zgarmaydi.
 */
function safeCell(value) {
  const text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) return `'${text}`;
  return text;
}

/** Qatorlarni CSV matnga aylantirish */
export function toCsv(rows) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const text = safeCell(value);
          return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(","),
    )
    .join("\r\n");
}

/** Faylni yuklab olish (brauzerda) */
export function downloadFile(filename, content, type = "text/csv;charset=utf-8") {
  const blob = new Blob([type.startsWith("text/csv") ? `﻿${content}` : content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
