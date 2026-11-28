import Flower from "@/components/Flower";

export default function ReminderCard({ reminder, loading }) {
  return (
    <div className="relative h-full overflow-hidden rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <Flower
        className="pointer-events-none absolute -bottom-10 -right-8 h-40 w-40 opacity-[0.1]"
        petal="hsl(var(--primary))"
        heart="hsl(var(--accent))"
      />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
        Today's reminder
      </p>
      <p className="relative mt-3 max-w-[46ch] font-display text-lg font-medium leading-snug text-foreground sm:text-xl">
        {loading ? "Finding a thought for today…" : reminder}
      </p>
      <p className="relative mt-4 text-sm text-muted-foreground">
        Optional, always. Take what helps and leave the rest.
      </p>
    </div>
  );
}