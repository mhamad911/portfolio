import { NextResponse } from "next/server";
import { Resend } from "resend";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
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

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "email not configured" }, { status: 503 });

  const resend = new Resend(key);
  const to = process.env.CONTACT_TO_EMAIL || "mhamad.alshame2134@gmail.com";
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to,
    replyTo: email,
    subject: `[${kind}] New message from ${name.slice(0, 80)}`,
    html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt; · ${esc(kind)}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
  });
  if (error) return NextResponse.json({ error: "send failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
