"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "next-view-transitions";
import { PROJECTS, TYPE_LABELS, type Project, type ProjectType } from "@/data/projects";
import { dict, type Locale } from "@/lib/i18n";
import ProjectArt from "./ProjectArt";
import { SKILLS, skillsOf, type SkillId } from "@/data/skills";

// The project index, styled like a station departure board: one clean row per project, filters on top.
export default function DepartureBoard({ locale, limit, filters = true }: { locale: Locale; limit?: number; filters?: boolean }) {
  const t = dict(locale).board;
  const [type, setType] = useState<ProjectType | "all">("all");
  const [year, setYear] = useState<number | "all">("all");
  const [sort, setSort] = useState<"new" | "az">("new");
  const [skill, setSkill] = useState<SkillId | "all">("all");
  // ?skill=flows in the address opens the board already filtered (skill chips on Home and About link here)
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("skill");
    if (q && SKILLS.some((s) => s.id === q)) setSkill(q as SkillId);
  }, []);
  const pickSkill = (v: SkillId | "all") => {
    setSkill(v);
    const u = new URL(location.href);
    if (v === "all") u.searchParams.delete("skill"); else u.searchParams.set("skill", v);
    history.replaceState(history.state, "", u);
  };
  const skillOpts = useMemo(() => SKILLS.filter((s) => PROJECTS.some((p) => skillsOf(p.slug, p.type === "brand").includes(s.id))), []);
  const [hover, setHover] = useState<Project | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const years = useMemo(() => [...new Set(PROJECTS.map((p) => p.year))].sort((a, b) => b - a), []);
  const types = useMemo(() => (Object.keys(TYPE_LABELS) as ProjectType[]).filter((k) => PROJECTS.some((p) => p.type === k)), []);

  const rows = useMemo(() => {
    const order = new Map(PROJECTS.map((p, i) => [p.slug, i]));
    let r = PROJECTS.filter((p) => (type === "all" || p.type === type) && (year === "all" || p.year === year) && (skill === "all" || skillsOf(p.slug, p.type === "brand").includes(skill)));
    r = [...r].sort((a, b) =>
      sort === "az"
        ? (locale === "ar" && a.titleAr && b.titleAr ? a.titleAr.localeCompare(b.titleAr, "ar") : a.title.localeCompare(b.title))
        : b.year - a.year || Number(!!b.caseStudy) - Number(!!a.caseStudy) || order.get(a.slug)! - order.get(b.slug)!,
    );
    return limit ? r.slice(0, limit) : r;
  }, [type, year, sort, limit, locale, skill]);

  const lastX = useRef(0);
  const move = (e: React.MouseEvent) => {
    const box = listRef.current?.getBoundingClientRect();
    if (!box || !preview.current) return;
    const tilt = Math.max(-8, Math.min(8, (e.clientX - lastX.current) * 0.6));
    lastX.current = e.clientX;
    preview.current.style.transform = `translate(${e.clientX - box.left + 28}px, ${e.clientY - box.top - 130}px) rotate(${tilt}deg)`;
  };

  const status = (p: Project) => (p.caseStudy ? t.status.case : p.behance ? t.status.behance : t.status.archive);
  const key = `${type}-${year}-${sort}-${skill}`;

  return (
    <div>
      {filters && (
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={t.cols.type}>
            {(["all", ...types] as const).map((k) => (
              <button key={k} type="button" onClick={() => setType(k)} aria-pressed={type === k}
                className={`shrink-0 rounded-full border px-4 py-2 text-[14px] transition-colors ${type === k ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}>
                {k === "all" ? t.all : TYPE_LABELS[k][locale]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 text-[14px]">
            <label className="flex items-center gap-2">
              <span className="text-muted">{locale === "ar" ? "المهارة" : "Skill"}</span>
              <select value={skill} onChange={(e) => pickSkill(e.target.value as SkillId | "all")} data-skill-filter
                className={`max-w-[46vw] rounded-full border bg-paper px-3 py-2 ${skill === "all" ? "border-line" : "border-copper text-copper"}`}>
                <option value="all">{locale === "ar" ? "كل المهارات" : "Any skill"}</option>
                {skillOpts.map((s) => <option key={s.id} value={s.id}>{s.name[locale]}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-muted">{t.year}</span>
              <select value={year} onChange={(e) => setYear(e.target.value === "all" ? "all" : Number(e.target.value))}
                className="rounded-full border border-line bg-paper px-3 py-2">
                <option value="all">{t.anyYear}</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-muted">{t.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "az")} className="rounded-full border border-line bg-paper px-3 py-2">
                <option value="new">{t.newest}</option>
                <option value="az">{t.az}</option>
              </select>
            </label>
          </div>
        </div>
      )}

      <div ref={listRef} className="relative" onMouseMove={move} onMouseLeave={() => setHover(null)}>
        <div className="hidden grid-cols-[56px_1.6fr_1fr_1.2fr_80px_130px] gap-4 border-b border-ink pb-3 text-[11px] uppercase tracking-[.14em] text-muted md:grid rtl:tracking-normal rtl:text-[12px]">
          <span>{t.cols.no}</span><span>{t.cols.project}</span><span>{t.cols.type}</span><span>{t.cols.platform}</span><span>{t.cols.year}</span><span className="text-end">{t.cols.status}</span>
        </div>
        <ul key={key} aria-live="polite" className="[perspective:900px]">
          {rows.map((p, i) => (
            <li key={p.slug} className="flip-in border-b border-line" style={{ animationDelay: `${Math.min(i, 14) * 22}ms` }}>
              <Link href={`/${locale}/work/${p.slug}`} onMouseEnter={() => setHover(p)} onFocus={() => setHover(null)}
                className="group grid grid-cols-[40px_1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 transition-colors hover:bg-paper-2/70 md:grid-cols-[56px_1.6fr_1fr_1.2fr_80px_130px] md:py-5">
                <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[20px] font-bold leading-tight tracking-[-.01em] transition-colors group-hover:text-copper md:text-[24px]">
                  {locale === "ar" && p.titleAr ? p.titleAr : p.title}
                  <span className="mt-1 block font-[family-name:var(--font-body)] text-[13px] font-normal tracking-normal text-muted md:hidden">
                    {TYPE_LABELS[p.type][locale]} · {p.years}
                  </span>
                </span>
                <span className="hidden text-[14px] md:block">{TYPE_LABELS[p.type][locale]}</span>
                <span className="hidden text-[14px] text-ink-2 md:block">{p.platforms}</span>
                <span className="hidden font-mono text-[13px] md:block">{p.years}</span>
                <span className={`justify-self-end rounded-full px-3 py-1 text-[12px] ${p.caseStudy ? "bg-copper text-paper" : p.behance ? "border border-ink/30" : "text-muted"}`}>
                  {status(p)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {rows.length === 0 && <p className="py-10 text-muted">{t.none}</p>}

        <div ref={preview} aria-hidden data-phone-follow data-active={hover?.cover ? "1" : "0"} data-phone={hover?.cover ? "img:" + (hover.screen ?? hover.cover) : undefined} data-phone-device={hover?.device} data-phone-s=".34" className={`pointer-events-none absolute start-0 top-0 z-10 hidden w-[240px] md:block ${hover ? "opacity-100" : "opacity-0"}`} style={{ insetInlineStart: 0, left: 0, transition: "transform .45s cubic-bezier(.2,.8,.2,1), opacity .25s" }}>
          {hover && (
            <div key={hover.slug} className="board-peek relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-ink/10">
              <ProjectArt p={hover} sizes="220px" locale={locale} />
            </div>
          )}
        </div>
      </div>
      {!filters && <p className="mt-6 text-[14px] text-muted">{t.count(PROJECTS.length)}</p>}
    </div>
  );
}
