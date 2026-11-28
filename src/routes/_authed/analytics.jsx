import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import StatTile from "@/components/StatTile";
import CycleCalendar from "@/components/cycle/CycleCalendar";
import SleepWeekChart from "@/components/analytics/SleepWeekChart";
import FoodGroupChart from "@/components/analytics/FoodGroupChart";
import ExerciseTypeChart from "@/components/analytics/ExerciseTypeChart";
import MovementWeekChart from "@/components/analytics/MovementWeekChart";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FOOD_GROUPS, GROUP_HEX, GROUP_LABEL, GROUP_SUGGESTIONS } from "@/data/foodGroups";
import { cycleStats } from "@/lib/cycle";
import { addDays, dayShort, formatDuration, formatHours, prettyDate, todayISO, weekOf } from "@/lib/format";

const TYPE_LABEL = { cardio: "Cardio", strength: "Strength", hiit: "HIIT", mobility: "Mobility" };
const MOOD_LABEL = { low: "Low", okay: "Okay", good: "Good" };

function Section({ title, description, children, action }) {
  return (
    <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {description && (
            <p className="mt-1 max-w-[62ch] text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function AnalyticsPage() {
  const { items: pantry, loading: pantryLoading, reload: reloadPantry } = useEntity("PantryItem", {
    limit: 300,
  });
  const { items: sleep } = useEntity("SleepRecord", { sort: "-date", limit: 300 });
  const { items: exercise, reload: reloadExercise } = useEntity("ExerciseRecord", {
    sort: "-date",
    limit: 400,
  });
  const { items: cycles } = useEntity("CycleRecord", { sort: "-start_date", limit: 200 });
  const { items: moods } = useEntity("MoodCheckin", { sort: "-date", limit: 400 });

  const [range, setRange] = useState("30");
  const today = todayISO();

  // Keep the graphs accurate while movement or pantry records change elsewhere.
  useEffect(
    () => base44.entities.ExerciseRecord.subscribe(() => reloadExercise()),
    [reloadExercise]
  );
  useEffect(() => base44.entities.PantryItem.subscribe(() => reloadPantry()), [reloadPantry]);
  const start = addDays(today, -(Number(range) - 1));

  const sleepInRange = sleep.filter((r) => r.date >= start);
  const exerciseInRange = exercise.filter((r) => r.date >= start);
  const moodsInRange = moods.filter((r) => r.date >= start);
  const cyclesInRange = cycles.filter((r) => r.start_date >= start);

  const sleepTotal = sleepInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);
  const sleepAvg = sleepInRange.length ? Math.round(sleepTotal / sleepInRange.length) : 0;

  const weekData = useMemo(() => {
    return weekOf(today).map((date) => {
      const record = sleep.find((r) => r.date === date);
      return {
        label: dayShort(date),
        hours: record ? formatHours(record.duration_minutes) : 0,
      };
    });
  }, [sleep, today]);

  const weekMovement = useMemo(() => {
    return weekOf(today).map((date) => ({
      label: dayShort(date),
      minutes: exercise
        .filter((record) => record.date === date)
        .reduce((sum, record) => sum + (record.duration_minutes || 0), 0),
    }));
  }, [exercise, today]);

  const groupData = FOOD_GROUPS.map((group) => ({
    name: group.label,
    value: pantry.filter((item) => item.food_group === group.value).length,
    fill: GROUP_HEX[group.value],
  })).filter((entry) => entry.value > 0);

  const missingGroups = FOOD_GROUPS.filter(
    (group) => !pantry.some((item) => item.food_group === group.value)
  );

  const typeData = ["cardio", "strength", "hiit", "mobility"].map((type) => ({
    name: TYPE_LABEL[type],
    minutes: exerciseInRange
      .filter((record) => (record.types || []).includes(type))
      .reduce((sum, record) => sum + (record.duration_minutes || 0), 0),
  }));

  const exerciseMinutes = exerciseInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);

  const cycleStatsValue = useMemo(() => cycleStats(cycles), [cycles]);

  const moodCounts = ["low", "okay", "good"].map((mood) => ({
    mood,
    count: moodsInRange.filter((m) => m.mood === mood).length,
  }));

  const rangePicker = (
    <Select value={range} onValueChange={setRange}>
      <SelectTrigger className="h-9 w-[150px] rounded-full bg-background text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="7">Last 7 days</SelectItem>
        <SelectItem value="30">Last 30 days</SelectItem>
        <SelectItem value="90">Last 90 days</SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Analytics"
        title="What your records show"
        description="Every number here comes from what you've logged. Nothing is estimated or filled in for you."
        action={rangePicker}
      />

      <Section
        title="Nutrition"
        description={`Your pantry holds ${pantry.length} item${pantry.length === 1 ? "" : "s"}.`}
      >
        {pantryLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading your pantry…</p>
        ) : pantry.length === 0 ? (
          <EmptyState
            title="No pantry items yet"
            description="Add a few foods and the food-group breakdown appears here."
            action={
              <Button asChild>
                <Link to="/nutrition">Open your pantry</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <FoodGroupChart data={groupData} />
            </div>
            <div>
              <ul className="space-y-2">
                {FOOD_GROUPS.filter((group) =>
                  pantry.some((item) => item.food_group === group.value)
                ).map((group) => {
                  const count = pantry.filter((item) => item.food_group === group.value).length;
                  return (
                    <li key={group.value} className="flex items-center gap-3 text-sm">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: GROUP_HEX[group.value] }}
                      />
                      <span className="flex-1">{group.label}</span>
                      <span className="font-medium">{count}</span>
                      <span className="w-10 text-right text-xs text-muted-foreground">
                        {Math.round((count / pantry.length) * 100)}%
                      </span>
                    </li>
                  );
                })}
              </ul>

              {missingGroups.length > 0 && (
                <div className="mt-4 rounded-[14px] bg-background/60 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Groups you might add
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {missingGroups.slice(0, 3).map((group) => (
                      <li key={group.value}>
                        <span className="font-medium">{group.label}</span>
                        <span className="text-muted-foreground"> — {GROUP_SUGGESTIONS[group.value]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </Section>

      <Section
        title="Sleep"
        description="Hours recorded across the last seven days, and the totals for your chosen range."
      >
        {sleep.length === 0 ? (
          <EmptyState
            title="No sleep recorded yet"
            description="Log a night and your weekly graph starts filling in."
            action={
              <Button asChild>
                <Link to="/sleep">Log sleep</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatTile label="Total" value={formatDuration(sleepTotal)} hint={`${sleepInRange.length} nights in range`} />
              <StatTile label="Average" value={formatDuration(sleepAvg)} hint="Per logged night" />
              <StatTile
                label="Longest"
                value={
                  sleepInRange.length
                    ? formatDuration(Math.max(...sleepInRange.map((r) => r.duration_minutes || 0)))
                    : "—"
                }
                hint="In the selected range"
              />
            </div>
            <SleepWeekChart data={weekData} />
            <ul className="divide-y divide-secondary/30">
              {sleepInRange.slice(0, 8).map((record) => (
                <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>{prettyDate(record.date, { weekday: "short", month: "short", day: "numeric" })}</span>
                  <span className="text-muted-foreground">
                    {record.bedtime} – {record.wake_time}
                  </span>
                  <span className="font-medium">{formatDuration(record.duration_minutes)}</span>
                </li>
              ))}
            </ul>
            {sleepInRange.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No sleep logged in this range — try a longer date range.
              </p>
            )}
          </div>
        )}
      </Section>

      <Section
        title="Exercise"
        description="Completed movement from your saved records — never suggestions or routines. It updates as soon as you log, edit or delete a session."
      >
        {exercise.length === 0 ? (
          <EmptyState
            title="No movement logged yet"
            description="Log a walk or a workout and it will show up here."
            action={
              <Button asChild>
                <Link to="/exercise">Log movement</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatTile label="Workouts" value={exerciseInRange.length} hint="In the selected range" />
              <StatTile label="Total minutes" value={exerciseMinutes} hint="Across those workouts" />
              <StatTile
                label="Average session"
                value={
                  exerciseInRange.length ? `${Math.round(exerciseMinutes / exerciseInRange.length)} min` : "—"
                }
                hint="Per logged workout"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Last seven days
                </p>
                <MovementWeekChart data={weekMovement} />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Minutes by type
                </p>
                <ExerciseTypeChart data={typeData} />
              </div>
            </div>
            <ul className="divide-y divide-secondary/30">
              {exerciseInRange.slice(0, 6).map((record) => (
                <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{record.exercise_name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {prettyDate(record.date)} · {(record.types || []).map((t) => TYPE_LABEL[t] || t).join(", ")}
                  </span>
                  <span className="shrink-0 font-medium">{record.duration_minutes} min</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section
        title="Cycle"
        description="Cycle length is measured from the first day of one period to the first day of the next."
      >
        {cycles.length === 0 ? (
          <EmptyState
            title="No periods recorded yet"
            description="Add a period start date and your cycle history begins here."
            action={
              <Button asChild>
                <Link to="/cycle">Track a period</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                <StatTile
                  label="Average cycle"
                  value={cycleStatsValue.avgLength ? `${cycleStatsValue.avgLength} days` : "—"}
                  hint={
                    cycleStatsValue.lengths.length
                      ? `From ${cycleStatsValue.lengths.length} interval${cycleStatsValue.lengths.length === 1 ? "" : "s"}`
                      : "Needs two periods"
                  }
                />
                <StatTile
                  label="Average period"
                  value={cycleStatsValue.avgDuration ? `${cycleStatsValue.avgDuration} days` : "—"}
                  hint={cycleStatsValue.durations.length ? "Records with an end date" : "Needs an end date"}
                />
              </div>
              <ul className="mt-4 divide-y divide-secondary/30">
                {cycles.slice(0, 6).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{prettyDate(record.start_date)}</span>
                    <span className="text-muted-foreground">
                      {record.end_date ? `to ${prettyDate(record.end_date)}` : "no end date"}
                    </span>
                  </li>
                ))}
              </ul>
              {cyclesInRange.length === 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  No new periods in the selected range — showing your full history above.
                </p>
              )}
            </div>
            <div className="rounded-[16px] bg-background/60 p-4">
              <CycleCalendar records={cycles} today={today} />
            </div>
          </div>
        )}
      </Section>

      <Section title="Mood" description="Check-ins in the selected range.">
        {moodsInRange.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No check-ins in this range. Your daily check-in on the home page is enough.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {moodCounts.map((entry) => (
              <StatTile
                key={entry.mood}
                label={MOOD_LABEL[entry.mood]}
                value={entry.count}
                hint={`${Math.round((entry.count / moodsInRange.length) * 100)}% of check-ins`}
              />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

export const Route = createFileRoute("/_authed/analytics")({
  head: () => ({ meta: [{ title: "Analytics — lotus" }] }),
  component: AnalyticsPage,
});