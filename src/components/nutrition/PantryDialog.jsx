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

const EMPTY = { name: "", food_group: "fruit_veg", quantity: "", note: "" };

export default function PantryDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(
      item
        ? {
            name: item.name || "",
            food_group: item.food_group || "fruit_veg",
            quantity: item.quantity || "",
            note: item.note || "",
          }
        : EMPTY
    );
    setError("");
  }, [open, item]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    if (!form.name.trim()) {
      setError("Add the food's name.");
      return;
    }
    setError("");
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      food_group: form.food_group,
      quantity: form.quantity.trim(),
      note: form.note.trim(),
    };
    try {
      if (item?.id) {
        await base44.entities.PantryItem.update(item.id, payload);
        toast.success("Pantry item updated");
      } else {
        await base44.entities.PantryItem.create(payload);
        toast.success("Added to your pantry");
      }
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      setError(err?.message || "Couldn't save that. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {item?.id ? "Edit pantry item" : "Add to pantry"}
          </DialogTitle>
          <DialogDescription>Group it so your pantry breakdown stays useful.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pantry-name">Food</Label>
            <Input
              id="pantry-name"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Rolled oats"
              maxLength={60}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Food group</Label>
              <Select value={form.food_group} onValueChange={(value) => set({ food_group: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FOOD_GROUPS.map((group) => (
                    <SelectItem key={group.value} value={group.value}>
                      {group.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pantry-qty">Amount (optional)</Label>
              <Input
                id="pantry-qty"
                value={form.quantity}
                onChange={(e) => set({ quantity: e.target.value })}
                placeholder="500 g, 2 cans"
                maxLength={30}
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button className="w-full" onClick={save} disabled={saving}>
            {saving ? "Saving…" : item?.id ? "Save changes" : "Add item"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}