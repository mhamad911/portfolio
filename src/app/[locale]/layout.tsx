import type { Metadata, Viewport } from "next";
import { Syne, Instrument_Serif, Cairo, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { ViewTransitions } from "next-view-transitions";
import InkTransition from "@/components/InkTransition";
import Extras from "@/components/Extras";
import QuickContact from "@/components/QuickContact";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";
import { LOCALES, isLocale, dir, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import GLStage from "@/components/GLStage";
import PhoneStage from "@/components/PhoneStage";
import Preloader from "@/components/Preloader";

const syne = Syne({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-syne", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic", "normal"], variable: "--font-instrument", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "800"], variable: "--font-cairo", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = { themeColor: "#f4ece1", colorScheme: "light" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === "ar";
  const title = ar ? `${SITE.brand} — محمد الشامي` : SITE.brand;
  const description = ar
    ? "مصمم منتجات وواجهات من دمشق. تطبيقات ولوحات تحكم ومواقع، من أول رسم حتى الشاشة النهائية."
    : "Product & UI/UX designer from Damascus. Mobile apps, dashboards and websites, from the first sketch to the final screen.";
  return {
    metadataBase: new URL(SITE.url),
    title: { default: title, template: `%s — ${SITE.brand}` },
    description,
    alternates: { canonical: `/${locale}`, languages: { en: "/en", ar: "/ar", "x-default": "/en" } },
    openGraph: { type: "website", siteName: SITE.brand, title, description, locale: ar ? "ar_SY" : "en_US" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  return (
    <ViewTransitions>
      <html lang={l} dir={dir(l)} suppressHydrationWarning className={`${syne.variable} ${instrument.variable} ${cairo.variable} ${inter.variable}`}>
        <body className="min-h-dvh">
          <script dangerouslySetInnerHTML={{ __html: "try{var q=new URLSearchParams(location.search).get('hero');if(q)sessionStorage.setItem('hero',q);var h=sessionStorage.getItem('hero');if(h==='2'||h==='3')document.documentElement.dataset.hero=h;}catch(e){}try{var c=new URLSearchParams(location.search).get('calm');if(c!==null)localStorage.setItem('calm',c==='0'?'':'1');if(localStorage.getItem('calm'))document.documentElement.classList.add('calm')}catch(e){}try{if(location.pathname.split('/').length<=2&&!sessionStorage.getItem('pl')&&!document.documentElement.classList.contains('calm'))document.documentElement.classList.add('pl')}catch(e){}" }} />
          <Preloader name={l === "ar" ? SITE.nameAr : SITE.name} skip={l === "ar" ? "تخطَّ" : "Skip"} />
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:bg-ink focus:text-paper focus:px-3 focus:py-2 focus:rounded">
            {l === "ar" ? "انتقل إلى المحتوى" : "Skip to content"}
          </a>
          <SmoothScroll />
          <Cursor />
          <GLStage />
          <InkTransition />
          <Extras />
          <PhoneStage />
          <Nav locale={l} />
          <main id="main" className="relative z-[1]">{children}</main>
          <Footer locale={l} />
          <QuickContact locale={l} />
          <Analytics />
        </body>
      </html>
    </ViewTransitions>
  );
}
