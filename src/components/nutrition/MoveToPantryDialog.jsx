import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FOOD_GROUPS } from "@/data/foodGroups";

/**
 * Opened when someone ticks a shopping item off. Confirms the amount, then moves
 * the item into the pantry — updating the existing pantry entry when there is one.
 */
export default function MoveToPantryDialog({ item, existing, open, onOpenChange, onMoved }) {
  const [quantity, setQuantity] = useState("");
  const [group, setGroup] = useState("other");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    setQuantity(item.quantity || existing?.quantity || "");
    setGroup(existing?.food_group || item.food_group || "other");
  }, [open, item, existing]);

  const move = async () => {
    if (!item) return;
    setSaving(true);
    try {
      const payload = {
        name: item.name.trim(),
        food_group: group,
        quantity: quantity.trim(),
      };
      if (existing?.id) {
        await base44.entities.PantryItem.update(existing.id, payload);
      } else {
        await base44.entities.PantryItem.create(payload);
      }
      await base44.entities.ShoppingItem.delete(item.id);
      toast.success(
        existing?.id
          ? `${item.name} updated in your pantry`
          : `${item.name} added to your pantry`
      );
      onOpenChange(false);
      onMoved?.();
    } catch (err) {
      toast.error("Couldn't add that to your pantry. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Add to your pantry</DialogTitle>
          <DialogDescription>
            {existing?.id
              ? "You already have this in your pantry — confirm the amount to update it."
              : "Confirm the amount and it goes straight into your pantry."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-[14px] bg-background/60 px-4 py-3">
            <p className="text-sm font-semibold">{item?.name}</p>
            {existing?.quantity && (
              <p className="text-xs text-muted-foreground">
                In your pantry as {existing.quantity}
              </p>
            )}
            {!existing?.quantity && item?.quantity && (
              <p className="text-xs text-muted-foreground">On your list as {item.quantity}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="move-qty">Amount</Label>
              <Input
                id="move-qty"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="500 g"
                maxLength={30}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Food group</Label>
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
            </div>
          </div>

          <Button className="w-full" onClick={move} disabled={saving}>
            {saving ? "Adding…" : existing?.id ? "Update pantry" : "Add to pantry"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}