import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Moon, Pencil, Trash2, Plus, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addDays, formatDuration, longDate, minutesBetween, prettyDate, todayISO } from "@/lib/format";

const EMPTY = { id: null, date: todayISO(), bedtime: "23:00", wake_time: "07:00", note: "" };

function SleepPage() {
  const { items, loading, reload } = useEntity("SleepRecord", { sort: "-date", limit: 200 });
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const duration = minutesBetween(form.bedtime, form.wake_time);
  const lastNight = items[0];

  const weekAverage = useMemo(() => {
    const since = addDays(todayISO(), -6);
    const recent = items.filter((r) => r.date >= since);
    if (!recent.length) return null;
    return Math.round(recent.reduce((sum, r) => sum + (r.duration_minutes || 0), 0) / recent.length);
  }, [items]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    if (!form.date || !form.bedtime || !form.wake_time) {
      setError("Add a date, a bedtime and a wake-up time.");
      return;
    }
    if (duration <= 0) {
      setError("That sleep time doesn't add up — check the times.");
      return;
    }
    setError("");
    setSaving(true);
    const payload = {
      date: form.date,
      bedtime: form.bedtime,
      wake_time: form.wake_time,
      duration_minutes: duration,
      note: form.note.trim(),
    };
    try {
      if (form.id) {
        await base44.entities.SleepRecord.update(form.id, payload);
        toast.success("Sleep entry updated");
      } else {
        await base44.entities.SleepRecord.create(payload);
        toast.success("Sleep entry saved");
      }
      setForm({ ...EMPTY, date: todayISO() });
      await reload();
    } catch (err) {
      setError(err?.message || "Couldn't save that entry. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const edit = (record) => {
    setForm({
      id: record.id,
      date: record.date,
      bedtime: record.bedtime,
      wake_time: record.wake_time,
      note: record.note || "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async () => {
    if (!deleteTarget) return;
    await base44.entities.SleepRecord.delete(deleteTarget.id);
    setDeleteTarget(null);
    toast.success("Entry removed");
    await reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sleep"
        title="How the nights have been"
        description="Log bedtime and wake-up time — the hours are worked out for you, including nights that cross midnight."
        action={
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => {
              setForm({ ...EMPTY, date: todayISO() });
              setError("");
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" /> New entry
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Last logged night
                </p>
                <p className="mt-2 font-display text-4xl font-bold leading-none tracking-tight">
                  {lastNight ? formatDuration(lastNight.duration_minutes) : "—"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {lastNight
                    ? `${longDate(lastNight.date)} · ${lastNight.bedtime} – ${lastNight.wake_time}`
                    : "No sleep logged yet."}
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15">
                <Moon className="h-5 w-5" strokeWidth={1.8} />
              </span>
            </div>
            <p className="mt-4 border-t border-secondary/40 pt-3 text-xs text-muted-foreground">
              {weekAverage
                ? `Average of the last 7 days: ${formatDuration(weekAverage)}`
                : "Your weekly average appears once you've logged a night."}
            </p>
          </div>

          <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                {form.id ? "Edit entry" : "Record a night"}
              </h2>
              {form.id && (
                <Button variant="ghost" size="sm" onClick={() => setForm({ ...EMPTY, date: todayISO() })}>
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sleep-date">Morning you woke</Label>
                <Input
                  id="sleep-date"
                  type="date"
                  value={form.date}
                  max={todayISO()}
                  onChange={(e) => set({ date: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="bedtime">Bedtime</Label>
                  <Input
                    id="bedtime"
                    type="time"
                    value={form.bedtime}
                    onChange={(e) => set({ bedtime: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wake">Woke up</Label>
                  <Input
                    id="wake"
                    type="time"
                    value={form.wake_time}
                    onChange={(e) => set({ wake_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[14px] bg-primary/10 px-4 py-3">
                <span className="text-sm font-medium">Total sleep</span>
                <span className="font-display text-lg font-semibold">{formatDuration(duration)}</span>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sleep-note">Note (optional)</Label>
                <Textarea
                  id="sleep-note"
                  value={form.note}
                  onChange={(e) => set({ note: e.target.value })}
                  placeholder="Woke once, felt rested in the morning…"
                  className="min-h-[70px] resize-none"
                  maxLength={300}
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button className="w-full" onClick={save} disabled={saving}>
                {saving ? "Saving…" : form.id ? "Save changes" : "Save night"}
              </Button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
            <h2 className="font-display text-lg font-semibold">Sleep history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              These entries feed your sleep analytics and your doctor log.
            </p>

            <div className="mt-4">
              {loading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading your nights…</p>
              ) : items.length === 0 ? (
                <EmptyState
                  title="No nights recorded yet"
                  description="Add your first night above — even an approximate bedtime is useful."
                />
              ) : (
                <ul className="divide-y divide-secondary/30">
                  {items.map((record) => (
                    <li key={record.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          {formatDuration(record.duration_minutes)}
                          <span className="ml-2 font-normal text-muted-foreground">
                            {record.bedtime} – {record.wake_time}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {prettyDate(record.date, { weekday: "short", month: "short", day: "numeric" })}
                          {record.note ? ` · ${record.note}` : ""}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" aria-label="Edit sleep entry" onClick={() => edit(record)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete sleep entry"
                        onClick={() => setDeleteTarget(record)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this sleep entry?"
        description="This removes it from your sleep analytics and doctor log."
        onConfirm={remove}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/sleep")({
  head: () => ({ meta: [{ title: "Sleep — lotus" }] }),
  component: SleepPage,
});