// The three tick instruments: thin hairline marks, never bars or rings.
const CX = 72;
const CY = 72;

export function RadialGauge({ value, goal, ticks = 40, markerEvery = 5, label }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const on = Math.round(pct * ticks);
  const angles = Array.from({ length: ticks }, (_, i) => (i / ticks) * Math.PI * 2);

  return (
    <div className="dh4-gauge" role="img" aria-label={label}>
      <svg viewBox="0 0 144 144" aria-hidden="true">
        {angles.map((a, i) => (
          <line
            key={`t${i}`}
            x1={CX + 36.6 * Math.sin(a)}
            y1={CY - 36.6 * Math.cos(a)}
            x2={CX + 62.7 * Math.sin(a)}
            y2={CY - 62.7 * Math.cos(a)}
            stroke={i < on ? "currentColor" : "var(--dh4-off)"}
            strokeWidth="1.5"
          />
        ))}
        {angles.map((a, i) =>
          i % markerEvery === 0 ? (
            <circle
              key={`d${i}`}
              cx={CX + 71.1 * Math.sin(a)}
              cy={CY - 71.1 * Math.cos(a)}
              r="1.6"
              fill={i < on ? "currentColor" : "var(--dh4-off)"}
            />
          ) : null
        )}
      </svg>
      <span className="dh4-gauge-pct" aria-hidden="true">
        {Math.round(pct * 100)}%
      </span>
    </div>
  );
}

export function TickStrip({ value, goal, ticks = 49, markerEvery = 12, label }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const on = Math.round(pct * ticks);

  return (
    <div className="dh4-ticks" role="img" aria-label={label}>
      {Array.from({ length: ticks }, (_, i) => (
        <span className="dh4-tcell" key={i}>
          {i % markerEvery === 0 && (
            <span
              className="dh4-mark"
              style={{ background: i < on ? "currentColor" : "var(--dh4-off)" }}
            />
          )}
          <span
            className="dh4-t"
            style={{ background: i < on ? "currentColor" : "var(--dh4-off)" }}
          />
        </span>
      ))}
    </div>
  );
}

export function GroupedTicks({ value, groups = 12, per = 5, label }) {
  const total = groups * per;
  const lit = Math.max(0, Math.min(total, Math.round(value)));

  return (
    <div className="dh4-groups" role="img" aria-label={label}>
      {Array.from({ length: groups }, (_, g) => (
        <span className="dh4-group" key={g}>
          {Array.from({ length: per }, (_, j) => {
            const idx = g * per + j;
            const major = idx % (3 * per) === 0;
            return (
              <span
                key={j}
                className={major ? "dh4-t is-major" : "dh4-t"}
                style={{ background: idx < lit ? "currentColor" : "var(--dh4-off)" }}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}