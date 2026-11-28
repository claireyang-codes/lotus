/**
 * Botanical linework flower used as the app's visual identity.
 * variant: "bud" | "half" | "bloom"
 */
export default function Flower({
  variant = "bloom",
  petal = "hsl(var(--primary))",
  heart = "hsl(var(--accent))",
  className = "",
}) {
  const count = variant === "bud" ? 3 : variant === "half" ? 5 : 6;
  const rx = variant === "bud" ? 9 : variant === "half" ? 13 : 15.5;
  const ry = variant === "bud" ? 16 : variant === "half" ? 18 : 24;
  const cy = variant === "bud" ? 33 : variant === "half" ? 32 : 29;
  const heartR = variant === "bud" ? 5 : variant === "half" ? 7 : 9;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="presentation"
      aria-hidden="true"
      fill="none"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ellipse
          key={i}
          cx="50"
          cy={cy}
          rx={rx}
          ry={ry}
          fill={petal}
          stroke="hsl(var(--foreground))"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          transform={`rotate(${(360 / count) * i} 50 50)`}
        />
      ))}
      <circle
        cx="50"
        cy="50"
        r={heartR}
        fill={heart}
        stroke="hsl(var(--foreground))"
        strokeOpacity="0.2"
        strokeWidth="1.2"
      />
    </svg>
  );
}