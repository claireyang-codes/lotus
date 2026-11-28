import Flower from "@/components/Flower";
import { Button } from "@/components/ui/button";
import { MOOD_META } from "@/components/MoodPicker";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HeroArrival({ name, mood, streak, onCheckIn }) {
  const meta = mood ? MOOD_META[mood] : null;

  return (
    <section className="relative overflow-hidden rounded-[24px] border border-secondary/50 bg-[radial-gradient(120%_130%_at_0%_0%,#FFFFFF_0%,#F7F5EC_46%,#EDEADB_100%)] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
      <Flower
        className="pointer-events-none absolute -bottom-14 -right-10 h-56 w-56 opacity-[0.14] sm:h-72 sm:w-72"
        petal="hsl(var(--primary))"
        heart="hsl(var(--accent))"
      />
      <Flower
        className="pointer-events-none absolute -left-8 -top-10 h-32 w-32 opacity-[0.08]"
        variant="half"
        petal="hsl(var(--secondary))"
      />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {greeting()}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.04] tracking-tight text-foreground">
            {name ? `${greeting()}, ${name}` : greeting()}
          </h1>
          <p className="mt-3 max-w-[38ch] text-[0.9375rem] leading-relaxed text-muted-foreground">
            A soft place to notice how you are, keep the small things, and bring it all to your next
            appointment.
          </p>

          {streak > 0 && (
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-accent-foreground">
              <Flower className="h-4 w-4" variant="bloom" petal="hsl(var(--card))" heart="hsl(var(--destructive))" />
              {streak === 1 ? "1 day streak" : `${streak} day streak`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 rounded-[20px] border border-secondary/50 bg-card/80 p-4 sm:min-w-[220px]">
          <Flower
            variant={meta?.variant ?? "bud"}
            petal={meta?.petal ?? "hsl(var(--secondary))"}
            heart={meta?.heart ?? "hsl(var(--card))"}
            className="h-16 w-16 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Today's mood
            </p>
            <p className="font-display text-lg font-semibold leading-tight">
              {meta ? meta.label : "Not checked in"}
            </p>
            <Button
              size="sm"
              variant={meta ? "outline" : "default"}
              className="mt-2 h-9 rounded-full px-4"
              onClick={onCheckIn}
            >
              {meta ? "Change" : "Check in today"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}