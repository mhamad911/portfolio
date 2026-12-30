// Skills, each with the evidence it comes from. No levels, percentages or ratings.
// Sources: CV = MY_Resume.pdf (Aug 2026), LI = LinkedIn experience, NINJA = Ninja grocery redesign
// (Cradis UX bootcamp graduation project 2025, a team project), DRN = DrNutrition case-study boards,
// SITE = the case studies on this site.
type L = { en: string; ar: string };

export type SkillGroup = "research" | "structure" | "ui" | "also";
export type SkillId =
  | "interviews" | "stakeholders" | "surveys" | "competitive" | "personas" | "affinity" | "journeys" | "prioritising" | "usability"
  | "ia" | "card-sorting" | "flows" | "requirements"
  | "wireframes" | "prototyping" | "design-systems" | "principles" | "accessibility" | "ui" | "rtl" | "figma"
  | "teaching" | "teamwork";

export interface Skill { id: SkillId; group: SkillGroup; name: L; src: string }

export const SKILL_GROUPS: Record<SkillGroup, L> = {
  research: { en: "UX research", ar: "أبحاث تجربة المستخدم" },
  structure: { en: "Structure & flows", ar: "الهيكلة ورحلات الاستخدام" },
  ui: { en: "UI design", ar: "تصميم الواجهات" },
  also: { en: "Also", ar: "وأيضاً" },
};

export const SKILLS: Skill[] = [
  { id: "interviews", group: "research", name: { en: "User interviews", ar: "مقابلات المستخدمين" }, src: "CV · LinkedIn · Ninja" },
  { id: "stakeholders", group: "research", name: { en: "Stakeholder interviews", ar: "مقابلات أصحاب المصلحة" }, src: "CV · LinkedIn · Ninja" },
  { id: "surveys", group: "research", name: { en: "Surveys", ar: "الاستبيانات" }, src: "Ninja" },
  { id: "competitive", group: "research", name: { en: "Competitive analysis", ar: "تحليل المنافسين" }, src: "CV · LinkedIn · Ninja · DrNutrition" },
  { id: "personas", group: "research", name: { en: "User personas", ar: "شخصيات المستخدمين" }, src: "LinkedIn · Ninja · DrNutrition" },
  { id: "affinity", group: "research", name: { en: "Affinity mapping", ar: "خرائط التقارب" }, src: "LinkedIn · Ninja" },
  { id: "journeys", group: "research", name: { en: "Journey maps", ar: "خرائط رحلة المستخدم" }, src: "CV · LinkedIn · Ninja" },
  { id: "prioritising", group: "research", name: { en: "Impact/effort & HMW", ar: "الأولويات و«كيف يمكننا»" }, src: "LinkedIn · Ninja" },
  { id: "usability", group: "research", name: { en: "Usability testing", ar: "اختبار قابلية الاستخدام" }, src: "LinkedIn" },
  { id: "ia", group: "structure", name: { en: "Information architecture", ar: "هيكلة المعلومات" }, src: "CV · DrNutrition" },
  { id: "card-sorting", group: "structure", name: { en: "Card sorting", ar: "فرز البطاقات" }, src: "LinkedIn · Ninja" },
  { id: "flows", group: "structure", name: { en: "User flows", ar: "مسارات المستخدم" }, src: "CV · LinkedIn · Ninja" },
  { id: "requirements", group: "structure", name: { en: "Requirements & use cases", ar: "المتطلبات وحالات الاستخدام" }, src: "LinkedIn" },
  { id: "wireframes", group: "ui", name: { en: "Wireframing", ar: "الإطارات السلكية" }, src: "CV · LinkedIn · Ninja · DrNutrition" },
  { id: "prototyping", group: "ui", name: { en: "Prototyping", ar: "النماذج التفاعلية" }, src: "CV · LinkedIn" },
  { id: "design-systems", group: "ui", name: { en: "Design systems", ar: "أنظمة التصميم" }, src: "CV · Ninja · DrNutrition" },
  { id: "principles", group: "ui", name: { en: "Design principles", ar: "مبادئ التصميم" }, src: "CV" },
  { id: "accessibility", group: "ui", name: { en: "Accessibility (WCAG)", ar: "إتاحة الوصول (WCAG)" }, src: "CV · LinkedIn" },
  { id: "ui", group: "ui", name: { en: "Mobile & web UI", ar: "واجهات الموبايل والويب" }, src: "LinkedIn · projects" },
  { id: "rtl", group: "ui", name: { en: "Arabic RTL & bilingual UI", ar: "واجهات عربية وثنائية اللغة" }, src: "projects" },
  { id: "figma", group: "ui", name: { en: "Figma", ar: "فيغما" }, src: "CV" },
  { id: "teaching", group: "also", name: { en: "Teaching UI/UX", ar: "تدريس UI/UX" }, src: "LinkedIn" },
  { id: "teamwork", group: "also", name: { en: "Teamwork & problem solving", ar: "العمل الجماعي وحل المشكلات" }, src: "CV" },
];

// which skills each project's own case study or files show
const NINJA: SkillId[] = ["interviews", "stakeholders", "surveys", "competitive", "personas", "affinity", "journeys", "prioritising", "card-sorting", "flows", "wireframes", "design-systems", "ui"];
export const PROJECT_SKILLS: Record<string, SkillId[]> = {
  "ninja-grocery": NINJA,
  "dr-nutrition": ["competitive", "personas", "ia", "flows", "wireframes", "design-systems", "ui", "rtl"],
  "maatouk-group": ["ia", "ui", "rtl"],
  menuva: ["flows", "design-systems", "ui", "rtl"],
  thobk: ["flows", "design-systems", "ui", "rtl"],
  louz: ["flows", "design-systems", "ui", "rtl"],
  "join-me": ["ia", "flows", "ui"],
  eshaar: ["flows", "ui"],
  "nova-ui-design-system": ["design-systems", "ui"],
  "project-r1": ["ia", "prototyping", "ui"],
};

export const skillsOf = (slug: string, isBrand: boolean): SkillId[] => PROJECT_SKILLS[slug] ?? (isBrand ? [] : ["ui"]);
export const getSkill = (id: string) => SKILLS.find((s) => s.id === id);
