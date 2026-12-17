import { Baby, Bone, Brain, HeartPulse, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";

export interface DepartmentMeta {
  icon: LucideIcon;
  accent: string;
  iconBg: string;
  blurb: string;
  highlight: string;
}

export const DEPARTMENT_META: Record<string, DepartmentMeta> = {
  cardiology: {
    icon: HeartPulse,
    accent: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-100 dark:bg-rose-500/15",
    blurb: "Heart health, blood pressure & cholesterol",
    highlight: "ECG · ECHO · Hypertension clinic",
  },
  neurology: {
    icon: Brain,
    accent: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-100 dark:bg-violet-500/15",
    blurb: "Headache, stroke risk, seizures & nerves",
    highlight: "Migraine clinic · Stroke follow-up",
  },
  pediatrics: {
    icon: Baby,
    accent: "text-sky-600 dark:text-sky-400",
    iconBg: "bg-sky-100 dark:bg-sky-500/15",
    blurb: "Newborn, child growth & immunization",
    highlight: "Child fever · Asthma · Nutrition",
  },
  dermatology: {
    icon: Sparkles,
    accent: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-500/15",
    blurb: "Skin, hair, acne & allergy care",
    highlight: "Acne · Eczema · Hair fall",
  },
  orthopedics: {
    icon: Bone,
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
    blurb: "Joints, spine, sports injury & mobility",
    highlight: "Knee pain · Back pain · Fracture",
  },
  "general-medicine": {
    icon: Stethoscope,
    accent: "text-teal-600 dark:text-teal-400",
    iconBg: "bg-teal-100 dark:bg-teal-500/15",
    blurb: "Fever, diabetes, screening & primary care",
    highlight: "Diabetes clinic · Health screening",
  },
};

export const DEFAULT_DEPARTMENT_META: DepartmentMeta = {
  icon: Stethoscope,
  accent: "text-primary",
  iconBg: "bg-primary/10",
  blurb: "Specialist consultation",
  highlight: "In-person & online",
};

export function departmentMeta(slug?: string | null): DepartmentMeta {
  return (slug && DEPARTMENT_META[slug]) || DEFAULT_DEPARTMENT_META;
}
