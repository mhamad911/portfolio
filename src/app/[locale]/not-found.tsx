import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-44 md:px-10">
      <h1 className="font-display text-[clamp(52px,10vw,160px)] font-extrabold leading-[.86] tracking-[-.045em]">404</h1>
      <p className="mt-6 text-[18px] text-ink-2">The thread ends here. <Link className="underline" href="/en">Back home</Link></p>
    </div>
  );
}
