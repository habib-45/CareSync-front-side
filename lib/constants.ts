export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const HOSPITAL = {
  name: "Fouad Al-Khateeb Hospital",
  shortName: "FAKH",
  city: "Cox's Bazar",
  address: "Hospital Road, Kolatoli, Cox's Bazar 4700, Bangladesh",
  affiliation: "Fouad Al-Khateeb Hospital, Cox's Bazar",
  hotline: "+880 341 523 100",
  emergency: "+880 341 523 999",
  email: "care@caresynchealth.com",
  supportEmail: "support@caresynchealth.com",
  mapEmbedUrl: "https://www.google.com/maps?q=Cox%27s+Bazar%2C+Bangladesh&output=embed",
};

export const DEPARTMENTS = [
  {
    slug: "cardiology",
    name: "Cardiology",
    tagline: "Heart & vascular care",
    description:
      "Preventive heart checks, hypertension and cholesterol management, arrhythmia and post-cardiac-event follow-up.",
    conditions: ["Chest discomfort", "High blood pressure", "Palpitations", "High cholesterol"],
  },
  {
    slug: "neurology",
    name: "Neurology",
    tagline: "Brain, spine & nerves",
    description:
      "Evaluation of headache and migraine, stroke risk, seizure disorders, neuropathy and memory concerns.",
    conditions: ["Migraine", "Seizures", "Stroke risk", "Numbness or tremor"],
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    tagline: "Child & adolescent health",
    description:
      "Newborn and child wellness visits, immunization guidance, pediatric infections, asthma and growth monitoring.",
    conditions: ["Child fever", "Growth & nutrition", "Childhood asthma", "Immunization"],
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    tagline: "Skin, hair & nails",
    description:
      "Evidence-based care for acne, eczema, psoriasis, hair fall, pigmentation and chronic skin allergies.",
    conditions: ["Acne", "Eczema", "Hair fall", "Skin allergy"],
  },
  {
    slug: "orthopedics",
    name: "Orthopedics",
    tagline: "Bones, joints & mobility",
    description:
      "Joint pain, sports injuries, fracture follow-up, osteoporosis and rehabilitation planning for all ages.",
    conditions: ["Knee pain", "Back pain", "Sports injury", "Fracture follow-up"],
  },
  {
    slug: "general-medicine",
    name: "General Medicine",
    tagline: "Everyday & preventive care",
    description:
      "Fever, diabetes, respiratory infections, routine health screening and whole-person primary care.",
    conditions: ["Fever & infection", "Diabetes", "Respiratory illness", "Health screening"],
  },
] as const;

export type DepartmentSlug = (typeof DEPARTMENTS)[number]["slug"];

export const DEPARTMENT_MAP: Record<string, { name: string; tagline: string; description: string; conditions: readonly string[] }> =
  Object.fromEntries(DEPARTMENTS.map((d) => [d.slug, d]));

export function departmentName(slug?: string | null): string {
  if (!slug) return "General";
  return DEPARTMENT_MAP[slug]?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export const APPOINTMENT_STATUS_STYLES: Record<string, { label: string; className: string; dot: string }> = {
  pending: {
    label: "Pending payment",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
    dot: "bg-amber-500",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/25",
    dot: "bg-sky-500",
  },
  "in-progress": {
    label: "In progress",
    className: "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25",
    dot: "bg-violet-500",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
    dot: "bg-rose-500",
  },
};

export const PAYMENT_STATUS_STYLES: Record<string, { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  },
  failed: {
    label: "Failed",
    className: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-neutral-200 text-neutral-700 border-neutral-300 dark:bg-neutral-500/15 dark:text-neutral-300 dark:border-neutral-500/25",
  },
  refunded: {
    label: "Refunded",
    className: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25",
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  },
};

export const VERIFICATION_STYLES: Record<string, { label: string; className: string }> = {
  approved: {
    label: "Approved",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  },
  pending: {
    label: "Pending review",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  },
  rejected: {
    label: "Rejected",
    className: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
  },
};

export const TICKET_STATUS_STYLES: Record<string, { label: string; className: string }> = {
  open: {
    label: "Open",
    className: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
  },
  "in-progress": {
    label: "In progress",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  },
};

export const URGENCY_STYLES: Record<string, { label: string; className: string }> = {
  emergency: {
    label: "Emergency — seek immediate care",
    className: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
  urgent: {
    label: "Urgent — see a doctor soon",
    className: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  routine: {
    label: "Routine — book a consultation",
    className: "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  },
  "self-care": {
    label: "Self-care & monitoring",
    className: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
};

export const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Highest rated" },
  { value: "experience", label: "Most experienced" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "name", label: "Name (A–Z)" },
];

export const CONSULTATION_MODES = ["In-Person", "Online"] as const;
