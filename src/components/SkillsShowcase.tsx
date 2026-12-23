"use client";
import { Link } from "next-view-transitions";
import { PROJECTS } from "@/data/projects";
import { SKILLS, SKILL_GROUPS, skillsOf, type SkillGroup } from "@/data/skills";
import type { Locale } from "@/lib/i18n";

// What I do, grouped like a design process. Every skill names where it is shown (CV, LinkedIn, a case
// study), and skills that projects on this site show link to the work board filtered by that skill.
export default function SkillsShowcase({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const ar = locale === "ar";
  const count = (id: string) => PROJECTS.filter((p) => skillsOf(p.slug, p.type === "brand").includes(id as never)).length;
  const groups = Object.keys(SKILL_GROUPS) as SkillGroup[];
  return (
    <section aria-labelledby="skills-title" className={compact ? "mt-16" : "relative mx-auto mt-32 max-w-[1400px] px-5 md:px-10"}>
      {/* the phone rests up here, beside the heading, instead of flying across the list */}
      {!compact && <div aria-hidden className="pointer-events-none absolute end-[6vw] top-[-4svh] h-[34svh] w-[9vw]" data-phone="contact" data-phone-s=".36" data-phone-sm=".22" data-phone-r="4,-22,6" />}
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="kicker">{ar ? "المهارات" : "Skills"}</h2>
          {!compact && (
            <p id="skills-title" className="mt-4 max-w-3xl font-display text-[clamp(32px,4.4vw,64px)] font-extrabold leading-[.95] tracking-[-.035em]">
              {ar ? <>من أول مقابلة <span className="font-serif font-normal text-copper">إلى</span> آخر بكسل.</> : <>From the first interview <span className="font-serif italic font-normal text-copper">to</span> the last pixel.</>}
            </p>
          )}
          {compact && <span id="skills-title" className="sr-only">{ar ? "المهارات" : "Skills"}</span>}
        </div>
        <button type="button" data-magnet onClick={() => window.dispatchEvent(new Event("quick-contact"))}
          className="inline-flex w-fit items-center gap-3 rounded-full bg-copper px-6 py-3.5 text-[15px] text-paper transition-colors hover:bg-ink">
          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-paper opacity-70 motion-reduce:hidden" /><span className="relative inline-flex size-2 rounded-full bg-paper" /></span>
          {ar ? "متاح للتوظيف، تواصل معي" : "Available to hire. Contact me"}
        </button>
      </div>

      <div className={`mt-10 grid gap-10 ${compact ? "sm:grid-cols-2" : "md:grid-cols-4"}`}>
        {groups.map((g) => (
          <div key={g}>
            <h3 className="border-b border-ink pb-3 text-[13px] font-semibold uppercase tracking-[.12em] rtl:tracking-normal">{SKILL_GROUPS[g][locale]}</h3>
            <ul className="mt-3 grid gap-1">
              {SKILLS.filter((s) => s.group === g).map((s) => {
                const n = count(s.id);
                const name = <span className="text-[16px]">{s.name[locale]}</span>;
                const src = <span className="text-[11px] text-muted" dir="ltr">{s.src}</span>;
                return (
                  <li key={s.id}>
                    {n > 0 ? (
                      <Link href={`/${locale}/work?skill=${s.id}`} className="group flex flex-col rounded-lg px-2 py-1.5 transition-colors hover:bg-copper/10">
                        <span className="flex items-center justify-between gap-3">{name}<span className="font-mono text-[11px] text-copper opacity-60 transition-opacity group-hover:opacity-100">{n} {ar ? "مشروع" : n === 1 ? "project" : "projects"} <span className="inline-block rtl:-scale-x-100">→</span></span></span>
                        {src}
                      </Link>
                    ) : (
                      <span className="flex flex-col px-2 py-1.5">{name}{src}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-8 max-w-3xl text-[13px] text-muted">
        {ar
          ? "تحت كل مهارة مكان إثباتها: السيرة الذاتية، أو لينكدإن، أو دراسة حالة. مشروع نينجا مشروع جماعي ضمن معسكر كراديس لتجربة المستخدم."
          : "Under each skill is where it shows: my CV, LinkedIn or a case study. Ninja was a team project in the Cradis UX bootcamp."}
      </p>
    </section>
  );
}
