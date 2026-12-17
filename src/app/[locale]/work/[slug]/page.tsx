import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "next-view-transitions";
import { PROJECTS, TYPE_LABELS, getProject } from "@/data/projects";
import { CASES, getCase } from "@/data/cases";
import { LOCALES, dict, type Locale } from "@/lib/i18n";
import ProjectArt from "@/components/ProjectArt";

const STATION_SIZE: Record<string, [number, number]> = {
  "dr-nutrition": [1000, 1393], eshaar: [1000, 1114], "join-me": [1000, 1014], telecare: [1000, 843], "trip-tick": [1000, 843],
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PROJECTS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const ar = locale === "ar";
  const c = getCase(slug);
  return {
    title: ar && p.titleAr ? p.titleAr : p.title,
    description: ar ? p.lineAr : p.line,
    alternates: { canonical: `/${locale}/work/${slug}`, languages: { en: `/en/work/${slug}`, ar: `/ar/work/${slug}` } },
    openGraph: c ? { images: [{ url: c.boards[0].src, width: c.boards[0].w, height: c.boards[0].h }] } : undefined,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: lc, slug } = await params;
  const locale = lc as Locale;
  const p = getProject(slug);
  if (!p) notFound();
  const t = dict(locale);
  const ar = locale === "ar";
  const L = (x: { en: string; ar: string }) => (ar ? x.ar : x.en);
  const c = getCase(slug);
  const title = ar && p.titleAr ? p.titleAr : p.title;
  const st = STATION_SIZE[slug];

  const heroArt = (
    <div className="relative overflow-hidden rounded-[22px] bg-paper-2 shadow-[0_30px_60px_-30px_rgba(60,30,10,.35)] ring-1 ring-ink/5"
      style={{ aspectRatio: st ? `${st[0]} / ${st[1]}` : "4 / 5", viewTransitionName: `cover-${slug}` }}>
      {st ? <Image src={`/img/station/${slug}-final.webp`} alt={title} fill priority sizes="(min-width: 768px) 45vw, 92vw" className="object-cover" />
        : <ProjectArt p={p} sizes="(min-width: 768px) 45vw, 92vw" priority locale={locale} />}
    </div>
  );

  const metaRows = c
    ? c.meta.map((m) => [L(m.label), L(m.value)])
    : [[t.project.role, p.role], [t.project.platforms, p.platforms], [t.project.year, p.years], ...(p.client ? [[t.project.client, p.client]] : [])];

  const idx = CASES.findIndex((x) => x.slug === slug);
  const next = c ? CASES[(idx + 1) % CASES.length] : null;
  const nextP = next ? getProject(next.slug)! : null;

  return (
    <article className="mx-auto max-w-[1400px] px-5 pt-32 md:px-10 md:pt-40">
      <Link href={`/${locale}/work`} className="kicker link-u">← {t.caseStudy.back}</Link>

      <header className="mt-8 grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          <p className="kicker">{TYPE_LABELS[p.type][locale]} · {p.years}</p>
          <h1 className="mt-4 font-display text-[clamp(44px,6.2vw,104px)] font-extrabold leading-[.9] break-words tracking-[-.045em]">{title}</h1>
          <p className="mt-6 font-serif text-[clamp(26px,3vw,40px)] italic leading-tight text-copper">{c ? L(c.headline) : ar ? p.lineAr : p.line}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 text-[14px]">
            {metaRows.map(([k, v]) => (
              <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="md:col-span-6">{heroArt}</div>
      </header>

      {c ? (
        <>
          <section className="mt-28 grid gap-8 md:grid-cols-12">
            <h2 className="kicker md:col-span-3">{t.caseStudy.problem}</h2>
            <p className="text-[clamp(20px,2vw,28px)] leading-snug md:col-span-8">{L(c.problem)}</p>
          </section>

          <section className="mt-20 grid gap-4 border-y border-line py-10 sm:grid-cols-2 md:grid-cols-4">
            {c.facts.map((f) => (
              <div key={f.value + f.label.en}>
                <p className="font-display text-[56px] font-extrabold leading-none tracking-[-.04em] text-copper">{f.value}</p>
                <p className="mt-2 text-[14px] text-ink-2">{L(f.label)}</p>
              </div>
            ))}
          </section>

          <section className="mt-24 grid gap-8 md:grid-cols-12">
            <h2 className="kicker md:col-span-3">{t.caseStudy.process}</h2>
            <ol className="grid gap-10 md:col-span-8 md:grid-cols-3">
              {c.process.map((s, i) => (
                <li key={i} className="border-t border-ink pt-4">
                  <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 font-display text-[22px] font-bold leading-tight">{L(s.title)}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{L(s.body)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-24 grid gap-8 md:grid-cols-12">
            <h2 className="kicker md:col-span-3">{t.caseStudy.decisions}</h2>
            <ol className="grid gap-6 md:col-span-8">
              {c.decisions.map((d, i) => (
                <li key={i} className="grid gap-2 rounded-2xl bg-paper-2/80 p-6 md:grid-cols-[1fr_1.6fr] md:gap-8 md:p-8">
                  <h3 className="font-display text-[24px] font-bold leading-tight"><span className="me-2 text-copper">{i + 1}.</span>{L(d.title)}</h3>
                  <p className="text-[16px] leading-relaxed text-ink-2">{L(d.body)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-28">
            <h2 className="kicker">{t.caseStudy.screens}</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-8">
              {c.boards.map((b, i) => (
                <figure key={b.src} className={i === 0 ? "md:col-span-2 md:mx-auto md:w-2/3" : ""}>
                  <Image src={b.src} alt={L(b.caption)} width={b.w} height={b.h} sizes="(min-width: 768px) 50vw, 92vw" loading="lazy"
                    className="h-auto w-full rounded-[18px] ring-1 ring-ink/5" />
                  <figcaption className="mt-3 text-[14px] text-muted">{L(b.caption)}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section className="mt-28 grid gap-8 md:grid-cols-12">
            <h2 className="kicker md:col-span-3">{t.caseStudy.result}</h2>
            <p className="text-[clamp(20px,2vw,28px)] leading-snug md:col-span-8">{L(c.result)}</p>
          </section>
        </>
      ) : (
        <section className="mt-24 grid gap-8 md:grid-cols-12">
          <h2 className="kicker md:col-span-3">{t.project.overview}</h2>
          <div className="md:col-span-8">
            <p className="text-[clamp(20px,2vw,28px)] leading-snug">{ar ? p.lineAr : p.line}</p>
            <p className="mt-6 text-ink-2">{t.project.soon}</p>
          </div>
        </section>
      )}

      {p.behance && (
        <p className="mt-16">
          <a href={p.behance} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-ink px-5 py-3 text-[15px] transition-colors hover:bg-ink hover:text-paper">
            {c ? t.caseStudy.behance : t.project.behance} <span aria-hidden>↗</span>
          </a>
        </p>
      )}

      {next && nextP && next.slug !== slug && (
        <Link href={`/${locale}/work/${next.slug}`} className="group mt-32 block border-t border-ink pt-8">
          <span className="kicker">{t.caseStudy.next}</span>
          <span className="mt-3 block font-display text-[clamp(44px,8vw,120px)] font-extrabold leading-[.9] tracking-[-.04em] transition-colors group-hover:text-copper">
            {ar && nextP.titleAr ? nextP.titleAr : nextP.title} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </span>
        </Link>
      )}
    </article>
  );
}
