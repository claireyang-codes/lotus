import { useState } from "react";
import { BatteryFull, BatteryLow, BatteryMedium, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const ENERGY_META = {
  low: {
    label: "Low energy",
    hint: "Running low — rest counts",
    Icon: BatteryLow,
    selected: "border-secondary bg-secondary/35",
  },
  moderate: {
    label: "Moderate energy",
    hint: "Comfortable, steady",
    Icon: BatteryMedium,
    selected: "border-primary bg-primary/25",
  },
  high: {
    label: "High energy",
    hint: "Plenty in the tank",
    Icon: BatteryFull,
    selected: "border-accent bg-accent/45",
  },
};

const ORDER = ["low", "moderate", "high"];

export default function EnergyCheckin({ level, onSelect, saving, loading }) {
  const [editing, setEditing] = useState(false);
  const showOptions = editing || !level;
  const answered = ENERGY_META[level] || null;

  return (
    <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold">How much energy do you have?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Optional, once a day. It only adds context — nothing is prescribed from it.
          </p>
        </div>
        {answered && !showOptions && (
          <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setEditing(true)}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
          </Button>
        )}
      </div>

      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading today's answer…</p>
      ) : showOptions ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {ORDER.map((value) => {
            const meta = ENERGY_META[value];
            const Icon = meta.Icon;
            const active = level === value;
            return (
              <button
                key={value}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={async () => {
                  await onSelect(value);
                  setEditing(false);
                }}
                className={cn(
                  "flex items-start gap-3 rounded-[16px] border p-3.5 text-left transition-colors disabled:opacity-60",
                  active ? meta.selected : "border-secondary/50 bg-background/50 hover:bg-primary/5"
                )}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card/80">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-semibold">{meta.label}</span>
                  <span className="block text-xs text-muted-foreground">{meta.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-3 rounded-[16px] bg-background/60 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20">
            <answered.Icon className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Today's energy
            </p>
            <p className="font-display text-base font-semibold">{answered.label}</p>
          </div>
        </div>
      )}
    </section>
  );
}