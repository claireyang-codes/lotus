import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Moon, Activity, Flower2 } from "lucide-react";
import { DH4_CSS } from "@/components/home/dh4.css";
import { RadialGauge, TickStrip, GroupedTicks } from "@/components/home/Instruments";
import { formatDuration, longDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const GOAL_MINUTES = 30;
const SLEEP_GOAL = 480;
const ICONS = { sleep: Moon, movement: Activity, cycle: Flower2 };

function useCountUp(target, ready, delay = 620, dur = 700) {
  const [value, setValue] = useState(ready ? target : 0);

  useEffect(() => {
    if (!ready) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(target);
      return;
    }
    let raf;
    let start = null;
    const timer = setTimeout(() => {
      const step = (ts) => {
        if (start === null) start = ts;
        const p = Math.min(1, (ts - start) / dur);
        setValue(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, ready, delay, dur]);

  return value;
}

export default function DailyOverview({
  days = [],
  today,
  sleepMinutes = 0,
  movementMinutes = 0,
  cycleDay = 0,
  cycleLength = 28,
  recent = [],
  ready = true,
}) {
  const navigate = useNavigate();
  const [activeDate, setActiveDate] = useState(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!ready) return;
    setEntered(true);
    const t = setTimeout(() => setEntered(false), 1600);
    return () => clearTimeout(t);
  }, [ready]);

  const sleep = useCountUp(sleepMinutes, ready);
  const movement = useCountUp(movementMinutes, ready);
  const cycle = useCountUp(cycleDay, ready);

  const values = days.map((d) => (d.date > today ? 0 : d.value || 0));
  const highest = values.reduce((m, v) => Math.max(m, v), 0);
  const top = Math.max(GOAL_MINUTES, highest) + GOAL_MINUTES * 0.08;
  const goalPct = `${((GOAL_MINUTES / top) * 100).toFixed(2)}%`;
  const pastDays = days.filter((d) => d.date <= today);
  const average = pastDays.length
    ? Math.round(pastDays.reduce((s, d) => s + (d.value || 0), 0) / pastDays.length)
    : 0;

  const barDate = activeDate ?? today;
  const activeDay = days.find((d) => d.date === barDate);
  const isResting = !activeDate || activeDate === today;
  const metric = isResting
    ? { pre: "Avg", value: average, unit: "/ day" }
    : { pre: activeDay?.label ?? "", value: activeDay?.value || 0, unit: "min" };

  const weekTotal = pastDays.reduce((s, d) => s + (d.value || 0), 0);
  const anythingLogged = weekTotal > 0 || sleepMinutes > 0 || cycleDay > 0;
  const headline = !anythingLogged
    ? "Nothing logged yet — a place to start"
    : weekTotal === 0
      ? "A quiet week of movement so far"
      : `You've moved ${weekTotal} minutes this week`;

  const sleepPct = Math.round(Math.min(1, sleepMinutes / SLEEP_GOAL) * 100);
  const movementPct = Math.round(Math.min(1, movementMinutes / GOAL_MINUTES) * 100);
  const cycleTicks = Math.round((Math.min(cycleDay, cycleLength) / cycleLength) * 60);

  return (
    <section className={cn("dh4", entered && "dh4-enter")}>
      <style>{DH4_CSS}</style>
      <div className="dh4-stage">
        <header className="dh4-head">
          <div>
            <p className="dh4-date">{longDate(today)}</p>
            <h2 className="dh4-title">{headline}</h2>
          </div>
        </header>

        <div className="dh4-cards">
          <div className="dh4-kpis">
            <article className="dh4-kpi dh4-kpi--sleep" style={{ "--dh4-j": 0 }}>
              <div className="dh4-kbody">
                <div className="dh4-copy">
                  <p className="dh4-label">Sleep</p>
                  <p className="dh4-num">
                    {sleepMinutes > 0 ? formatDuration(Math.round(sleep)) : "—"}
                  </p>
                  <p className="dh4-note">
                    {sleepMinutes > 0
                      ? `${sleepPct}% of an 8h night`
                      : "Log last night's sleep to see it here"}
                  </p>
                </div>
                <RadialGauge
                  value={sleepMinutes}
                  goal={SLEEP_GOAL}
                  label={`${sleepPct}% of an eight hour sleep goal`}
                />
              </div>
            </article>

            <article className="dh4-kpi dh4-kpi--move" style={{ "--dh4-j": 1 }}>
              <div className="dh4-kbody dh4-copy">
                <p className="dh4-label">Active today</p>
                <p className="dh4-num">
                  {Math.round(movement)} min<small>/ {GOAL_MINUTES} min</small>
                </p>
                <div className="dh4-strip">
                  <TickStrip
                    value={movementMinutes}
                    goal={GOAL_MINUTES}
                    label={`${movementPct}% of today's movement goal`}
                  />
                </div>
                <p className="dh4-note">
                  {movementMinutes >= GOAL_MINUTES
                    ? "Goal reached — nicely done"
                    : `${Math.max(0, GOAL_MINUTES - Math.round(movementMinutes))} min to your goal`}
                </p>
              </div>
            </article>

            <article className="dh4-kpi dh4-kpi--cycle" style={{ "--dh4-j": 2 }}>
              <div className="dh4-kbody dh4-copy">
                <p className="dh4-label">Cycle</p>
                <p className="dh4-num">
                  {cycleDay > 0 ? `Day ${Math.round(cycle)}` : "—"}
                  <small>/ ~{cycleLength} days</small>
                </p>
                <GroupedTicks
                  value={cycleTicks}
                  label={
                    cycleDay > 0
                      ? `Day ${cycleDay} of an estimated ${cycleLength} day cycle`
                      : "No cycle day recorded yet"
                  }
                />
                <p className="dh4-note">
                  {cycleDay > 0 ? "An estimate, never a certainty" : "Add a period start to begin"}
                </p>
              </div>
            </article>
          </div>

          <div className="dh4-main">
            <article className="dh4-card dh4-chart">
              <div className="dh4-cardhead">
                <h3 className="dh4-h3">Movement (7d)</h3>
                <span className="dh4-avg">
                  {metric.pre} <b>{Math.round(metric.value)}</b> {metric.unit}
                </span>
              </div>
              <div className="dh4-plotwrap">
                <div
                  className="dh4-plot"
                  style={{ "--dh4-goal": goalPct }}
                  role="group"
                  aria-label="Exercise minutes this week"
                >
                  <div className="dh4-goal" aria-hidden="true">
                    <span>Goal {GOAL_MINUTES}m</span>
                  </div>
                  {days.map((d, i) => {
                    const future = d.date > today;
                    const isToday = d.date === today;
                    const isActive = !future && d.date === barDate;
                    const height = future ? 0 : ((d.value || 0) / top) * 100;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        disabled={future}
                        onMouseEnter={() => !future && setActiveDate(d.date)}
                        onMouseLeave={() => setActiveDate(null)}
                        onFocus={() => !future && setActiveDate(d.date)}
                        onBlur={() => setActiveDate(null)}
                        onClick={() => !future && setActiveDate(barDate === d.date ? null : d.date)}
                        className={cn(
                          "dh4-col",
                          isToday && "is-today",
                          future && "is-future",
                          isActive && "is-active"
                        )}
                        style={{ "--dh4-h": `${height}%`, "--dh4-i": i }}
                        aria-label={`${d.label}${isToday ? " (today)" : ""}, ${
                          future ? "no data yet" : `${d.value || 0} minutes`
                        }`}
                      >
                        <span className="dh4-reveal">
                          <span className="dh4-fill">
                            <span className="dh4-grad" />
                          </span>
                        </span>
                        <span className="dh4-day" aria-hidden="true">
                          <span className="dh4-day-name">{d.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="dh4-days" aria-hidden="true" />
              </div>
            </article>

            <article className="dh4-card dh4-recent">
              <h3 className="dh4-h3">Recent</h3>
              <ul className="dh4-list">
                {recent.length === 0 ? (
                  <li>
                    <p className="dh4-empty">
                      Your latest sleep, movement and cycle entries will collect here.
                    </p>
                  </li>
                ) : (
                  recent.map((row, i) => {
                    const Icon = ICONS[row.icon] ?? Moon;
                    return (
                      <li className="dh4-item" key={row.id ?? `${row.title}-${i}`} style={{ "--dh4-j": i }}>
                        <button
                          type="button"
                          className="dh4-row"
                          onClick={() => row.to && navigate({ to: row.to })}
                          aria-label={row.title}
                        >
                          <span className="dh4-tile" aria-hidden="true">
                            <Icon />
                          </span>
                          <span className="dh4-item-body">
                            <span className="dh4-item-title">{row.title}</span>
                            <span className="dh4-item-text">{row.text}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}