"use client";
import { useState } from "react";
import { dict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export default function ContactForm({ locale }: { locale: Locale }) {
  const t = dict(locale).contact;
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fallback" | "error">("idle");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) { setState("ok"); form.reset(); return; }
      if (res.status === 503) {
        // no Resend key on the server: send through FormSubmit from the browser (it refuses server requests).
        if (data.company) { setState("ok"); form.reset(); return; } // honeypot
        const fs = await fetch(`https://formsubmit.co/ajax/${SITE.email}`, {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({ name: data.name, email: data.email, type: data.kind, message: data.message, _subject: `[${data.kind}] New message from ${data.name}`, _replyto: data.email, _template: "table", _captcha: "false" }),
        });
        const j = (await fs.json().catch(() => ({}))) as { success?: string | boolean };
        if (fs.ok && String(j.success) === "true") { setState("ok"); form.reset(); return; }
        setState("error");
        return;
      }
      setState("error");
    } catch {
      setState("error");
    }
  };

  const field = "w-full rounded-xl border border-line bg-paper/80 px-4 py-3 text-[16px] outline-none transition-colors focus:border-copper";
  return (
    <form onSubmit={submit} className="grid gap-5" noValidate={false}>
      <label className="grid gap-2 text-[14px]">{t.name}<input name="name" required autoComplete="name" className={field} /></label>
      <label className="grid gap-2 text-[14px]">{t.email}<input name="email" type="email" required autoComplete="email" dir="ltr" className={field} /></label>
      <fieldset className="grid gap-2 text-[14px]">
        <legend className="mb-2">{t.kind}</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(t.kinds) as (keyof typeof t.kinds)[]).map((k, i) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="kind" value={k} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line px-4 py-2 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-copper">{t.kinds[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-[14px]">{t.message}<textarea name="message" required rows={6} className={field} /></label>
      {/* honeypot */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={state === "sending"} className="mt-2 justify-self-start rounded-full bg-ink px-7 py-3.5 text-[15px] text-paper transition-colors hover:bg-copper disabled:opacity-60">
        {state === "sending" ? t.sending : t.send}
      </button>
      <p role="status" aria-live="polite" className="min-h-6 text-[15px]">
        {state === "ok" && t.ok}
        {state === "fallback" && t.fallback}
        {state === "error" && <>{t.error} <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></>}
      </p>
    </form>
  );
}
