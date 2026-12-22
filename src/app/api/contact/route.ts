import { NextResponse } from "next/server";
import { Resend } from "resend";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// best-effort limit per server instance: 5 messages per address per 10 minutes
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now(), win = 10 * 60 * 1000;
  const h = (hits.get(ip) ?? []).filter((t) => now - t < win);
  h.push(now); hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return h.length > 5;
};

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "too many" }, { status: 429 });
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const { name = "", email = "", message = "", kind = "other", company = "" } = body;
  if (company) return NextResponse.json({ ok: true }); // bot
  if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.trim().length < 5 || message.length > 5000) {
    return NextResponse.json({ error: "invalid" }, { status: 422 });
  }

  const to = process.env.CONTACT_TO_EMAIL || "mhamad.alshame2134@gmail.com";
  const subject = `[${kind}] New message from ${name.slice(0, 80)}`;

  // Resend when a key is set; otherwise FormSubmit, which needs no account (the first message to a new
  // address sends one "Activate" email to the inbox; after that every message is delivered).
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from: "Portfolio <onboarding@resend.dev>",
      to,
      replyTo: email,
      subject,
      html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt; · ${esc(kind)}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
    });
    if (error) return NextResponse.json({ error: "send failed" }, { status: 502 });
    return NextResponse.json({ ok: true });
  }

  try {
    const origin = new URL(req.url).origin;
    const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", origin, referer: origin + "/" },
      body: JSON.stringify({ name: name.slice(0, 200), email, type: kind, message, _subject: subject, _replyto: email, _template: "table", _captcha: "false" }),
    });
    const j = (await r.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (r.ok && String(j.success) === "true") return NextResponse.json({ ok: true });
    console.error("formsubmit", r.status, j.message);
    return NextResponse.json({ error: "send failed" }, { status: 502 });
  } catch (e) {
    console.error("formsubmit", e);
    return NextResponse.json({ error: "send failed" }, { status: 502 });
  }
}
