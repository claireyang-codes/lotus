import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Settings2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useEntity } from "@/lib/useEntity";
import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import RoutineBuilder from "@/components/exercise/RoutineBuilder";
import LogExerciseDialog from "@/components/exercise/LogExerciseDialog";
import PreferenceDialog from "@/components/exercise/PreferenceDialog";
import MuscleGlyph from "@/components/exercise/MuscleGlyph";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EXERCISES,
  EXERCISE_TYPES,
  MUSCLE_GROUPS,
  MUSCLE_LABEL,
  DIFFICULTY_LABEL,
  ENERGY_LEVELS,
} from "@/data/exercises";
import { currentCycleInfo } from "@/lib/cycle";
import { todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const TYPE_LABEL = { cardio: "Cardio", strength: "Strength", hiit: "HIIT", mobility: "Mobility" };

function matchesFilters(exercise, types, muscles, location, equipment) {
  if (types.length && !types.some((t) => exercise.types.includes(t))) return false;
  if (muscles.length && !muscles.some((m) => exercise.muscles.includes(m))) return false;
  if (location !== "all" && !exercise.locations.includes(location)) return false;
  if (equipment === "none" && exercise.equipment) return false;
  if (equipment === "required" && !exercise.equipment) return false;
  return true;
}

function ExercisePage() {
  const { items: routines, reload: reloadRoutines } = useEntity("Routine", {
    sort: "-created_date",
    limit: 50,
  });
  const { items: preferences, reload: reloadPrefs } = useEntity("ExercisePreference", {
    sort: "-created_date",
    limit: 1,
  });
  const { items: cycles } = useEntity("CycleRecord", { sort: "-start_date", limit: 50 });
  const { reload: reloadRecords } = useEntity("ExerciseRecord", { sort: "-date", limit: 100 });
  const { items: energyCheckins, loading: energyLoading } = useEntity("EnergyCheckin", {
    sort: "-date",
    limit: 14,
  });

  const preference = preferences[0] || null;
  const [prefOpen, setPrefOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [logPreset, setLogPreset] = useState(null);
  const [types, setTypes] = useState([]);
  const [muscles, setMuscles] = useState([]);
  const [location, setLocation] = useState("all");
  const [equipment, setEquipment] = useState("all");
  const [prefOnly, setPrefOnly] = useState(false);
  const [draft, setDraft] = useState({ id: null, name: "", items: [] });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = todayISO();
  const todayEnergy = energyCheckins.find((record) => record.date === today) || null;
  const cycleInfo = currentCycleInfo(cycles, today);

  const toggleType = (value) =>
    setTypes((prev) => (prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]));

  const toggleMuscle = (value) =>
    setMuscles((prev) =>
      prev.includes(value) ? prev.filter((m) => m !== value) : [...prev, value]
    );

  const library = useMemo(() => {
    return EXERCISES.filter((exercise) => {
      if (!matchesFilters(exercise, types, muscles, location, equipment)) return false;
      if (prefOnly && preference) {
        if (preference.styles?.length && !exercise.types.some((t) => preference.styles.includes(t)))
          return false;
        if (
          preference.location &&
          preference.location !== "either" &&
          !exercise.locations.includes(preference.location)
        )
          return false;
        if (preference.equipment === false && exercise.equipment) return false;
      }
      return true;
    });
  }, [types, muscles, location, equipment, prefOnly, preference]);

  const energySuggestions = useMemo(() => {
    if (!todayEnergy) return [];
    const allowed =
      todayEnergy.level === "low"
        ? ["low"]
        : todayEnergy.level === "moderate"
          ? ["low", "moderate"]
          : ["low", "moderate", "high"];
    return EXERCISES.filter((exercise) => allowed.includes(exercise.intensity)).slice(0, 3);
  }, [todayEnergy]);

  const addToDraft = (exercise) => {
    if (draft.items.some((item) => item.exercise_name === exercise.name)) {
      toast.info("That one is already in your routine");
      return;
    }
    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, { exercise_name: exercise.name, detail: exercise.detail, minutes: 20 }],
    }));
    toast.success("Exercise added to your routine!");
  };

  const saveRoutine = async () => {
    if (!draft.name.trim()) {
      toast.error("Give the routine a name first");
      return;
    }
    setSaving(true);
    const payload = {
      name: draft.name.trim(),
      items: draft.items.map((item) => ({ ...item, minutes: Number(item.minutes) || 0 })),
    };
    try {
      if (draft.id) {
        await base44.entities.Routine.update(draft.id, payload);
        toast.success("Routine updated");
      } else {
        await base44.entities.Routine.create(payload);
        toast.success("Routine saved");
      }
      setDraft({ id: null, name: "", items: [] });
      await reloadRoutines();
    } finally {
      setSaving(false);
    }
  };

  const deleteRoutine = async () => {
    if (!deleteTarget) return;
    await base44.entities.Routine.delete(deleteTarget.id);
    setDeleteTarget(null);
    toast.success("Routine removed");
    await reloadRoutines();
  };

  const energyMeta = todayEnergy
    ? ENERGY_LEVELS.find((level) => level.value === todayEnergy.level)
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Exercise"
        title="Movement that fits your day"
        description="Strength, mobility and steady movement. Browse by muscle group, build routines you can repeat, and log what you actually did."
        action={
          <>
            <Button variant="outline" className="rounded-full" onClick={() => setPrefOpen(true)}>
              <Settings2 className="mr-1.5 h-4 w-4" /> Preferences
            </Button>
            <Button
              className="rounded-full"
              onClick={() => {
                setLogPreset(null);
                setLogOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" /> Log movement
            </Button>
          </>
        }
      />

      {preference && (
        <div className="rounded-[16px] border border-secondary/50 bg-card px-4 py-3 text-sm">
          <span className="font-semibold">Your preferences: </span>
          <span className="text-muted-foreground">
            {preference.styles?.length
              ? preference.styles.map((s) => TYPE_LABEL[s] || s).join(", ")
              : "any style"}
            {" · "}
            {preference.location === "either" ? "indoors or outdoors" : preference.location}
            {" · "}
            {preference.equipment ? "equipment available" : "no equipment"}
            {preference.duration_minutes ? ` · ~${preference.duration_minutes} min` : ""}
          </span>
        </div>
      )}

      <section className="rounded-[20px] border border-secondary/50 bg-card p-5 shadow-[0_1px_2px_rgba(45,55,72,0.04)] sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">Today's energy</h2>
        </div>

        {energyLoading ? (
          <p className="mt-2 text-sm text-muted-foreground">Checking today's check-in…</p>
        ) : todayEnergy ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Recorded on your home page. It's context for the ideas below — you still choose what
              fits, and nothing is prescribed.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/20 px-3 py-1 text-sm font-medium">
                {energyMeta?.label || todayEnergy.level} energy
              </span>
              <Link to="/" className="text-sm text-muted-foreground underline underline-offset-2">
                Change on home
              </Link>
            </div>
            {cycleInfo.day > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Optional context: you're on day {cycleInfo.day} of your recorded cycle. It doesn't
                change these ideas — you decide what feels right.
              </p>
            )}
            <ul className="mt-3 space-y-2">
              {energySuggestions.map((exercise) => (
                <li
                  key={exercise.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-secondary/40 bg-background/60 px-3 py-2"
                >
                  <span className="text-sm">
                    <span className="font-medium">{exercise.name}</span>
                    <span className="text-muted-foreground"> · {exercise.detail}</span>
                  </span>
                  <span className="flex gap-1.5">
                    <Button variant="ghost" size="sm" onClick={() => addToDraft(exercise)}>
                      Add to routine
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setLogPreset({
                          name: exercise.name,
                          minutes: 20,
                          types: exercise.types,
                        });
                        setLogOpen(true);
                      }}
                    >
                      Log it
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              No energy check-in yet today. Answer the question on your home page and suggestions
              will follow.
            </p>
            <Button asChild variant="outline" className="mt-3 rounded-full">
              <Link to="/">Go to home</Link>
            </Button>
          </>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Exercise library</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {library.length} exercise{library.length === 1 ? "" : "s"} match your filters.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="h-9 w-[132px] rounded-full bg-card text-sm">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any location</SelectItem>
                <SelectItem value="indoors">Indoors</SelectItem>
                <SelectItem value="outdoors">Outdoors</SelectItem>
              </SelectContent>
            </Select>
            <Select value={equipment} onValueChange={setEquipment}>
              <SelectTrigger className="h-9 w-[150px] rounded-full bg-card text-sm">
                <SelectValue placeholder="Equipment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any equipment</SelectItem>
                <SelectItem value="none">No equipment</SelectItem>
                <SelectItem value="required">Equipment required</SelectItem>
              </SelectContent>
            </Select>
            {preference && (
              <button
                type="button"
                onClick={() => setPrefOnly((v) => !v)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                  prefOnly ? "border-primary bg-primary/20" : "border-secondary/50 bg-card"
                )}
              >
                Match my preferences
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Muscle group
          </span>
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group.value}
              type="button"
              onClick={() => toggleMuscle(group.value)}
              aria-pressed={muscles.includes(group.value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                muscles.includes(group.value)
                  ? "border-primary bg-primary/20"
                  : "border-secondary/50 bg-card hover:bg-primary/5"
              )}
            >
              {group.label}
            </button>
          ))}
          {muscles.length > 0 && (
            <button
              type="button"
              onClick={() => setMuscles([])}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground underline-offset-2 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Type
          </span>
          {EXERCISE_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => toggleType(type.value)}
              aria-pressed={types.includes(type.value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                types.includes(type.value)
                  ? "border-primary bg-primary/20"
                  : "border-secondary/50 bg-card hover:bg-primary/5"
              )}
            >
              {type.label}
            </button>
          ))}
          {types.length > 0 && (
            <button
              type="button"
              onClick={() => setTypes([])}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground underline-offset-2 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {library.map((exercise) => (
            <article
              key={exercise.id}
              className="flex flex-col rounded-[18px] border border-secondary/50 bg-card p-4 shadow-[0_1px_2px_rgba(45,55,72,0.04)]"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-primary/10 text-primary">
                  <MuscleGlyph region={exercise.muscles[0]} className="h-10 w-10" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-semibold leading-snug">
                    {exercise.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {exercise.detail} · {DIFFICULTY_LABEL[exercise.difficulty]}
                  </p>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {exercise.description}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {exercise.types.map((t) => (
                  <li key={t} className="rounded-full bg-secondary/25 px-2 py-0.5 text-[11px] font-medium">
                    {TYPE_LABEL[t] || t}
                  </li>
                ))}
                {exercise.muscles.map((m) => (
                  <li key={m} className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium">
                    {MUSCLE_LABEL[m] || m}
                  </li>
                ))}
                <li className="rounded-full bg-secondary/25 px-2 py-0.5 text-[11px] font-medium">
                  {exercise.equipmentLabel}
                </li>
                <li className="rounded-full bg-secondary/25 px-2 py-0.5 text-[11px] font-medium">
                  {exercise.locations.includes("outdoors") && exercise.locations.includes("indoors")
                    ? "Indoors or outdoors"
                    : exercise.locations.includes("outdoors")
                      ? "Outdoors"
                      : "Indoors"}
                </li>
              </ul>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => addToDraft(exercise)}
                >
                  Add to routine
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setLogPreset({
                      name: exercise.name,
                      minutes: 20,
                      types: exercise.types,
                    });
                    setLogOpen(true);
                  }}
                >
                  Log it
                </Button>
              </div>
            </article>
          ))}
        </div>

        {library.length === 0 && (
          <p className="mt-4 rounded-[16px] border border-dashed border-secondary/60 px-4 py-8 text-center text-sm text-muted-foreground">
            No exercises match those filters — try widening them.
          </p>
        )}
      </section>

      <RoutineBuilder
        draft={draft}
        setDraft={setDraft}
        routines={routines}
        saving={saving}
        onSave={saveRoutine}
        onDelete={(routine) => setDeleteTarget(routine)}
        onEdit={(routine) =>
          setDraft({
            id: routine.id,
            name: routine.name,
            items: (routine.items || []).map((item) => ({
              ...item,
              minutes: Number(item.minutes) || 0,
            })),
          })
        }
        onLog={(routine) => {
          setLogPreset({
            name: routine.name,
            minutes: (routine.items || []).reduce((s, i) => s + (Number(i.minutes) || 0), 0),
          });
          setLogOpen(true);
        }}
      />

      <PreferenceDialog
        open={prefOpen}
        onOpenChange={setPrefOpen}
        preference={preference}
        onSaved={reloadPrefs}
      />

      <LogExerciseDialog
        open={logOpen}
        onOpenChange={setLogOpen}
        preset={logPreset}
        onSaved={reloadRecords}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this routine?"
        description="The routine goes away; your logged movement stays."
        onConfirm={deleteRoutine}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/exercise")({
  head: () => ({ meta: [{ title: "Exercise — lotus" }] }),
  component: ExercisePage,
});