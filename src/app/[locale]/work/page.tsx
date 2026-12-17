import type { Metadata } from "next";
import DepartureBoard from "@/components/DepartureBoard";
import { PROJECTS } from "@/data/projects";
import { dict, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale as Locale);
  return { title: t.board.title, description: t.board.sub, alternates: { canonical: `/${locale}/work`, languages: { en: "/en/work", ar: "/ar/work" } } };
}

export default async function Work({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: lc } = await params;
  const locale = lc as Locale;
  const t = dict(locale);
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-36 md:px-10 md:pt-44">
      <p className="kicker">{t.board.count(PROJECTS.length)}</p>
      <h1 className="mt-4 font-display text-[clamp(52px,10vw,160px)] font-extrabold leading-[.86] tracking-[-.045em]">{t.board.title}</h1>
      <p className="mb-14 mt-5 max-w-xl text-[18px] text-ink-2">{t.board.sub}</p>
      <DepartureBoard locale={locale} />
    </div>
  );
}
