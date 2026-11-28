import Flower from "@/components/Flower";

export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-[20px] border border-dashed border-secondary/60 bg-card/50 px-6 py-10 text-center">
      <Flower className="h-14 w-14 opacity-70" variant="half" petal="hsl(var(--secondary))" />
      <p className="mt-4 font-display text-base font-semibold">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}