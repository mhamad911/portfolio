// Paths are written in a 0–100 box; this turns them into real pixels for an <svg> of any size, so the
// stroke keeps its width and dash-drawing (pathLength) behaves. Supports M, C, S, A commands.
export function scalePath(d: string, W: number, H: number) {
  const sx = (v: number) => ((v * W) / 100).toFixed(1), sy = (v: number) => ((v * H) / 100).toFixed(1);
  return d.replace(/([MCSA])([^MCSA]*)/g, (_, cmd: string, args: string) => {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === "A") {
      const out: string[] = [];
      for (let i = 0; i < n.length; i += 7) out.push(`${sx(n[i])} ${sy(n[i + 1])} ${n[i + 2]} ${n[i + 3]} ${n[i + 4]} ${sx(n[i + 5])} ${sy(n[i + 6])}`);
      return `A${out.join(" ")} `;
    }
    const out: string[] = [];
    for (let i = 0; i < n.length; i += 2) out.push(`${sx(n[i])},${sy(n[i + 1])}`);
    return `${cmd}${out.join(" ")} `;
  });
}
