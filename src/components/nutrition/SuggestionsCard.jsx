import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Moon, Activity, Flower2, UtensilsCrossed } from "lucide-react";
import { useEntity } from "@/lib/useEntity";
import { currentCycleInfo } from "@/lib/cycle";
import { addDays, todayISO } from "@/lib/format";

const SUGGESTION_STYLE = "rounded-[16px] border border-secondary/50 bg-background/60 p-4";

export default function SuggestionsCard() {
  const { items: sleep } = useEntity("SleepRecord", { sort: "-date", limit: 30 });
  const { items: exercise } = useEntity("ExerciseRecord", { sort: "-date", limit: 60 });
  const { items: cycles } = useEntity("CycleRecord", { sort: "-start_date", limit: 50 });

  const today = todayISO();

  const suggestions = useMemo(() => {
    const list = [];
    const lastNight = sleep.find((record) => record.date <= today);

    if (lastNight && lastNight.duration_minutes && lastNight.duration_minutes < 420) {
      list.push({
        icon: Moon,
        title: "After a shorter night",
        text: "A balanced meal with fibre and protein, plus water through the day, can help you feel steadier. Nothing is required — this is just an option.",
      });
    }

    const since = addDays(today, -2);
    const recentMovement = exercise
      .filter((record) => record.date >= since)
      .reduce((sum, record) => sum + (record.duration_minutes || 0), 0);
    if (recentMovement >= 30) {
      list.push({
        icon: Activity,
        title: "After more movement",
        text: "Meals or snacks that combine carbohydrate and protein are a common way to support recovery. Pick what you enjoy eating.",
      });
    }

    const cycle = currentCycleInfo(cycles, today);
    const activePeriod = cycles.find(
      (record) =>
        record.start_date <= today && record.end_date && record.end_date >= today
    );
    if (activePeriod) {
      list.push({
        icon: Flower2,
        title: "During your period",
        text: "Iron-containing foods such as lentils, beans and leafy greens are worth knowing about, and vitamin C sources like citrus or peppers can support iron absorption. This is general information, not a prescription.",
      });
    } else if (cycle.day > 0 && !cycle.estimated) {
      list.push({
        icon: Flower2,
        title: `Day ${cycle.day} of your cycle`,
        text: "There's no food you have to eat on any particular cycle day. If your appetite shifts, regular meals and enough water are a simple place to start.",
      });
    }

    if (list.length === 0) {
      list.push({
        icon: UtensilsCrossed,
        title: "A place to start",
        text: "Adding one fibre-rich food and one source of healthy fat to a meal you already enjoy is an easy first step. Suggestions get more personal as you log sleep and movement.",
      });
    }

    return list.slice(0, 3);
  }, [sleep, exercise, cycles, today]);

  return (
    <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">Optional food suggestions</h2>
        <span className="rounded-full bg-accent/60 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
          Optional
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        General wellness ideas based on what you've logged. Not medical advice, and never a
        requirement.
      </p>

      <ul className="mt-4 space-y-2.5">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          return (
            <li key={suggestion.title} className={SUGGESTION_STYLE}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{suggestion.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {suggestion.text}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-xs text-muted-foreground">
        Learn more in{" "}
        <Link to="/nutrition/substitutions" className="underline underline-offset-2">
          food substitutions
        </Link>
        .
      </p>
    </section>
  );
}