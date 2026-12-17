import { Link } from "next-view-transitions";
import ThreadJourney, { type StationData } from "@/components/ThreadJourney";
import RingCarousel from "@/components/RingCarousel";
import DepartureBoard from "@/components/DepartureBoard";
import { PROJECTS, getProject } from "@/data/projects";
import { dict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const STATIONS: { slug: string; w: number; h: number }[] = [
  { slug: "dr-nutrition", w: 1000, h: 1393 },
  { slug: "eshaar", w: 1000, h: 1114 },
  { slug: "join-me", w: 1000, h: 1014 },
  { slug: "telecare", w: 1000, h: 843 },
  { slug: "trip-tick", w: 1000, h: 843 },
];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: lc } = await params;
  const locale = lc as Locale;
  const t = dict(locale);
  const ar = locale === "ar";

  const stations: StationData[] = STATIONS.map(({ slug, w, h }) => {
    const p = getProject(slug)!;
    return {
      slug, w, h,
      title: ar && p.titleAr ? p.titleAr : p.title,
      line: ar ? p.lineAr : p.line,
      meta: `${p.role} · ${p.platforms} · ${p.years}`,
      href: `/${locale}/work/${slug}`,
      cta: p.caseStudy ? t.readCase : t.viewProject,
    };
  });

  const featured = new Set(STATIONS.map((s) => s.slug));
  const ring = PROJECTS.filter((p) => !featured.has(p.slug)).slice(0, 14);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    alternateName: SITE.nameAr,
    jobTitle: "Product & UI/UX Designer",
    url: `${SITE.url}/${locale}`,
    email: `mailto:${SITE.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
    worksFor: { "@type": "Organization", name: "IXCoders" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Al Sham Private University" },
    sameAs: [SITE.linkedin, SITE.behance],
  };

  const hero = (
    <section className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-center px-5 pb-20 pt-32 md:px-10">
      <p className="kicker">{t.hero.kicker}</p>
      <h1 className="mt-6 font-display font-extrabold leading-[.86] tracking-[-.045em]">
        <span className="block text-[clamp(40px,11.6vw,200px)]">{t.hero.name}</span>
        <span className="mt-3 block text-[clamp(30px,5.2vw,84px)] tracking-[-.03em]">
          <span className="font-serif font-normal italic tracking-normal text-copper">{t.hero.verb}</span>{" "}
          <span className="font-bold">{t.hero.rest}</span>
        </span>
      </h1>
      <div className="mt-12 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <p className="max-w-xl text-[18px] leading-relaxed text-ink-2">{t.hero.intro}</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-4 py-2 text-[14px]">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#5c8a4a] opacity-60 motion-reduce:hidden" /><span className="relative inline-flex size-2 rounded-full bg-[#5c8a4a]" /></span>
            {t.hero.status}
          </span>
          <a href="#index" className="rounded-full border border-ink px-4 py-2 text-[14px] transition-colors hover:bg-ink hover:text-paper">{t.hero.skip}</a>
        </div>
      </div>
      <p className="kicker absolute bottom-8 start-5 md:start-10" data-thread-start>{t.hero.scroll} ↓</p>
    </section>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ThreadJourney locale={locale} hero={hero} stations={stations}
        labels={{ ...t.stages, station: t.station, title: t.journey.title, note: t.journey.note }} />
      <RingCarousel items={ring} locale={locale} title={t.ring.title} hint={t.ring.hint} />
      <section id="index" aria-labelledby="board-title" className="mx-auto max-w-[1400px] scroll-mt-24 px-5 md:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="board-title" className="font-display text-[clamp(40px,6vw,96px)] font-extrabold leading-[.9] tracking-[-.04em]">{t.board.title}</h2>
            <p className="mt-3 text-ink-2">{t.board.sub}</p>
          </div>
          <Link href={`/${locale}/work`} className="rounded-full bg-ink px-5 py-3 text-[14px] text-paper transition-colors hover:bg-copper">
            {t.board.count(PROJECTS.length)} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </Link>
        </div>
        <DepartureBoard locale={locale} limit={10} filters={false} />
      </section>
    </>
  );
}
