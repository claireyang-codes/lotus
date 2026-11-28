import { useState } from "react";
import { toast } from "sonner";
import { Clock, ShoppingBasket } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GROUP_LABEL } from "@/data/foodGroups";

export default function RecipeDialog({ recipe, open, onOpenChange }) {
  const [adding, setAdding] = useState(false);

  if (!recipe) return null;

  const addAll = async () => {
    setAdding(true);
    try {
      await base44.entities.ShoppingItem.bulkCreate(
        recipe.ingredients.map((ingredient) => ({
          name: ingredient.name,
          food_group: ingredient.group,
          quantity: ingredient.quantity,
          purchased: false,
          from_recipe: recipe.name,
        }))
      );
      toast.success(`${recipe.ingredients.length} ingredients added to your shopping list`);
      onOpenChange(false);
    } catch (err) {
      toast.error("Couldn't add those ingredients. Try again.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-[24px] bg-background p-0">
        <div className="relative h-44 w-full overflow-hidden rounded-t-[24px] bg-secondary/30">
          <Image
            src={recipe.image}
            alt={recipe.name}
            className="h-44 w-full object-cover"
            fittingType="fill"
          />
        </div>
        <div className="p-5 sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl">{recipe.name}</DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-foreground">
                <Clock className="h-3.5 w-3.5" /> {recipe.minutes} minutes
              </span>
              {recipe.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-secondary/25 px-2.5 py-1 text-xs font-medium text-foreground"
                >
                  {tag}
                </span>
              ))}
            </DialogDescription>
          </DialogHeader>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{recipe.description}</p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Ingredients
              </h3>
              <ul className="mt-2 space-y-1.5">
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient.name} className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{ingredient.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {ingredient.quantity} · {GROUP_LABEL[ingredient.group]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Method
              </h3>
              <ol className="mt-2 space-y-2">
                {recipe.steps.map((step, index) => (
                  <li key={step} className="flex gap-2.5 text-sm leading-relaxed">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[11px] font-semibold">
                      {index + 1}
                    </span>
                    <span className="text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Nutrition tags are educational notes, not treatment for any condition.
            </p>
            <Button onClick={addAll} disabled={adding} className="rounded-full">
              <ShoppingBasket className="mr-1.5 h-4 w-4" />
              {adding ? "Adding…" : "Add ingredients to shopping list"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}