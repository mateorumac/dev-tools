export interface ConfettiPiece {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  rotate: number;
  color: string;
  shape: "rect" | "circle";
}

const CONFETTI_COLORS = [
  "var(--tool-color, var(--color-primary))",
  "var(--green-400)",
  "var(--amber-400)",
  "var(--red-400)",
  "var(--teal-400)",
  "var(--tool-color-dark, var(--color-primary-hover))",
];

export function createConfettiPieces(count: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 6 + Math.random() * 7,
    delay: Math.random() * 500,
    duration: 2200 + Math.random() * 1600,
    drift: (Math.random() - 0.5) * 220,
    rotate: 360 + Math.random() * 540 * (Math.random() > 0.5 ? 1 : -1),
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    shape: Math.random() > 0.4 ? "rect" : "circle",
  }));
}
