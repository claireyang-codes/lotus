import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { useEntity } from "@/lib/useEntity";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { FOOD_GROUPS } from "@/data/foodGroups";
import { cycleStats } from "@/lib/cycle";
import { addDays, formatDuration, prettyDate, todayISO } from "@/lib/format";

const MOOD_LABEL = { low: "Low", okay: "Okay", good: "Good" };
const TYPE_LABEL = { cardio: "Cardio", strength: "Strength", hiit: "HIIT", mobility: "Mobility" };

function ReportSection({ title, children }) {
  return (
    <section className="break-inside-avoid border-t border-[#A7BCBD]/50 pt-4">
      <h2 className="font-display text-base font-semibold uppercase tracking-[0.12em] text-[#2D3748]">
        {title}
      </h2>
      <div className="mt-2 text-sm leading-relaxed text-[#2D3748]">{children}</div>
    </section>
  );
}

function ReportPage() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const today = todayISO();
  const start = search.start || addDays(today, -29);
  const end = search.end || today;

  const { items: sleep } = useEntity("SleepRecord", { sort: "-date", limit: 400 });
  const { items: exercise } = useEntity("ExerciseRecord", { sort: "-date", limit: 400 });
  const { items: cycles } = useEntity("CycleRecord", { sort: "-start_date", limit: 200 });
  const { items: moods } = useEntity("MoodCheckin", { sort: "-date", limit: 400 });
  const { items: pantry } = useEntity("PantryItem", { limit: 300 });
  const { items: symptoms } = useEntity("SymptomLog", { sort: "-date", limit: 200 });
  const { items: notes } = useEntity("DoctorNote", { sort: "-date", limit: 200 });

  const inRange = (date) => date && date >= start && date <= end;
  const sleepInRange = sleep.filter((r) => inRange(r.date));
  const exerciseInRange = exercise.filter((r) => inRange(r.date));
  const cyclesInRange = cycles.filter((r) => inRange(r.start_date));
  const moodsInRange = moods.filter((r) => inRange(r.date));
  const symptomsInRange = symptoms.filter((r) => inRange(r.date));

  const stats = useMemo(() => cycleStats(cycles), [cycles]);
  const sleepTotal = sleepInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);
  const sleepAvg = sleepInRange.length ? Math.round(sleepTotal / sleepInRange.length) : 0;
  const exerciseMinutes = exerciseInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0);

  const groupCounts = FOOD_GROUPS.map((group) => ({
    label: group.label,
    count: pantry.filter((item) => item.food_group === group.value).length,
  })).filter((entry) => entry.count > 0);

  const moodCounts = useMemo(
    () =>
      ["low", "okay", "good"]
        .map((mood) => ({
          mood,
          count: moodsInRange.filter((m) => m.mood === mood).length,
        }))
        .filter((entry) => entry.count > 0),
    [moodsInRange]
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/doctor-log">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to doctor log
          </Link>
        </Button>
        <Button className="rounded-full" onClick={() => window.print()}>
          <Printer className="mr-1.5 h-4 w-4" /> Print or save as PDF
        </Button>
      </div>

      <article className="print-sheet rounded-[20px] border border-secondary/50 bg-white p-6 sm:p-9">
        <header className="border-b border-[#A7BCBD]/60 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5A6474]">
            Lotus · health summary
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#2D3748]">
            {user?.full_name || "My health summary"}
          </h1>
          <p className="mt-1 text-sm text-[#5A6474]">
            {prettyDate(start, { month: "long", day: "numeric", year: "numeric" })} –{" "}
            {prettyDate(end, { month: "long", day: "numeric", year: "numeric" })}
            {" · "}Prepared {prettyDate(today, { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </header>

        <div className="mt-5 space-y-5">
          <ReportSection title="Cycle history">
            {cyclesInRange.length === 0 ? (
              <p className="text-[#5A6474]">No periods recorded in this period.</p>
            ) : (
              <>
                <ul className="space-y-1">
                  {cyclesInRange.map((record) => (
                    <li key={record.id}>
                      {prettyDate(record.start_date, { month: "short", day: "numeric", year: "numeric" })}
                      {record.end_date
                        ? ` – ${prettyDate(record.end_date, { month: "short", day: "numeric" })}`
                        : " (end date not recorded)"}
                      {record.note ? ` — ${record.note}` : ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-[#5A6474]">
                  Average cycle length:{" "}
                  {cycleStats(cycles).avgLength ? `${cycleStats(cycles).avgLength} days` : "not enough records"}
                  {" · "}Average period duration:{" "}
                  {cycleStats(cycles).avgDuration ? `${cycleStats(cycles).avgDuration} days` : "not enough records"}
                </p>
              </>
            )}
          </ReportSection>

          <ReportSection title="Sleep">
            {sleepInRange.length === 0 ? (
              <p className="text-[#5A6474]">No sleep entries in this period.</p>
            ) : (
              <>
                <p>
                  {sleepInRange.length} entries ·{" "}
                  {formatDuration(sleepInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0))} total ·{" "}
                  {formatDuration(
                    Math.round(
                      sleepInRange.reduce((s, r) => s + (r.duration_minutes || 0), 0) / sleepInRange.length
                    )
                  )}{" "}
                  average
                </p>
                <table className="mt-2 w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#5A6474]">
                      <th className="py-1 font-medium">Date</th>
                      <th className="py-1 font-medium">Bedtime</th>
                      <th className="py-1 font-medium">Woke</th>
                      <th className="py-1 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sleepInRange.map((record) => (
                      <tr key={record.id} className="border-t border-[#A7BCBD]/30">
                        <td className="py-1">{prettyDate(record.date)}</td>
                        <td className="py-1">{record.bedtime}</td>
                        <td className="py-1">{record.wake_time}</td>
                        <td className="py-1">{formatDuration(record.duration_minutes)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </ReportSection>

          <ReportSection title="Exercise">
            {exerciseInRange.length === 0 ? (
              <p className="text-[#5A6474]">No exercise logged in this period.</p>
            ) : (
              <>
                <p>
                  {exerciseInRange.length} sessions · {exerciseMinutes} minutes total
                </p>
                <ul className="mt-2 space-y-1">
                  {exerciseInRange.map((record) => (
                    <li key={record.id}>
                      {prettyDate(record.date)} — {record.exercise_name} · {record.duration_minutes} min
                      {""}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </ReportSection>

          <ReportSection title="Mood check-ins">
            {moodsInRange.length === 0 ? (
              <p className="text-[#5A6474]">No mood check-ins in this period.</p>
            ) : (
              <>
                <p>
                  {moodsInRange.length} check-ins ·{" "}
                  {moodCounts.map((entry) => `${entry.mood}: ${entry.count}`).join(" · ")}
                </p>
                <ul className="mt-2 space-y-1">
                  {moodsInRange.map((record) => (
                    <li key={record.id}>
                      {prettyDate(record.date)} — {record.mood}
                      {record.note ? ` (${record.note})` : ""}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </ReportSection>

          <ReportSection title="Nutrition (pantry snapshot)">
            {groupCounts.length === 0 ? (
              <p className="text-[#5A6474]">No pantry items recorded.</p>
            ) : (
              <p>
                {pantry.length} items across {groupCounts.length} food groups:{" "}
                {groupCounts.map((entry) => `${entry.label} (${entry.count})`).join(", ")}.
              </p>
            )}
          </ReportSection>

          <ReportSection title="Symptoms">
            {symptomsInRange.length === 0 ? (
              <p className="text-[#5A6474]">No symptoms logged in this period.</p>
            ) : (
              <ul className="space-y-1">
                {symptomsInRange.map((record) => (
                  <li key={record.id}>
                    {prettyDate(record.date)} — {(record.symptoms || []).join(", ")} · {record.severity}
                    {record.note ? ` — ${record.note}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </ReportSection>

          <ReportSection title="Notes & questions">
            {notes.length === 0 ? (
              <p className="text-[#5A6474]">No notes saved.</p>
            ) : (
              <ul className="space-y-1">
                {notes.map((note) => (
                  <li key={note.id}>
                    <span className="uppercase tracking-wide text-[11px] text-[#5A6474]">
                      {note.kind === "question" ? "Question" : "Note"} · {prettyDate(note.date)}
                    </span>
                    <br />
                    {note.text}
                  </li>
                ))}
              </ul>
            )}
          </ReportSection>
        </div>

        <footer className="mt-6 border-t border-[#A7BCBD]/60 pt-3 text-[11px] leading-relaxed text-[#5A6474]">
          This summary contains only information recorded by the person named above in Lotus. It is
          not a diagnosis, interpretation or treatment recommendation, and it does not replace a
          clinical assessment.
        </footer>
      </article>
    </div>
  );
}

export const Route = createFileRoute("/_authed/doctor-log/report")({
  validateSearch: (search) => ({
    start: typeof search.start === "string" ? search.start : undefined,
    end: typeof search.end === "string" ? search.end : undefined,
  }),
  component: ReportPage,
});