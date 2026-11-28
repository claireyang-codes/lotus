import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import StatTile from "@/components/StatTile";
import ConfirmDialog from "@/components/ConfirmDialog";
import CycleCalendar from "@/components/cycle/CycleCalendar";
import CycleDialog from "@/components/cycle/CycleDialog";
import { Button } from "@/components/ui/button";
import { currentCycleInfo, cycleStats } from "@/lib/cycle";
import { prettyDate, todayISO } from "@/lib/format";

function CyclePage() {
  const { items, loading, reload } = useEntity("CycleRecord", { sort: "-start_date", limit: 200 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const today = todayISO();

  const stats = useMemo(() => cycleStats(items), [items]);
  const current = useMemo(() => currentCycleInfo(items, today), [items, today]);

  const remove = async () => {
    if (!deleteTarget) return;
    await base44.entities.CycleRecord.delete(deleteTarget.id);
    setDeleteTarget(null);
    toast.success("Record removed");
    await reload();
  };

  const lengthsByRecord = useMemo(() => {
    const map = {};
    for (let i = 1; i < stats.sorted.length; i += 1) {
      const prev = new Date(`${stats.sorted[i - 1].start_date}T12:00:00`);
      const next = new Date(`${stats.sorted[i].start_date}T12:00:00`);
      map[stats.sorted[i].id] = Math.round((next - prev) / 86400000);
    }
    return map;
  }, [stats.sorted]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cycle"
        title="Your cycle, in your own pattern"
        description="Record the first and last day of each period. Cycle lengths are measured first day to first day, and irregular cycles are completely fine."
        action={
          <Button
            className="rounded-full"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add period
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Current cycle"
          value={current.day > 0 ? `Day ${current.day}` : "—"}
          hint={
            current.day > 0
              ? current.estimated
                ? "Estimated from a 28-day cycle"
                : `Based on your average of ${current.length} days`
              : "Add a period to start"
          }
        />
        <StatTile
          label="Average cycle"
          value={stats.avgLength ? `${stats.avgLength} days` : "—"}
          hint={
            stats.lengths.length >= 1
              ? `From ${stats.lengths.length} interval${stats.lengths.length === 1 ? "" : "s"}`
              : "Needs two recorded periods"
          }
        />
        <StatTile
          label="Average period"
          value={stats.avgDuration ? `${stats.avgDuration} days` : "—"}
          hint={
            stats.durations.length >= 1
              ? "Only records with an end date"
              : "Add an end date to measure this"
          }
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
            <CycleCalendar records={items} today={today} />
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
            <h2 className="font-display text-lg font-semibold">Cycle history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Shared with your cycle analytics and doctor log.
            </p>

            <div className="mt-4">
              {loading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading your records…</p>
              ) : items.length === 0 ? (
                <EmptyState
                  title="No periods recorded yet"
                  description="Add your most recent period — you can leave the last day blank if you don't remember it."
                  action={<Button onClick={() => setDialogOpen(true)}>Add period</Button>}
                />
              ) : (
                <ul className="divide-y divide-secondary/30">
                  {items.map((record) => {
                    const duration =
                      record.end_date && record.end_date >= record.start_date
                        ? Math.round(
                            (new Date(`${record.end_date}T12:00:00`) -
                              new Date(`${record.start_date}T12:00:00`)) /
                              86400000
                          ) + 1
                        : null;
                    return (
                      <li key={record.id} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">
                            {prettyDate(record.start_date)}
                            {record.end_date ? ` – ${prettyDate(record.end_date)}` : ""}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {duration ? `${duration} day period` : "End date not recorded"}
                            {lengthsByRecord[record.id]
                              ? ` · ${lengthsByRecord[record.id]} days since previous start`
                              : ""}
                            {record.note ? ` · ${record.note}` : ""}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit period record"
                          onClick={() => {
                            setEditing(record);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete period record"
                          onClick={() => setDeleteTarget(record)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <CycleDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        record={editing}
        onSaved={reload}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this period record?"
        description="It will disappear from your calendar, analytics and doctor log."
        onConfirm={remove}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/cycle")({
  head: () => ({ meta: [{ title: "Cycle — lotus" }] }),
  component: CyclePage,
});