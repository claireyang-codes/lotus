import { Clock } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function RecipeCard({ recipe, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(recipe)}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-secondary/50 bg-card text-left shadow-[0_1px_2px_rgba(45,55,72,0.04)] transition-colors hover:border-primary/60"
    >
      <span className="relative block h-40 w-full overflow-hidden bg-secondary/30">
        <Image
          src={recipe.image}
          alt={recipe.name}
          className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fittingType="fill"
        />
      </span>
      <span className="flex flex-1 flex-col p-4">
        <span className="flex items-start justify-between gap-2">
          <span className="font-display text-base font-semibold leading-snug">{recipe.name}</span>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium">
            <Clock className="h-3 w-3" /> {recipe.minutes} min
          </span>
        </span>
        <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {recipe.description}
        </span>
        <span className="mt-3 flex flex-wrap gap-1.5">
          {recipe.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-secondary/25 px-2 py-0.5 text-[11px] font-medium">
              {tag}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}