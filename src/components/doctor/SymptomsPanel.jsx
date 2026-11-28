import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { prettyDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const SYMPTOMS = [
  "Cramps",
  "Bloating",
  "Fatigue",
  "Headache",
  "Acne",
  "Hair changes",
  "Mood changes",
  "Cravings",
  "Tender breasts",
  "Sleep changes",
];

export default function SymptomsPanel({ logs, onChanged }) {
  const [selected, setSelected] = useState([]);
  const [severity, setSeverity] = useState("mild");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const toggle = (symptom) =>
    setSelected((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );

  const add = async () => {
    if (selected.length === 0) {
      toast.error("Pick at least one symptom");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.SymptomLog.create({
        date: todayISO(),
        symptoms: selected,
        severity,
        note: note.trim(),
      });
      setSelected([]);
      setNote("");
      toast.success("Symptom entry saved");
      await onChanged?.();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (log) => {
    await base44.entities.SymptomLog.delete(log.id);
    await onChanged?.();
  };

  return (
    <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <h2 className="font-display text-lg font-semibold">Symptoms (optional)</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Only if you want to keep track. These notes go into your printable summary.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SYMPTOMS.map((symptom) => (
          <button
            key={symptom}
            type="button"
            onClick={() => toggle(symptom)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
              selected.includes(symptom)
                ? "border-primary bg-primary/20"
                : "border-secondary/50 bg-background/50"
            )}
          >
            {symptom}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-[140px_1fr_auto]">
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger aria-label="Severity">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mild">Mild</SelectItem>
            <SelectItem value="moderate">Moderate</SelectItem>
            <SelectItem value="strong">Strong</SelectItem>
          </SelectContent>
        </Select>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything else worth noting (optional)"
          maxLength={200}
          aria-label="Symptom note"
        />
        <Button onClick={add} disabled={saving}>
          {saving ? "Saving…" : "Add"}
        </Button>
      </div>

      <ul className="mt-4 space-y-2">
        {logs.length === 0 ? (
          <li className="text-sm text-muted-foreground">No symptoms logged.</li>
        ) : (
          logs.map((log) => (
            <li
              key={log.id}
              className="flex items-start gap-3 rounded-[14px] border border-secondary/40 bg-background/60 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{(log.symptoms || []).join(", ")}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {prettyDate(log.date)} · {log.severity}
                  {log.note ? ` · ${log.note}` : ""}
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Delete symptom entry" onClick={() => remove(log)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}