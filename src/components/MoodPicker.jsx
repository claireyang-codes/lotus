import Flower from "@/components/Flower";
import { cn } from "@/lib/utils";

export const MOOD_META = {
  low: {
    label: "Low",
    hint: "Low energy, taking it slow",
    variant: "bud",
    petal: "hsl(var(--secondary))",
    heart: "hsl(var(--card))",
  },
  okay: {
    label: "Okay",
    hint: "Somewhere in between",
    variant: "half",
    petal: "hsl(var(--accent))",
    heart: "hsl(var(--card))",
  },
  good: {
    label: "Good",
    hint: "Bright and steady",
    variant: "bloom",
    petal: "hsl(var(--destructive))",
    heart: "hsl(var(--accent))",
  },
};

export const MOOD_OPTIONS = ["low", "okay", "good"];

export default function MoodPicker({ value, onChange, disabled }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
      {MOOD_OPTIONS.map((key) => {
        const meta = MOOD_META[key];
        const selected = value === key;
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            onClick={() => onChange(key)}
            aria-pressed={selected}
            className={cn(
              "flex flex-col items-center gap-2 rounded-[20px] border p-3 text-center transition-colors sm:gap-3 sm:p-4",
              selected
                ? "border-primary bg-primary/15 ring-2 ring-primary"
                : "border-secondary/50 bg-card hover:bg-primary/5"
            )}
          >
            <Flower
              variant={meta.variant}
              petal={meta.petal}
              heart={meta.heart}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <span className="text-sm font-semibold sm:text-base">{meta.label}</span>
            <span className="hidden text-xs leading-snug text-muted-foreground sm:block">
              {meta.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}