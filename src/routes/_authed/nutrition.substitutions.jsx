import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SUBSTITUTIONS } from "@/data/substitutions";

function SubstitutionsPage() {
  const { items: shopping, reload: reloadShopping } = useEntity("ShoppingItem", {
    sort: "created_date",
    limit: 300,
  });
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);

  const addToShopping = async () => {
    if (!selected) return;
    const wanted = selected.add;
    const already = shopping.some(
      (item) => item.name.trim().toLowerCase() === wanted.name.trim().toLowerCase()
    );
    if (already) {
      toast.info(`${wanted.name} is already on your shopping list`);
      return;
    }
    setAdding(true);
    try {
      await base44.entities.ShoppingItem.create({
        name: wanted.name,
        food_group: wanted.food_group,
        quantity: wanted.quantity,
        purchased: false,
      });
      toast.success(`${wanted.name} added to your shopping list`);
      await reloadShopping();
      setSelected(null);
    } catch (err) {
      toast.error("Couldn't add that to your list. Try again.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Nutrition"
        title="Simple food swaps"
        description="Tap a food to see one option you could try instead. No food is forbidden here — these are just possibilities, never rules."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUBSTITUTIONS.map((swap) => (
          <button
            key={swap.id}
            type="button"
            onClick={() => setSelected(swap)}
            className="group overflow-hidden rounded-[20px] border border-secondary/50 bg-card text-left shadow-[0_1px_2px_rgba(45,55,72,0.04)] transition-shadow hover:shadow-[0_6px_18px_rgba(45,55,72,0.08)]"
          >
            <span className="block aspect-[4/3] w-full overflow-hidden bg-secondary/20">
              <Image
                src={swap.image}
                alt={swap.fromDetail}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </span>
            <span className="block p-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Instead of
              </span>
              <span className="mt-1 block font-display text-base font-semibold leading-snug">
                {swap.from}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{swap.fromDetail}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                See a swap <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </span>
          </button>
        ))}
      </div>

      <p className="rounded-[16px] border border-secondary/50 bg-card/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        These swaps are general wellness information, not medical or dietetic advice. No food is
        off-limits, and nothing here treats PCOS. If you have specific dietary needs, a registered
        dietitian can help you tailor them.
      </p>

      <p className="text-sm text-muted-foreground">
        Added something?{" "}
        <Link to="/nutrition/shopping" className="underline underline-offset-2">
          Open your shopping list
        </Link>
        .
      </p>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg rounded-[24px] bg-background">
          {selected && (
            <>
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-secondary/20">
                <Image
                  src={selected.altImage}
                  alt={selected.to}
                  className="h-full w-full object-cover"
                />
              </div>
              <DialogHeader>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  A swap for {selected.from.toLowerCase()}
                </p>
                <DialogTitle className="font-display text-xl leading-snug">{selected.to}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {selected.why}
                </DialogDescription>
              </DialogHeader>
              <Button className="w-full" onClick={addToShopping} disabled={adding}>
                <Plus className="mr-1.5 h-4 w-4" />
                {adding ? "Adding…" : `Add ${selected.add.name} to shopping list`}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                An option, not a rule — any food can fit.
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const Route = createFileRoute("/_authed/nutrition/substitutions")({
  head: () => ({ meta: [{ title: "Substitutions — lotus" }] }),
  component: SubstitutionsPage,
});