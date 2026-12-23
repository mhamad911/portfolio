"use client";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import type { Locale } from "@/lib/i18n";

// Always-there "Contact me" button with a small panel: a three-field form (same /api/contact route as
// the contact page), copy email, LinkedIn, and WhatsApp once a number is set in SITE.whatsapp.
// Opens from the button, from any window "quick-contact" event (skills CTA, clicking the phone), Esc closes.
export default function QuickContact({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("quick-contact", show);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("quick-contact", show); window.removeEventListener("keydown", esc); };
  }, []);
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus();
    else if (state === "ok") setState("idle");
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, kind: "quick" }) });
      if (res.ok) { setState("ok"); form.reset(); } else setState("error");
    } catch { setState("error"); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(SITE.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { location.href = `mailto:${SITE.email}`; }
  };
  const field = "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-[15px] outline-none transition-colors focus:border-copper";

  return (
    <div className="quick-contact fixed bottom-[max(18px,env(safe-area-inset-bottom))] end-[max(18px,env(safe-area-inset-right))] z-[90] print:hidden">
      <div ref={panel} role="dialog" aria-modal="false" aria-labelledby="qc-title" hidden={!open}
        className="qc-panel absolute bottom-[calc(100%+12px)] end-0 w-[min(92vw,360px)] rounded-[22px] border border-line bg-paper p-5 shadow-[0_30px_70px_-25px_rgba(60,30,10,.45)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p id="qc-title" className="font-display text-[22px] font-extrabold leading-tight tracking-[-.02em]">{ar ? "لنتحدث الآن" : "Let’s talk now"}</p>
            <p className="mt-1 text-[13px] text-ink-2">{ar ? "متاح لوظيفة بدوام كامل أو مشروع حر. أرد خلال يومي عمل." : "Open to full-time roles and freelance projects. I reply within two working days."}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label={ar ? "إغلاق" : "Close"} className="grid size-8 shrink-0 place-items-center rounded-full border border-line hover:border-ink">×</button>
        </div>

        {state === "ok" ? (
          <p role="status" className="mt-5 rounded-xl bg-copper/10 p-4 text-[15px]">{ar ? "وصلت رسالتك، شكراً! سأرد قريباً." : "Got it, thank you! I’ll reply soon."}</p>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-2.5">
            <input name="name" required autoComplete="name" placeholder={ar ? "اسمك" : "Your name"} className={field} />
            <input name="email" type="email" required autoComplete="email" dir="ltr" placeholder={ar ? "بريدك الإلكتروني" : "Your email"} className={field} />
            <textarea name="message" required rows={3} placeholder={ar ? "ما المشروع أو الوظيفة؟" : "What’s the role or project?"} className={field} />
            <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <button type="submit" disabled={state === "sending"} className="rounded-full bg-ink px-5 py-3 text-[15px] text-paper transition-colors hover:bg-copper disabled:opacity-60">
              {state === "sending" ? (ar ? "جارٍ الإرسال…" : "Sending…") : ar ? "أرسل" : "Send"}
            </button>
            {state === "error" && <p role="alert" className="text-[13px] text-[#b3412a]">{ar ? "لم تُرسل. راسلني مباشرة:" : "That didn’t send. Email me directly:"} <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>}
          </form>
        )}

        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 text-[13px]">
          <button type="button" onClick={copy} className="rounded-full border border-line px-3 py-1.5 hover:border-ink">{copied ? (ar ? "تم النسخ ✓" : "Copied ✓") : ar ? "انسخ الإيميل" : "Copy email"}</button>
          <a href={`mailto:${SITE.email}`} className="rounded-full border border-line px-3 py-1.5 hover:border-ink">{ar ? "إيميل" : "Email"}</a>
          <a href={SITE.linkedin} target="_blank" rel="noopener" className="rounded-full border border-line px-3 py-1.5 hover:border-ink">LinkedIn ↗</a>
          {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener" className="rounded-full border border-line px-3 py-1.5 hover:border-ink">WhatsApp ↗</a>}
        </div>
      </div>

      <button ref={btn} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog" data-ink-skip="always"
        className="qc-btn flex items-center gap-2.5 rounded-full bg-ink py-3 pe-5 ps-4 text-[15px] text-paper shadow-[0_14px_34px_-12px_rgba(28,19,13,.6)] transition-colors hover:bg-copper">
        <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#7fb069] opacity-70 motion-reduce:hidden" /><span className="relative inline-flex size-2.5 rounded-full bg-[#7fb069]" /></span>
        {open ? (ar ? "إغلاق" : "Close") : ar ? "تواصل معي الآن" : "Contact me now"}
      </button>
    </div>
  );
}
