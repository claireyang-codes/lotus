import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import RecipeCard from "@/components/nutrition/RecipeCard";
import RecipeDialog from "@/components/nutrition/RecipeDialog";
import { RECIPES, RECIPE_TAGS } from "@/data/recipes";
import { FOOD_GROUPS } from "@/data/foodGroups";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const DIETS = ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free", "High protein"];

function RecipesPage() {
  const [tags, setTags] = useState([]);
  const [group, setGroup] = useState("all");
  const [time, setTime] = useState("any");
  const [diet, setDiet] = useState("all");
  const [active, setActive] = useState(null);

  const toggleTag = (tag) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const recipes = useMemo(() => {
    return RECIPES.filter((recipe) => {
      if (tags.length && !tags.every((tag) => recipe.tags.includes(tag))) return false;
      if (group !== "all" && !recipe.groups.includes(group)) return false;
      if (time !== "any" && recipe.minutes > Number(time)) return false;
      if (diet !== "all" && !recipe.diet.includes(diet)) return false;
      return true;
    });
  }, [tags, group, time, diet]);

  const clear = () => {
    setTags([]);
    setGroup("all");
    setTime("any");
    setDiet("all");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Nutrition"
        title="Recipe library"
        description="Everyday meals with tags like high fibre, healthy fats and lower glycemic options. Filters are about what you feel like eating, not rules."
      />

      <div className="rounded-[20px] border border-secondary/50 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {RECIPE_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                tags.includes(tag)
                  ? "border-primary bg-primary/20"
                  : "border-secondary/50 bg-background/50 hover:bg-primary/5"
              )}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Select value={group} onValueChange={setGroup}>
            <SelectTrigger className="h-9 w-[190px] rounded-full bg-background text-sm">
              <SelectValue placeholder="Food group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any food group</SelectItem>
              {FOOD_GROUPS.map((foodGroup) => (
                <SelectItem key={foodGroup.value} value={foodGroup.value}>
                  {foodGroup.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={time} onValueChange={setTime}>
            <SelectTrigger className="h-9 w-[150px] rounded-full bg-background text-sm">
              <SelectValue placeholder="Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any time</SelectItem>
              <SelectItem value="15">15 min or less</SelectItem>
              <SelectItem value="30">30 min or less</SelectItem>
              <SelectItem value="45">45 min or less</SelectItem>
            </SelectContent>
          </Select>

          <Select value={diet} onValueChange={setDiet}>
            <SelectTrigger className="h-9 w-[170px] rounded-full bg-background text-sm">
              <SelectValue placeholder="Dietary" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any dietary need</SelectItem>
              {DIETS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(tags.length > 0 || group !== "all" || time !== "any" || diet !== "all") && (
            <button
              type="button"
              onClick={clear}
              className="px-2 py-1 text-sm text-muted-foreground underline-offset-2 hover:underline"
            >
              Clear filters
            </button>
          )}

          <span className="ml-auto text-sm text-muted-foreground">
            {recipes.length} recipe{recipes.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {recipes.length === 0 ? (
        <p className="rounded-[16px] border border-dashed border-secondary/60 px-4 py-10 text-center text-sm text-muted-foreground">
          No recipes match those filters — try removing one.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onOpen={setActive} />
          ))}
        </div>
      )}

      <RecipeDialog
        recipe={active}
        open={!!active}
        onOpenChange={(open) => !open && setActive(null)}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/nutrition/recipes")({
  head: () => ({ meta: [{ title: "Recipes — lotus" }] }),
  component: RecipesPage,
});