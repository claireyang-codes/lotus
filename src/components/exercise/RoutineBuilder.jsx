import { ArrowDown, ArrowUp, ListPlus, Pencil, Play, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import EmptyState from "@/components/EmptyState";
import Flower from "@/components/Flower";

export default function RoutineBuilder({
  draft,
  setDraft,
  routines,
  saving,
  onSave,
  onDelete,
  onEdit,
  onLog,
}) {
  const total = draft.items.reduce((sum, item) => sum + (Number(item.minutes) || 0), 0);

  const move = (index, direction) => {
    const next = [...draft.items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setDraft({ ...draft, items: next });
  };

  const updateItem = (index, patch) => {
    const next = draft.items.map((item, i) => (i === index ? { ...item, ...patch } : item));
    setDraft({ ...draft, items: next });
  };

  const removeItem = (index) =>
    setDraft({ ...draft, items: draft.items.filter((_, i) => i !== index) });

  return (
    <div className="space-y-5">
      <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">
              {draft.id ? "Edit routine" : "Build a routine"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add exercises from the library, then put them in the order you like.
            </p>
          </div>
          {(draft.items.length > 0 || draft.id) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDraft({ id: null, name: "", items: [] })}
            >
              <X className="mr-1 h-4 w-4" /> Clear
            </Button>
          )}
        </div>

        <div className="mt-4 space-y-3">
          <Input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="Routine name — e.g. Sunday reset"
            maxLength={60}
            aria-label="Routine name"
          />

          {draft.items.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-secondary/60 px-4 py-6 text-center">
              <ListPlus className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Nothing added yet. Choose an exercise below to start.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {draft.items.map((item, index) => (
                <li
                  key={`${item.exercise_name}-${index}`}
                  className="flex items-center gap-2 rounded-[14px] border border-secondary/50 bg-background/60 p-2.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.exercise_name}</span>
                    {item.detail && (
                      <span className="block truncate text-xs text-muted-foreground">{item.detail}</span>
                    )}
                  </span>
                  <Input
                    type="number"
                    min="1"
                    max="180"
                    value={item.minutes}
                    onChange={(e) => updateItem(index, { minutes: e.target.value })}
                    className="h-9 w-16 shrink-0 text-center"
                    aria-label={`Minutes for ${item.exercise_name}`}
                  />
                  <div className="flex shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Move ${item.exercise_name} up`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Move ${item.exercise_name} down`}
                      disabled={index === draft.items.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Remove ${item.exercise_name}`}
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between border-t border-secondary/40 pt-3">
            <span className="text-sm text-muted-foreground">
              {draft.items.length} exercise{draft.items.length === 1 ? "" : "s"} · {total} min
            </span>
            <Button onClick={onSave} disabled={saving || draft.items.length === 0}>
              <Save className="mr-1.5 h-4 w-4" /> {saving ? "Saving…" : "Save routine"}
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
        <h2 className="font-display text-lg font-semibold">Saved routines</h2>
        <div className="mt-4">
          {routines.length === 0 ? (
            <EmptyState
              title="No routines saved yet"
              description="Build one above and it will be ready whenever you need a plan."
            />
          ) : (
            <ul className="space-y-3">
              {routines.map((routine) => (
                <li
                  key={routine.id}
                  className="rounded-[16px] border border-secondary/50 bg-background/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold">{routine.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {(routine.items || []).length} exercises ·{" "}
                        {(routine.items || []).reduce((s, i) => s + (Number(i.minutes) || 0), 0)} min
                      </p>
                    </div>
                    <div className="flex shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Log ${routine.name}`}
                        onClick={() => onLog(routine)}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Edit ${routine.name}`}
                        onClick={() => onEdit(routine)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Delete ${routine.name}`}
                        onClick={() => onDelete(routine)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {(routine.items || []).map((item, i) => (
                      <li
                        key={`${item.exercise_name}-${i}`}
                        className="rounded-full bg-primary/15 px-2.5 py-1 text-xs"
                      >
                        {item.exercise_name}
                        {item.minutes ? ` · ${item.minutes}m` : ""}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-5 flex items-center gap-2 border-t border-secondary/40 pt-3 text-xs text-muted-foreground">
          <Flower className="h-4 w-4" variant="half" petal="hsl(var(--secondary))" />
          Routines are a plan, not a rule — shorten or skip any day.
        </div>
      </div>
    </div>
  );
}