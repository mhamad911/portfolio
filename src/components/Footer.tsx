import { Link } from "next-view-transitions";
import { dict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export default function Footer({ locale }: { locale: Locale }) {
  const t = dict(locale);
  return (
    <footer className="relative z-[1] mt-32 border-t border-line">
      <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-14 md:min-h-[92svh] md:grid-cols-[1.3fr_.8fr_1fr] md:px-10">
        <div>
          <p className="font-display text-[clamp(36px,6vw,84px)] font-extrabold leading-[.95] tracking-[-.03em]">
            {locale === "ar" ? <>لنصنع <span className="font-serif text-copper">شيئاً</span> معاً.</> : <>Let’s make <span className="font-serif italic font-normal text-copper">something</span> together.</>}
          </p>
          <Link href={`/${locale}/contact`} className="mt-8 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-paper transition-colors hover:bg-copper">
            {t.nav.contact} <span aria-hidden className="rtl:-scale-x-100">→</span>
          </Link>
        </div>
        {/* last stop: the phone lands here holding a "book a call" screen */}
        <div aria-hidden className="relative order-first h-[46svh] md:order-none md:h-[70svh]" data-phone="contact" data-phone-s=".66" data-phone-sm=".42" data-phone-r="0,-16,0" data-phone-spin
          data-phone-t1={locale === "ar" ? "لنتحدث." : "Let’s talk."} data-phone-t2={locale === "ar" ? "متاح للعمل" : "Open for work"} />
        <ul className="grid content-end gap-3 text-[15px]">
          <li><a className="link-u" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          <li><a className="link-u" href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a className="link-u" href={SITE.behance} target="_blank" rel="noopener">Behance</a></li>
          <li className="kicker pt-6">© {new Date().getFullYear()} · <span dir="ltr">{SITE.brand}</span> · {t.footer.made}</li>
        </ul>
      </div>
    </footer>
  );
}
