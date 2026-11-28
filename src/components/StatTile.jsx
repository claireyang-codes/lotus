export default function StatTile({ label, value, hint }) {
  return (
    <div className="rounded-[16px] border border-secondary/50 bg-background/60 px-4 py-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold leading-none tracking-tight">{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-snug text-muted-foreground">{hint}</p>}
    </div>
  );
}