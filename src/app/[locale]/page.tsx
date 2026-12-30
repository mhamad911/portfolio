import { Link } from "next-view-transitions";
import Hero from "@/components/Hero";
import Tunnel from "@/components/Tunnel";
import { type ShowItem } from "@/components/Showcase";
import ArchiveGallery, { type Card } from "@/components/ArchiveGallery";
import SkillsShowcase from "@/components/SkillsShowcase";
import DepartureBoard from "@/components/DepartureBoard";
import Split from "@/components/Split";
import { PROJECTS, getProject } from "@/data/projects";
import { dict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const FEATURED: { slug: string; w: number; h: number; accent: string; boards: string[] }[] = [
  { slug: "dr-nutrition", w: 1000, h: 1393, accent: "#6B2FA0", boards: ["/img/case/dr-nutrition/board-02.webp", "/img/case/dr-nutrition/board-06.webp"] },
  { slug: "eshaar", w: 1000, h: 1114, accent: "#3B5BDB", boards: ["/img/case/eshaar/board-03.webp", "/img/case/eshaar/board-05.webp"] },
  { slug: "join-me", w: 1000, h: 1014, accent: "#C8782A", boards: ["/img/case/join-me/board-08.webp", "/img/case/join-me/board-09.webp"] },
  { slug: "telecare", w: 1000, h: 843, accent: "#2F6FB0", boards: ["/img/cover/telecare.webp"] },
  { slug: "trip-tick", w: 1000, h: 843, accent: "#1D8A7A", boards: ["/img/cover/trip-tick.webp"] },
];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: lc } = await params;
  const locale = lc as Locale;
  const t = dict(locale);
  const ar = locale === "ar";

  const items: ShowItem[] = FEATURED.map(({ slug, w, h, accent, boards }) => {
    const p = getProject(slug)!;
    return {
      slug, w, h, accent, boards,
      title: ar && p.titleAr ? p.titleAr : p.title,
      line: ar ? p.lineAr : p.line,
      meta: `${p.role} · ${p.platforms} · ${p.years}`,
      href: `/${locale}/work/${slug}`,
      cta: p.caseStudy ? t.readCase : t.viewProject,
    };
  });

  // the archive line: real covers of other projects, woven with boards from the case studies
  const featured = new Set(FEATURED.map((s) => s.slug));
  const name = (slug: string) => { const p = getProject(slug)!; return ar && p.titleAr ? p.titleAr : p.title; };
  const covers: Card[] = PROJECTS.filter((p) => !featured.has(p.slug) && p.cover).map((p) => ({ src: p.cover!, title: ar && p.titleAr ? p.titleAr : p.title, kind: ar ? "شاشة" : "Screen", href: `/${locale}/work/${p.slug}` }));
  const boards: Card[] = ([["dr-nutrition", "03"], ["eshaar", "02"], ["join-me", "07"], ["dr-nutrition", "10"], ["eshaar", "06"], ["join-me", "08"], ["dr-nutrition", "07"], ["eshaar", "04"], ["maatouk-group", "03"], ["maatouk-group", "07"], ["menuva", "04"], ["menuva", "06"], ["thobk", "07"], ["thobk", "09"], ["louz", "04"], ["louz", "06"]] as const)
    .map(([slug, n]) => ({ src: `/img/case/${slug}/board-${n}.webp`, title: name(slug), kind: ar ? "لوحة" : "Board", href: `/${locale}/work/${slug}` }));
  const cards: Card[] = [];
  for (let i = 0; i < Math.max(covers.length, boards.length); i++) { if (covers[i]) cards.push(covers[i]); if (boards[i]) cards.push(boards[i]); }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    alternateName: [SITE.nameAr, SITE.brand],
    jobTitle: "Product & UI/UX Designer",
    url: `${SITE.url}/${locale}`,
    image: `${SITE.url}/img/me/hero.webp`,
    email: `mailto:${SITE.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
    worksFor: { "@type": "Organization", name: "IXCoders" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Al Sham Private University" },
    sameAs: [SITE.linkedin, SITE.behance],
  };

  const statement = ar
    ? "أصمّم المنتج كاملاً: من أول خط بالقلم، إلى الوايرفريم، إلى الشاشة التي يستخدمها الناس كل يوم."
    : "I design the whole product: from the first pencil line, to the wireframe, to the screen people open every day.";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero t={t.hero} locale={locale} />

      <section className="relative mx-auto max-w-[1400px] px-5 pt-28 md:px-10 md:pt-44">
        <div aria-hidden className="relative h-[36svh] md:absolute md:inset-y-0 md:end-[6vw] md:top-44 md:h-auto md:w-[16vw]">
          <div className="absolute inset-0" data-phone="statement" data-phone-s=".5" data-phone-sm=".3" data-phone-r="4,-30,-6" data-phone-spin
            data-phone-t1={ar ? "من أول خط بالقلم إلى الشاشة التي تفتحها كل يوم." : "From the first pencil line to the screen you open every day."} />
        </div>
        <Split as="p" text={statement}
          className="max-w-[1100px] md:max-w-[68%] font-display text-[clamp(30px,4.4vw,68px)] font-bold leading-[1.04] tracking-[-.03em] [&_.split-w:nth-child(n+1)]:text-ink" />
        <p className="mt-10 max-w-md text-[17px] leading-relaxed text-ink-2 md:ms-[42%]">{t.hero.intro}</p>
      </section>

      <Tunnel items={items} locale={locale}
        labels={{ ...t.stages, open: ar ? "افتح" : "Open", title: t.journey.title, note: t.journey.note }} />

      <ArchiveGallery cards={cards} locale={locale} title={t.ring.title} hint={ar ? "مرّر للتنقل" : "Scroll to travel"} />
      <SkillsShowcase locale={locale} />

      <section id="index" aria-labelledby="board-title" className="relative mx-auto max-w-[1400px] scroll-mt-24 px-5 pt-24 md:px-10 md:pt-36">
        <div aria-hidden className="absolute end-5 top-6 h-[22svh] w-[18vw] md:end-[30%] md:top-16 md:h-[30svh] md:w-[8vw]" data-phone="index" data-phone-s=".3" data-phone-sm=".18" data-phone-r="10,-30,10" data-phone-spin
          data-phone-t1={ar ? "الأعمال" : "Work"} data-phone-t2={t.board.count(PROJECTS.length)} />
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Split as="h2" text={t.board.title} className="font-display text-[clamp(44px,7vw,120px)] font-extrabold leading-[.9] tracking-[-.045em]" />
            <p className="mt-3 text-ink-2">{t.board.sub}</p>
          </div>
          <Link href={`/${locale}/work`} data-magnetic className="rounded-full bg-ink px-5 py-3 text-[14px] text-paper transition-colors hover:bg-copper">
            {t.board.count(PROJECTS.length)} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </Link>
        </div>
        <DepartureBoard locale={locale} limit={10} filters={false} />
      </section>
    </>
  );
}
