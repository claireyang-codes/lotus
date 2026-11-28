import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EXERCISE_TYPES } from "@/data/exercises";
import { todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function LogExerciseDialog({ open, onOpenChange, preset, onSaved }) {
  const [form, setForm] = useState({
    date: todayISO(),
    exercise_name: "",
    duration_minutes: 20,
    types: [],
    note: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      date: todayISO(),
      exercise_name: preset?.name || "",
      duration_minutes: preset?.minutes || 20,
      types: preset?.types || [],
      note: "",
    });
    setError("");
  }, [open, preset]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const toggleType = (value) =>
    set({
      types: form.types.includes(value)
        ? form.types.filter((type) => type !== value)
        : [...form.types, value],
    });

  const save = async () => {
    if (!form.exercise_name.trim()) {
      setError("Add what you did.");
      return;
    }
    if (!form.duration_minutes || Number(form.duration_minutes) <= 0) {
      setError("Add how long it lasted.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await base44.entities.ExerciseRecord.create({
        date: form.date,
        exercise_name: form.exercise_name.trim(),
        duration_minutes: Number(form.duration_minutes),
        types: form.types,
        note: form.note.trim(),
      });
      toast.success("Movement logged");
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      setError(err?.message || "Couldn't save that. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Log movement</DialogTitle>
          <DialogDescription>
            Anything you actually did counts — including a short walk.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ex-date">Day</Label>
              <Input
                id="ex-date"
                type="date"
                value={form.date}
                max={todayISO()}
                onChange={(e) => set({ date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ex-minutes">Minutes</Label>
              <Input
                id="ex-minutes"
                type="number"
                min="1"
                max="600"
                value={form.duration_minutes}
                onChange={(e) => set({ duration_minutes: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ex-name">What did you do?</Label>
            <Input
              id="ex-name"
              value={form.exercise_name}
              onChange={(e) => set({ exercise_name: e.target.value })}
              placeholder="Walk, strength session, swimming…"
              maxLength={80}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Type (optional)</Label>
            <div className="flex flex-wrap gap-1.5">
              {EXERCISE_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  aria-pressed={form.types.includes(type.value)}
                  onClick={() => toggleType(type.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                    form.types.includes(type.value)
                      ? "border-primary bg-primary/20"
                      : "border-secondary/50 bg-card hover:bg-primary/5"
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ex-note">Note (optional)</Label>
            <Textarea
              id="ex-note"
              value={form.note}
              onChange={(e) => set({ note: e.target.value })}
              className="min-h-[64px] resize-none"
              maxLength={300}
              placeholder="Felt strong, kept it easy…"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button className="w-full" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save movement"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}