import type { Metadata } from "next";
import Split from "@/components/Split";
import ContactForm from "@/components/ContactForm";
import { dict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = dict(locale as Locale);
  return { title: t.contact.title, description: t.contact.lead, alternates: { canonical: `/${locale}/contact`, languages: { en: "/en/contact", ar: "/ar/contact" } } };
}

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: lc } = await params;
  const locale = lc as Locale;
  const t = dict(locale);
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-36 md:px-10 md:pt-44">
      <Split as="h1" text={t.contact.title} className="font-display text-[clamp(52px,10vw,160px)] font-extrabold leading-[.86] tracking-[-.045em]" />
      <div className="mt-12 grid gap-14 md:grid-cols-12">
        <div data-build="Frame · Contact" className="md:col-span-5">
          <p className="text-[20px] leading-relaxed text-ink-2">{t.contact.lead}</p>
          <h2 className="kicker mt-12">{t.contact.direct}</h2>
          <ul className="mt-4 grid gap-3 text-[17px]">
            <li><a className="link-u" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a className="link-u" href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a className="link-u" href={SITE.behance} target="_blank" rel="noopener">Behance</a></li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {SITE.calUrl && <a href={SITE.calUrl} target="_blank" rel="noopener" className="rounded-full bg-ink px-5 py-3 text-[15px] text-paper hover:bg-copper">{t.contact.book}</a>}
            {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener" className="rounded-full border border-ink px-5 py-3 text-[15px] hover:bg-ink hover:text-paper">{t.contact.whatsapp}</a>}
          </div>
        </div>
        <div data-build="Form · Message" className="md:col-span-6 md:col-start-7">
          <ContactForm locale={locale} />
        </div>
      </div>
    </div>
  );
}
