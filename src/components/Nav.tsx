"use client";
import { SITE } from "@/lib/site";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { dict, type Locale } from "@/lib/i18n";

export default function Nav({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const path = usePathname() || `/${locale}`;
  const other = locale === "en" ? "ar" : "en";
  const switched = path.replace(/^\/(en|ar)/, `/${other}`);
  const items = [
    { href: `/${locale}/work`, label: t.nav.work },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10 md:py-6" aria-label="Main">
        <Link href={`/${locale}`} className="group flex items-center gap-3" aria-label={locale === "ar" ? "محمد الشامي، الرئيسية" : "Mhamad Alshame, home"}>
          <span className="grid size-10 place-items-center rounded-full border border-ink/80 bg-paper/80 font-serif text-[19px] italic backdrop-blur transition-colors group-hover:bg-ink group-hover:text-paper">
            ma
          </span>
          <span dir="ltr" className="hidden rounded-full bg-paper/70 px-3 py-1.5 font-mono text-[12px] tracking-[.02em] backdrop-blur md:inline">{SITE.brand}</span>
        </Link>
        <div className="flex items-center gap-1 rounded-full border border-line bg-paper/75 p-1 text-[14px] backdrop-blur-md">
          {items.map((i) => {
            const active = path.startsWith(i.href);
            return (
              <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 transition-colors md:px-4 ${active ? "bg-ink text-paper" : "hover:bg-paper-2"}`}>
                {i.label}
              </Link>
            );
          })}
          <a href={switched} hrefLang={other} lang={other}
            className={`ms-1 rounded-full border border-copper/40 px-3 py-1.5 text-copper transition-colors hover:bg-copper hover:text-paper ${other === "ar" ? "font-[family-name:var(--font-cairo)]" : ""}`}>
            {t.langSwitch}
          </a>
        </div>
      </nav>
    </header>
  );
}
