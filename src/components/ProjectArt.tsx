import Image from "next/image";
import type { Project } from "@/data/projects";

const TINTS = ["#e9d8c4", "#dfe3d6", "#ead2c9", "#dcdfe6", "#efe0bf", "#e3d6e3"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// Real cover when there is a clean one; otherwise a typographic card (no placeholder screenshots).
export default function ProjectArt({ p, sizes, priority = false, locale }: { p: Project; sizes: string; priority?: boolean; locale: "en" | "ar" }) {
  if (p.cover) {
    return <Image src={p.cover} alt={p.title} fill sizes={sizes} priority={priority} className="object-cover object-top" />;
  }
  const tint = TINTS[hash(p.slug) % TINTS.length];
  const title = locale === "ar" && p.titleAr ? p.titleAr : p.title;
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-5" style={{ background: tint }}>
      <span className="kicker !text-ink/60">{p.years}</span>
      <span aria-hidden className="pointer-events-none absolute -bottom-6 end-3 font-serif text-[clamp(120px,16vw,220px)] italic leading-none text-ink/10">
        {p.title.charAt(0)}
      </span>
      <span className="relative font-display text-[clamp(22px,2.4vw,34px)] font-bold leading-none tracking-[-.02em]">{title}</span>
    </div>
  );
}
