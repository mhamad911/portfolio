import type { Metadata } from "next";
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
      <h1 className="font-display text-[clamp(52px,10vw,160px)] font-extrabold leading-[.86] tracking-[-.045em]">{t.about.title}</h1>
      <div className="mt-14 grid gap-12 md:grid-cols-12">
        {/* Photo frame: the owner's own photo goes here once a large, clean version is supplied. */}
        <figure className="md:col-span-4">
          <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[22px] border border-dashed border-copper/50 bg-paper-2">
            <span className="font-serif text-[120px] italic leading-none text-copper/70">ma</span>
            <svg aria-hidden viewBox="0 0 100 125" className="absolute inset-0 size-full" preserveAspectRatio="none">
              <path d="M-5,100 C25,80 30,30 55,40 S90,10 105,20" fill="none" stroke="#9a4f22" strokeWidth=".5" />
            </svg>
          </div>
          <figcaption className="kicker mt-3">{t.about.photoNote}</figcaption>
        </figure>
        <div className="md:col-span-7 md:col-start-6">
          <p className="font-serif text-[clamp(28px,3.4vw,48px)] italic leading-[1.1] text-copper">{t.about.lead}</p>
          {t.about.body.map((p, i) => (
            <p key={i} className="mt-6 text-[18px] leading-relaxed text-ink-2">{p}</p>
          ))}

          <h2 className="kicker mt-16">{t.about.experience}</h2>
          <ol className="mt-4">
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
          <ul className="mt-4 flex flex-wrap gap-2">
            {SKILLS.map((s) => <li key={s} className="rounded-full border border-line px-4 py-2 text-[14px]">{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
