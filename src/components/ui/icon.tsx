import {
  BookOpen,
  Boxes,
  Calculator,
  Car,
  Cog,
  Cpu,
  Factory,
  FlaskConical,
  Gauge,
  Handshake,
  HeartPulse,
  Leaf,
  Lightbulb,
  Lock,
  type LucideProps,
  PenTool,
  Rocket,
  Ruler,
  Settings2,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  Wrench,
} from "lucide-react";

// Icons referenced by name from data files (catalog.ts), so content stays plain data.
const icons = {
  BookOpen,
  Boxes,
  Calculator,
  Car,
  Cog,
  Cpu,
  Factory,
  FlaskConical,
  Gauge,
  Handshake,
  HeartPulse,
  Leaf,
  Lightbulb,
  Lock,
  PenTool,
  Rocket,
  Ruler,
  Settings2,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  Wrench,
};

export type IconName = keyof typeof icons;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = icons[name];
  return <Component size={20} strokeWidth={1.75} aria-hidden {...props} />;
}
