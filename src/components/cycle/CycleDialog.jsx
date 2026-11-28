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
import { todayISO } from "@/lib/format";

export default function CycleDialog({ open, onOpenChange, record, onSaved }) {
  const [form, setForm] = useState({ start_date: todayISO(), end_date: "", note: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      start_date: record?.start_date || todayISO(),
      end_date: record?.end_date || "",
      note: record?.note || "",
    });
    setError("");
  }, [open, record]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    if (!form.start_date) {
      setError("Add the first day of your period.");
      return;
    }
    if (form.end_date && form.end_date < form.start_date) {
      setError("The last day can't be before the first day.");
      return;
    }
    setError("");
    setSaving(true);
    const payload = {
      start_date: form.start_date,
      end_date: form.end_date || "",
      note: form.note.trim(),
    };
    try {
      if (record?.id) {
        await base44.entities.CycleRecord.update(record.id, payload);
        toast.success("Period record updated");
      } else {
        await base44.entities.CycleRecord.create(payload);
        toast.success("Period record saved");
      }
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      setError(err?.message || "Couldn't save that record. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {record?.id ? "Edit period record" : "Record a period"}
          </DialogTitle>
          <DialogDescription>
            Only the days you actually recorded are shown. Irregular cycles are welcome here.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="cycle-start">First day</Label>
              <Input
                id="cycle-start"
                type="date"
                value={form.start_date}
                onChange={(e) => set({ start_date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cycle-end">Last day (optional)</Label>
              <Input
                id="cycle-end"
                type="date"
                value={form.end_date}
                onChange={(e) => set({ end_date: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cycle-note">Note (optional)</Label>
            <Textarea
              id="cycle-note"
              value={form.note}
              onChange={(e) => set({ note: e.target.value })}
              placeholder="Heavier first day, cramps in the evening…"
              className="min-h-[70px] resize-none"
              maxLength={300}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button className="w-full" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save record"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}