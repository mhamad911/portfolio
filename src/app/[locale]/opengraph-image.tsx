import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Mhamad Alshame — Product & UI/UX Designer";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#f4ece1", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#1a1310", position: "relative" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M-20,520 C220,420 260,250 520,300 S900,560 1220,180" fill="none" stroke="#9a4f22" strokeWidth="4" />
          <circle cx="520" cy="300" r="10" fill="#9a4f22" />
        </svg>
        <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#7d7066" }}>Product & UI/UX designer · Damascus</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -6, lineHeight: 0.9 }}>Mhamad Alshame</div>
          <div style={{ fontSize: 56, marginTop: 18, color: "#9a4f22", fontStyle: "italic" }}>designs apps people keep using.</div>
        </div>
      </div>
    ),
    size,
  );
}
