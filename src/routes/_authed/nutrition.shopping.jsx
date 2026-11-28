import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import MoveToPantryDialog from "@/components/nutrition/MoveToPantryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FOOD_GROUPS, GROUP_LABEL } from "@/data/foodGroups";

function ShoppingPage() {
  const { items, loading, reload } = useEntity("ShoppingItem", { sort: "created_date", limit: 300 });
  const { items: pantry, reload: reloadPantry } = useEntity("PantryItem", {
    sort: "-created_date",
    limit: 300,
  });
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [group, setGroup] = useState("fruit_veg");
  const [adding, setAdding] = useState(false);
  const [moveTarget, setMoveTarget] = useState(null);

  const pantryByName = useMemo(() => {
    const map = new Map();
    pantry.forEach((item) => map.set(item.name.trim().toLowerCase(), item));
    return map;
  }, [pantry]);

  const add = async () => {
    if (!name.trim()) {
      toast.error("Add what you need to buy");
      return;
    }
    setAdding(true);
    try {
      await base44.entities.ShoppingItem.create({
        name: name.trim(),
        quantity: quantity.trim(),
        food_group: group,
        purchased: false,
      });
      setName("");
      setQuantity("");
      await reload();
    } finally {
      setAdding(false);
    }
  };

  const remove = async (item) => {
    await base44.entities.ShoppingItem.delete(item.id);
    toast.success("Removed from your list");
    await reload();
  };

  const afterMove = async () => {
    await Promise.all([reload(), reloadPantry()]);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Nutrition"
        title="Shopping list"
        description="Tick something off once it's home and it moves straight into your pantry — no second step."
      />

      <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
        <h2 className="font-display text-lg font-semibold">Add an item</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_180px_auto]">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What do you need?"
            maxLength={60}
            aria-label="Item name"
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <Input
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Amount"
            maxLength={30}
            aria-label="Amount"
          />
          <Select value={group} onValueChange={setGroup}>
            <SelectTrigger aria-label="Food group">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FOOD_GROUPS.map((foodGroup) => (
                <SelectItem key={foodGroup.value} value={foodGroup.value}>
                  {foodGroup.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={add} disabled={adding}>
            <Plus className="mr-1.5 h-4 w-4" /> Add
          </Button>
        </div>
      </div>

      <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">To buy</h2>
          <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold">
            {items.length}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <ShoppingBasket className="h-3.5 w-3.5" /> Ticking an item adds it to your pantry.
        </p>

        <div className="mt-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading your list…</p>
          ) : items.length === 0 ? (
            <EmptyState
              title="Nothing left to buy"
              description="Add an ingredient above, or send a recipe's ingredients straight here."
            />
          ) : (
            <ul className="divide-y divide-secondary/30">
              {items.map((item) => {
                const existing = pantryByName.get(item.name.trim().toLowerCase());
                return (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <Checkbox
                      checked={false}
                      onCheckedChange={() => setMoveTarget(item)}
                      aria-label={`Mark ${item.name} as purchased`}
                      className="h-5 w-5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {GROUP_LABEL[item.food_group] || "Other"}
                        {item.quantity ? ` · ${item.quantity}` : ""}
                        {item.from_recipe ? ` · for ${item.from_recipe}` : ""}
                        {existing ? " · already in your pantry" : ""}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => remove(item)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <MoveToPantryDialog
        item={moveTarget}
        existing={
          moveTarget ? pantryByName.get(moveTarget.name.trim().toLowerCase()) || null : null
        }
        open={!!moveTarget}
        onOpenChange={(open) => !open && setMoveTarget(null)}
        onMoved={afterMove}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/nutrition/shopping")({
  head: () => ({ meta: [{ title: "Shopping list — lotus" }] }),
  component: ShoppingPage,
});