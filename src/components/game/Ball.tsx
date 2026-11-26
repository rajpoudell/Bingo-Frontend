import type { CSSProperties } from "react";

/** Classic bingo-hall colour coding by number range (numbers run 1–99). */
const BALL_COLORS = ["#3b82f6", "#ef4444", "#94a3b8", "#22c55e", "#f59e0b"];
const ballColor = (n: number) =>
  BALL_COLORS[Math.min(BALL_COLORS.length - 1, Math.floor((n - 1) / 20))];

interface BallProps {
  /** Number (or a letter, for the logo) printed on the white centre disc. */
  label: number | string;
  size: number;
  color?: string;
  className?: string;
}

/** A bingo ball: solid coloured shell, white centre disc, number on top. */
const Ball = ({ label, size, color, className = "" }: BallProps) => (
  <span
    className={`ball ${className}`}
    style={
      {
        width: size,
        height: size,
        "--ball": color ?? (typeof label === "number" ? ballColor(label) : undefined),
      } as CSSProperties
    }
  >
    <span style={{ fontSize: size * 0.3 }}>{label}</span>
  </span>
);

export default Ball;
