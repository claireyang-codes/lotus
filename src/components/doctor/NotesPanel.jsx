import { useState } from "react";
import { toast } from "sonner";
import { MessageCircleQuestion, StickyNote, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { prettyDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function NotesPanel({ notes, onChanged }) {
  const [kind, setKind] = useState("note");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await base44.entities.DoctorNote.create({ date: todayISO(), kind, text: text.trim() });
      setText("");
      toast.success(kind === "question" ? "Question saved" : "Note saved");
      await onChanged?.();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (note) => {
    await base44.entities.DoctorNote.delete(note.id);
    await onChanged?.();
  };

  return (
    <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
      <h2 className="font-display text-lg font-semibold">Notes & questions</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Keep the things you want to remember or ask at your next appointment.
      </p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setKind("note")}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
            kind === "note" ? "border-primary bg-primary/20" : "border-secondary/50 bg-background/50"
          )}
        >
          <StickyNote className="h-3.5 w-3.5" /> Note
        </button>
        <button
          type="button"
          onClick={() => setKind("question")}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
            kind === "question" ? "border-primary bg-primary/20" : "border-secondary/50 bg-background/50"
          )}
        >
          <MessageCircleQuestion className="h-3.5 w-3.5" /> Question
        </button>
      </div>

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          kind === "question" ? "Should we re-check my thyroid levels?" : "Felt more tired after a shorter night."
        }
        className="mt-3 min-h-[80px] resize-none"
        maxLength={500}
        aria-label={kind === "question" ? "Your question" : "Your note"}
      />
      <Button className="mt-2 w-full" onClick={add} disabled={saving || !text.trim()}>
        {saving ? "Saving…" : kind === "question" ? "Save question" : "Save note"}
      </Button>

      <ul className="mt-4 space-y-2">
        {notes.length === 0 ? (
          <li className="text-sm text-muted-foreground">
            Nothing here yet — anything you add shows in your printable summary.
          </li>
        ) : (
          notes.map((note) => (
            <li
              key={note.id}
              className="flex items-start gap-3 rounded-[14px] border border-secondary/40 bg-background/60 p-3"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                  note.kind === "question" ? "bg-accent/70" : "bg-primary/20"
                )}
              >
                {note.kind === "question" ? (
                  <MessageCircleQuestion className="h-3.5 w-3.5" />
                ) : (
                  <StickyNote className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed">{note.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{prettyDate(note.date)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete note"
                onClick={() => remove(note)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}