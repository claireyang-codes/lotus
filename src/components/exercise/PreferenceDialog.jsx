import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EXERCISE_TYPES } from "@/data/exercises";
import { cn } from "@/lib/utils";

const LOCATIONS = [
  { value: "either", label: "Either" },
  { value: "indoors", label: "Indoors" },
  { value: "outdoors", label: "Outdoors" },
];

export default function PreferenceDialog({ open, onOpenChange, preference, onSaved }) {
  const [form, setForm] = useState({
    styles: [],
    location: "either",
    equipment: false,
    duration_minutes: 30,
    enjoyed: "",
    disliked: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      styles: preference?.styles || [],
      location: preference?.location || "either",
      equipment: preference?.equipment ?? false,
      duration_minutes: preference?.duration_minutes || 30,
      enjoyed: preference?.enjoyed || "",
      disliked: preference?.disliked || "",
    });
  }, [open, preference]);

  const toggleStyle = (value) =>
    setForm((prev) => ({
      ...prev,
      styles: prev.styles.includes(value)
        ? prev.styles.filter((s) => s !== value)
        : [...prev.styles, value],
    }));

  const save = async () => {
    setSaving(true);
    const payload = {
      ...form,
      duration_minutes: Number(form.duration_minutes) || 30,
      enjoyed: form.enjoyed.trim(),
      disliked: form.disliked.trim(),
    };
    try {
      if (preference?.id) {
        await base44.entities.ExercisePreference.update(preference.id, payload);
      } else {
        await base44.entities.ExercisePreference.create(payload);
      }
      toast.success("Preferences saved");
      onOpenChange(false);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">What feels good to you?</DialogTitle>
          <DialogDescription>
            These answers only shape what the library suggests first. You can change them any time.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label>Styles you enjoy</Label>
            <div className="flex flex-wrap gap-2">
              {EXERCISE_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => toggleStyle(type.value)}
                  className={cn(
                    "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                    form.styles.includes(type.value)
                      ? "border-primary bg-primary/20"
                      : "border-secondary/50 bg-card hover:bg-primary/5"
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Where you like to move</Label>
            <div className="grid grid-cols-3 gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, location: loc.value }))}
                  className={cn(
                    "rounded-[14px] border px-2 py-2 text-sm font-medium transition-colors",
                    form.location === loc.value
                      ? "border-primary bg-primary/20"
                      : "border-secondary/50 bg-card hover:bg-primary/5"
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[14px] border border-secondary/50 bg-card px-4 py-3">
            <div>
              <p className="text-sm font-medium">I have equipment available</p>
              <p className="text-xs text-muted-foreground">Weights, bands, a bike or pool access</p>
            </div>
            <Switch
              checked={form.equipment}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, equipment: checked }))}
              aria-label="Equipment available"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-duration">Usual session length (minutes)</Label>
            <Input
              id="pref-duration"
              type="number"
              min="5"
              max="180"
              value={form.duration_minutes}
              onChange={(e) => setForm((prev) => ({ ...prev, duration_minutes: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-enjoyed">Things you enjoy</Label>
            <Textarea
              id="pref-enjoyed"
              value={form.enjoyed}
              onChange={(e) => setForm((prev) => ({ ...prev, enjoyed: e.target.value }))}
              className="min-h-[64px] resize-none"
              placeholder="Long walks with a podcast, swimming…"
              maxLength={200}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-disliked">Things you'd rather skip</Label>
            <Textarea
              id="pref-disliked"
              value={form.disliked}
              onChange={(e) => setForm((prev) => ({ ...prev, disliked: e.target.value }))}
              className="min-h-[64px] resize-none"
              placeholder="Running, crowded gyms…"
              maxLength={200}
            />
          </div>

          <Button className="w-full" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}