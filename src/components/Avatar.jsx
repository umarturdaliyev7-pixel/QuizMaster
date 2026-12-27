/**
 * Avatar — ism bosh harfi yozilgan rangli doira.
 * Rang ismga qarab doim bir xil tanlanadi.
 *
 * @param {string} name
 * @param {string} [size]  Tailwind o'lcham klassi (masalan, "w-10")
 * @param {string} [ring]  qo'shimcha klasslar (masalan, ramka)
 */
import { hashString } from "../utils/quizUtils";

const COLORS = ["bg-lilac", "bg-sun", "bg-peach", "bg-sky", "bg-mint"];

export default function Avatar({ name = "?", size = "w-10", ring = "", textSize = "text-base" }) {
  const color = COLORS[hashString(name) % COLORS.length];
  return (
    <div className="avatar avatar-placeholder">
      <div className={`${size} rounded-full ${color} text-[#1e1a3c] ${ring}`}>
        <span className={`${textSize} font-black`}>{name.charAt(0).toUpperCase()}</span>
      </div>
    </div>
  );
}
