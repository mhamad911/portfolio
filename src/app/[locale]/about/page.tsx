import type { Metadata } from "next";
import Image from "next/image";
import Split from "@/components/Split";
import { dict, type Locale } from "@/lib/i18n";
import { EXPERIENCE, SKILLS } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale as Locale);
  return { title: t.about.title, description: t.about.lead, alternates: { canonical: `/${locale}/about`, languages: { en: "/en/about", ar: "/ar/about" } } };
}

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: lc } = await params;
  const locale = lc as Locale;
  const t = dict(locale);
  const ar = locale === "ar";
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-36 md:px-10 md:pt-44">
      <Split as="h1" text={t.about.title} className="font-display text-[clamp(52px,10vw,160px)] font-extrabold leading-[.86] tracking-[-.045em]" />
      <div data-phone-scope className="mt-14 grid gap-12 md:grid-cols-12">
        <figure data-build="Photo · 4:5" className="relative md:col-span-4">
          <div aria-hidden className="absolute -end-2 top-[8%] z-[2] h-[26svh] w-[18vw] md:-end-[5vw] md:h-[42svh] md:w-[8vw]" data-phone="hero" data-phone-s=".42" data-phone-sm=".24" data-phone-r="4,-28,8" data-phone-spin
            data-phone-t1={ar ? "محمد الشامي" : "Mhamad Alshame"} data-phone-t2={ar ? "مصمم منتجات وواجهات" : "Product & UI/UX designer"} />
          <div className="about-photo relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#ebdfcf]">
            <svg aria-hidden viewBox="0 0 100 125" className="absolute inset-0 z-0 size-full" preserveAspectRatio="none">
              <path d="M-5,40 C30,20 70,30 60,55 S10,80 40,95 S95,90 105,70" fill="none" stroke="#9a4f22" strokeWidth=".6" />
            </svg>
            <Image src="/img/me/about.webp" alt={ar ? "محمد الشامي يحمل دفتر رسم" : "Mhamad Alshame holding a sketchbook"} fill sizes="(min-width: 768px) 30vw, 92vw" className="z-[1] object-contain object-bottom" />
          </div>
          <figcaption className="kicker mt-3">{ar ? "دمشق · ٢٠٢٦" : "Damascus · 2026"}</figcaption>
        </figure>
        <div className="md:col-span-7 md:col-start-6">
          <div data-build="Frame · Story">
            <p className="font-serif text-[clamp(28px,3.4vw,48px)] italic leading-[1.1] text-copper">{t.about.lead}</p>
            {t.about.body.map((p, i) => (
              <p key={i} className="mt-6 text-[18px] leading-relaxed text-ink-2">{p}</p>
            ))}
          </div>

          <h2 className="kicker mt-16">{t.about.experience}</h2>
          <ol data-build="Auto layout · Experience" className="mt-4">
            {EXPERIENCE.map((e) => (
              <li key={e.org + e.dates} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line py-4">
                <span className="font-display text-[19px] font-bold">{ar ? e.role.ar : e.role.en}</span>
                <span className="font-mono text-[13px] text-muted" dir="ltr">{e.dates}</span>
                <span className="text-[15px] text-ink-2">{e.org} · {ar ? e.place.ar : e.place.en}</span>
              </li>
            ))}
          </ol>

          <h2 className="kicker mt-14">{t.about.education}</h2>
          <p className="mt-3 text-[17px]">{t.about.eduValue}</p>

          <h2 className="kicker mt-14">{t.about.skills}</h2>
          <ul data-build="Wrap · Skills" className="mt-4 flex flex-wrap gap-2">
            {SKILLS.map((s) => <li key={s} className="rounded-full border border-line px-4 py-2 text-[14px]">{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
