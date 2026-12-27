/**
 * CategoryIcon — fan ikonkasi (lucide-react).
 * Fanning "icon" kalitini (Supabase'dagi categories.icon) haqiqiy SVG komponentga aylantiradi.
 * Mavjud kalitlar ro'yxati: data/questions.js → CATEGORY_ICONS.
 */
import {
  Atom,
  BookOpen,
  Calculator,
  CalendarDays,
  Dna,
  Dumbbell,
  Feather,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Leaf,
  Map as MapIcon,
  MessageSquareText,
  Monitor,
  Music,
  Palette,
  PenLine,
  Scale,
  Shapes,
  Sigma,
  Sparkles,
} from "lucide-react";

const ICONS = {
  calculator: Calculator,
  landmark: Landmark,
  languages: Languages,
  monitor: Monitor,
  globe: Globe2,
  book: BookOpen,
  flask: FlaskConical,
  atom: Atom,
  leaf: Leaf,
  music: Music,
  palette: Palette,
  dumbbell: Dumbbell,
  map: MapIcon,
  sigma: Sigma,
  shapes: Shapes,
  pen: PenLine,
  feather: Feather,
  speech: MessageSquareText,
  dna: Dna,
  scale: Scale,
  daily: CalendarDays,
  sparkles: Sparkles,
};

export default function CategoryIcon({ name, className = "h-6 w-6", strokeWidth = 2.2 }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
