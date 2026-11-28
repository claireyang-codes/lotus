import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import StatTile from "@/components/StatTile";
import NotesPanel from "@/components/doctor/NotesPanel";
import SymptomsPanel from "@/components/doctor/SymptomsPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FOOD_GROUPS } from "@/data/foodGroups";
import { cycleStats } from "@/lib/cycle";
import { addDays, formatDuration, prettyDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const MOOD_LABEL = { low: "Low", okay: "Okay", good: "Good" };
const TYPE_LABEL = { cardio: "Cardio", strength: "Strength", hiit: "HIIT", mobility: "Mobility" };

function DoctorLogPage() {
  const { items: sleep } = useEntity("SleepRecord", { sort: "-date", limit: 300 });
  const { items: exercise } = useEntity("ExerciseRecord", { sort: "-date", limit: 400 });
  const { items: cycles } = useEntity("CycleRecord", { sort: "-start_date", limit: 200 });
  const { items: moods } = useEntity("MoodCheckin", { sort: "-date", limit: 400 });
  const { items: pantry } = useEntity("PantryItem", { limit: 300 });
  const { items: shopping } = useEntity("ShoppingItem", { limit: 300 });
  const { items: symptoms, reload: reloadSymptoms } = useEntity("SymptomLog", { sort: "-date", limit: 200 });
  const { items: notes, reload: reloadNotes } = useEntity("DoctorNote", { sort: "-date", limit: 200 });

  const [range, setRange] = useState("30");
  const [customStart, setCustomStart] = useState(addDays(todayISO(), -29));
  const [customEnd, setCustomEnd] = useState(todayISO());

  const today = todayISO();
  const start = range === "custom" ? customStart : addDays(today, -(Number(range) - 1));
  const end = range === "custom" ? customEnd : today;

  const sleepInRange = sleep.filter((r) => r.date >= start && r.date <= end);
  const exerciseInRange = exercise.filter((r) => r.date >= start && r.date <= end);
  const cyclesInRange = cycles.filter((r) => r.start_date >= start && r.start_date <= end);
  const moodsInRange = moods.filter((r) => r.date >= start && r.date <= end);
  const symptomsInRange = symptoms.filter((r) => r.date >= start && r.date <= end);

  const sleepTotal = sleepInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);
  const sleepAvg = sleepInRange.length ? Math.round(sleepTotal / sleepInRange.length) : 0;
  const exerciseMinutes = exerciseInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);
  const cycleStatsValue = useMemo(() => cycleStats(cycles), [cycles]);

  const groupCounts = FOOD_GROUPS.map((group) => ({
    label: group.label,
    count: pantry.filter((item) => item.food_group === group.value).length,
  })).filter((entry) => entry.count > 0);

  const moodCounts = ["low", "okay", "good"].map((mood) => ({
    mood,
    count: moodsInRange.filter((m) => m.mood === mood).length,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Doctor log"
        title="Everything in one place"
        description="A summary of what you've recorded, ready to bring to an appointment. It only includes your own entries — no diagnoses or conclusions."
        action={
          <Button asChild className="rounded-full">
            <Link to="/doctor-log/report" search={{ start, end }}>
              <Printer className="mr-1.5 h-4 w-4" /> Printable summary
            </Link>
          </Button>
        }
      />

      <div className="rounded-[20px] border border-secondary/50 bg-card p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Report date range
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
            { value: "90", label: "Last 90 days" },
            { value: "custom", label: "Custom" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRange(option.value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                range === option.value
                  ? "border-primary bg-primary/20"
                  : "border-secondary/50 bg-background/50 hover:bg-primary/5"
              )}
            >
              {option.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">
            {prettyDate(start, { month: "short", day: "numeric", year: "numeric" })} –{" "}
            {prettyDate(end, { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </div>

        {range === "custom" && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block text-xs text-muted-foreground">From</span>
              <Input type="date" value={customStart} max={customEnd} onChange={(e) => setCustomStart(e.target.value)} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-xs text-muted-foreground">To</span>
              <Input type="date" value={customEnd} min={customStart} max={today} onChange={(e) => setCustomEnd(e.target.value)} />
            </label>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Sleep entries" value={sleepInRange.length} hint={sleepAvg ? `${formatDuration(sleepAvg)} average` : "No nights in range"} />
        <StatTile label="Workouts" value={exerciseInRange.length} hint={`${exerciseMinutes} minutes total`} />
        <StatTile label="Mood check-ins" value={moodsInRange.length} hint={`${moodsInRange.length} of ${Number(range === "custom" ? 30 : range)} days`} />
        <StatTile label="Periods" value={cyclesInRange.length} hint={cycleStatsValue.avgLength ? `${cycleStatsValue.avgLength} day average cycle` : "Not enough records yet"} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
          <h2 className="font-display text-lg font-semibold">Cycle history</h2>
          {cyclesInRange.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No periods recorded in this range.</p>
          ) : (
            <ul className="mt-3 divide-y divide-secondary/30">
              {cyclesInRange.map((record) => (
                <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>{prettyDate(record.start_date, { month: "short", day: "numeric" })}</span>
                  <span className="text-muted-foreground">
                    {record.end_date
                      ? `${Math.round((new Date(`${record.end_date}T12:00:00`) - new Date(`${record.start_date}T12:00:00`)) / 86400000) + 1} day period`
                      : "End date not recorded"}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 border-t border-secondary/40 pt-3 text-xs text-muted-foreground">
            Average cycle length:{" "}
            {cycleStatsValue.avgLength ? `${cycleStatsValue.avgLength} days` : "not enough records"}
            {" · "}Average period:{" "}
            {cycleStatsValue.avgDuration ? `${cycleStatsValue.avgDuration} days` : "not enough records"}
          </p>
        </section>

        <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
          <h2 className="font-display text-lg font-semibold">Sleep</h2>
          {sleepInRange.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No sleep recorded in this range.</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                {sleepInRange.length} nights · {formatDuration(sleepTotal)} total · {formatDuration(sleepAvg)} average
              </p>
              <ul className="mt-3 divide-y divide-secondary/30">
                {sleepInRange.slice(0, 7).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{prettyDate(record.date, { weekday: "short", month: "short", day: "numeric" })}</span>
                    <span className="text-muted-foreground">
                      {record.bedtime} – {record.wake_time}
                    </span>
                    <span className="font-medium">{formatDuration(record.duration_minutes)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
          <h2 className="font-display text-lg font-semibold">Exercise activity</h2>
          {exerciseInRange.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No movement logged in this range.</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                {exerciseInRange.length} sessions · {exerciseMinutes} minutes
              </p>
              <ul className="mt-3 divide-y divide-secondary/30">
                {exerciseInRange.slice(0, 7).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0 truncate">{record.exercise_name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {(record.types || []).map((t) => TYPE_LABEL[t] || t).join(", ")}
                    </span>
                    <span className="shrink-0 font-medium">{record.duration_minutes} min</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
          <h2 className="font-display text-lg font-semibold">Mood check-ins</h2>
          {moodsInRange.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No check-ins in this range.</p>
          ) : (
            <>
              <div className="mt-2 flex gap-3 text-sm">
                {moodCounts.map((entry) => (
                  <span key={entry.mood} className="rounded-full bg-background/60 px-3 py-1">
                    {MOOD_LABEL[entry.mood]}: <span className="font-semibold">{entry.count}</span>
                  </span>
                ))}
              </div>
              <ul className="mt-3 divide-y divide-secondary/30">
                {moodsInRange.slice(0, 7).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{prettyDate(record.date, { weekday: "short", month: "short", day: "numeric" })}</span>
                    <span className="font-medium">{MOOD_LABEL[record.mood]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
          <h2 className="font-display text-lg font-semibold">Nutrition habits</h2>
          {pantry.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No pantry recorded.</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                {pantry.length} pantry items across {groupCounts.length} food group
                {groupCounts.length === 1 ? "" : "s"}
                {shopping.length ? ` · ${shopping.length} on your shopping list` : ""}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {groupCounts.map((entry) => (
                  <li key={entry.label} className="rounded-full bg-background/60 px-2.5 py-1 text-xs">
                    {entry.label}: {entry.count}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-3 border-t border-secondary/40 pt-3 text-xs text-muted-foreground">
            Pantry contents are a snapshot of what's at home, not a meal record.
          </p>
        </section>

        <SymptomsPanel logs={symptomsInRange} onChanged={reloadSymptoms} />
        <NotesPanel notes={notes} onChanged={reloadNotes} />
      </div>

      <p className="rounded-[16px] border border-secondary/50 bg-card/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        This page collects what you've recorded. It does not diagnose anything or recommend
        treatment — bring it to your clinician as a starting point for your own conversation.
      </p>
    </div>
  );
}

export const Route = createFileRoute("/_authed/doctor-log/")({
  head: () => ({ meta: [{ title: "Doctor log — lotus" }] }),
  component: DoctorLogPage,
});