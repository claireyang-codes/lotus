import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import PantryDialog from "@/components/nutrition/PantryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FOOD_GROUPS, GROUP_LABEL } from "@/data/foodGroups";
import { cn } from "@/lib/utils";

export default function PantryPanel() {
  const { items, loading, reload } = useEntity("PantryItem", { sort: "-created_date", limit: 300 });
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      if (group !== "all" && item.food_group !== group) return false;
      if (term && !item.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, search, group]);

  const grouped = useMemo(() => {
    return FOOD_GROUPS.map((foodGroup) => ({
      ...foodGroup,
      items: filtered.filter((item) => item.food_group === foodGroup.value),
    })).filter((section) => section.items.length > 0);
  }, [filtered]);

  const remove = async () => {
    if (!deleteTarget) return;
    await base44.entities.PantryItem.delete(deleteTarget.id);
    setDeleteTarget(null);
    toast.success("Item removed from pantry");
    await reload();
  };

  return (
    <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Your pantry</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} item{items.length === 1 ? "" : "s"} — these feed your nutrition analytics.
          </p>
        </div>
        <Button
          className="rounded-full"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add item
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your pantry"
            className="pl-9"
            aria-label="Search pantry"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setGroup("all")}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            group === "all" ? "border-primary bg-primary/20" : "border-secondary/50 bg-background/50"
          )}
        >
          All
        </button>
        {FOOD_GROUPS.map((foodGroup) => {
          const count = items.filter((i) => i.food_group === foodGroup.value).length;
          return (
            <button
              key={foodGroup.value}
              type="button"
              onClick={() => setGroup(foodGroup.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                group === foodGroup.value
                  ? "border-primary bg-primary/20"
                  : "border-secondary/50 bg-background/50"
              )}
            >
              {foodGroup.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading your pantry…</p>
        ) : items.length === 0 ? (
          <EmptyState
            title="Your pantry is empty"
            description="Add what you already have at home. It makes recipes and suggestions more useful."
            action={<Button onClick={() => setDialogOpen(true)}>Add your first item</Button>}
          />
        ) : filtered.length === 0 ? (
          <p className="rounded-[16px] border border-dashed border-secondary/60 px-4 py-8 text-center text-sm text-muted-foreground">
            Nothing matches that search.
          </p>
        ) : (
          <div className="space-y-5">
            {grouped.map((section) => (
              <div key={section.value}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {section.label} · {section.items.length}
                </p>
                <ul className="mt-2 divide-y divide-secondary/30">
                  {section.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {GROUP_LABEL[item.food_group]}
                          {item.quantity ? ` · ${item.quantity}` : ""}
                          {item.note ? ` · ${item.note}` : ""}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => {
                          setEditing(item);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <PantryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editing}
        onSaved={reload}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove from pantry?"
        description="You can always add it again later."
        confirmLabel="Remove"
        onConfirm={remove}
      />
    </div>
  );
}