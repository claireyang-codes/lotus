import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import MoodPicker from "@/components/MoodPicker";
import { useIsMobile } from "@/lib/useIsMobile";

export default function MoodCheckinDialog({ open, onOpenChange, mood, note, onSave, saving }) {
  const isMobile = useIsMobile();
  const [selected, setSelected] = useState(mood ?? null);
  const [text, setText] = useState(note ?? "");

  useEffect(() => {
    if (open) {
      setSelected(mood ?? null);
      setText(note ?? "");
    }
  }, [open, mood, note]);

  // Wait until the viewport is measured so the sheet never flashes a dialog first.
  if (isMobile === null) return null;

  const body = (
    <div className="space-y-4">
      <MoodPicker value={selected} onChange={setSelected} disabled={saving} />
      <div className="space-y-2">
        <label htmlFor="mood-note" className="text-sm font-medium text-foreground">
          Anything you want to note? <span className="text-muted-foreground">(optional)</span>
        </label>
        <Textarea
          id="mood-note"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Slept lightly, felt better after a walk…"
          className="min-h-[72px] resize-none bg-card"
          maxLength={300}
        />
      </div>
      <Button
        className="w-full"
        disabled={!selected || saving}
        onClick={() => onSave({ mood: selected, note: text.trim() })}
      >
        {saving ? "Saving…" : "Save today's check-in"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        One check-in a day. You can change it any time.
      </p>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="bg-background">
          <DrawerHeader className="text-left">
            <DrawerTitle className="font-display text-xl">How are you feeling today?</DrawerTitle>
            <DrawerDescription>No right answer — just notice where you are.</DrawerDescription>
          </DrawerHeader>
          <div className="max-h-[70vh] overflow-y-auto px-4 pb-8">{body}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[24px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">How are you feeling today?</DialogTitle>
          <DialogDescription>No right answer — just notice where you are.</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}