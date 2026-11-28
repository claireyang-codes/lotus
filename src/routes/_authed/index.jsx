import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useEntity } from "@/lib/useEntity";
import { generateDailyReminder } from "@/lib/server-fns";
import HeroArrival from "@/components/home/HeroArrival";
import ReminderCard from "@/components/home/ReminderCard";
import QuickLogCard from "@/components/home/QuickLogCard";
import DailyOverview from "@/components/home/DailyOverview";
import EnergyCheckin from "@/components/home/EnergyCheckin";
import MoodCheckinDialog from "@/components/MoodCheckinDialog";
import { pickReminder } from "@/data/reminders";
import { currentCycleInfo } from "@/lib/cycle";
import { moodStreak } from "@/lib/streak";
import { dayShort, formatDuration, prettyDate, todayISO, weekOf } from "@/lib/format";

function HomePage() {
  const { user } = useAuth();
  const { items: moods, loading: moodsLoading, reload: reloadMoods } = useEntity("MoodCheckin", {
    sort: "-date",
    limit: 400,
  });
  const { items: sleep, loading: sleepLoading } = useEntity("SleepRecord", { sort: "-date", limit: 60 });
  const { items: exercise, loading: exerciseLoading } = useEntity("ExerciseRecord", {
    sort: "-date",
    limit: 300,
  });
  const { items: cycles, loading: cyclesLoading } = useEntity("CycleRecord", {
    sort: "-start_date",
    limit: 60,
  });
  const { items: energy, loading: energyLoading, reload: reloadEnergy } = useEntity(
    "EnergyCheckin",
    { sort: "-date", limit: 30 }
  );

  const [moodOpen, setMoodOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingEnergy, setSavingEnergy] = useState(false);
  const [reminder, setReminder] = useState("");
  const reminderRequested = useRef(false);
  const autoOpened = useRef(false);

  const requestReminder = useServerFn(generateDailyReminder);

  const today = todayISO();
  const loading =
    moodsLoading || sleepLoading || exerciseLoading || cyclesLoading || energyLoading;
  const todayMood = moods.find((record) => record.date === today) || null;
  const todayEnergy = energy.find((record) => record.date === today) || null;
  const streak = useMemo(() => moodStreak(moods.map((record) => record.date), today), [moods, today]);

  const week = useMemo(
    () =>
      weekOf(today).map((date) => ({
        date,
        label: dayShort(date),
        value: exercise
          .filter((record) => record.date === date)
          .reduce((sum, record) => sum + (record.duration_minutes || 0), 0),
      })),
    [exercise, today]
  );

  const lastNight = sleep[0] || null;
  const todayMovement = week.find((day) => day.date === today)?.value ?? 0;
  const cycleInfo = useMemo(() => currentCycleInfo(cycles, today), [cycles, today]);

  useEffect(() => {
    if (loading || reminderRequested.current) return;
    reminderRequested.current = true;

    // Show a predefined reminder straight away, then let the personalised one
    // replace it if the model answers in time. A slow or failed call changes nothing.
    setReminder(pickReminder(todayMood?.mood));

    let alive = true;
    const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 10000));
    const request = requestReminder({ data: { date: today } }).catch(() => null);
    Promise.race([request, timeout]).then((result) => {
      if (alive && result?.reminder) setReminder(result.reminder);
    });

    return () => {
      alive = false;
    };
  }, [loading, requestReminder, today, todayMood]);

  useEffect(() => {
    if (loading || autoOpened.current) return;
    autoOpened.current = true;
    if (!todayMood) setMoodOpen(true);
  }, [loading, todayMood]);

  const recent = useMemo(() => {
    const rows = [];
    if (lastNight) {
      rows.push({
        id: `sleep-${lastNight.id}`,
        icon: "sleep",
        title: `Slept ${formatDuration(lastNight.duration_minutes)}`,
        text: `${prettyDate(lastNight.date, { weekday: "short", month: "short", day: "numeric" })} · ${lastNight.bedtime} – ${lastNight.wake_time}`,
        to: "/sleep",
      });
    }
    const lastExercise = exercise[0];
    if (lastExercise) {
      rows.push({
        id: `exercise-${lastExercise.id}`,
        icon: "movement",
        title: lastExercise.exercise_name,
        text: `${lastExercise.duration_minutes} min · ${prettyDate(lastExercise.date, { weekday: "short", month: "short", day: "numeric" })}`,
        to: "/exercise",
      });
    }
    const lastCycle = cycles[0];
    if (lastCycle) {
      rows.push({
        id: `cycle-${lastCycle.id}`,
        icon: "cycle",
        title: "Period recorded",
        text: `${prettyDate(lastCycle.start_date, { month: "short", day: "numeric" })}${lastCycle.end_date ? ` – ${prettyDate(lastCycle.end_date, { month: "short", day: "numeric" })}` : ""}`,
        to: "/cycle",
      });
    }
    return rows.slice(0, 3);
  }, [lastNight, exercise, cycles]);

  const saveMood = async ({ mood, note }) => {
    setSaving(true);
    try {
      if (todayMood?.id) {
        await base44.entities.MoodCheckin.update(todayMood.id, { mood, note });
      } else {
        await base44.entities.MoodCheckin.create({ date: today, mood, note });
      }
      await reloadMoods();
      setMoodOpen(false);
      toast.success("Today's check-in saved");
    } catch (err) {
      toast.error("Couldn't save your check-in. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const saveEnergy = async (level) => {
    setSavingEnergy(true);
    try {
      if (todayEnergy?.id) {
        await base44.entities.EnergyCheckin.update(todayEnergy.id, { level });
      } else {
        await base44.entities.EnergyCheckin.create({ date: today, level });
      }
      await reloadEnergy();
      toast.success("Energy saved");
    } catch (err) {
      toast.error("Couldn't save your energy. Try again.");
    } finally {
      setSavingEnergy(false);
    }
  };

  const firstName = (user?.full_name || "").split(" ")[0];

  return (
    <div className="space-y-5 lg:space-y-6">
      <HeroArrival
        name={firstName}
        mood={todayMood?.mood ?? null}
        streak={streak}
        onCheckIn={() => setMoodOpen(true)}
      />

      <EnergyCheckin
        level={todayEnergy?.level ?? null}
        onSelect={saveEnergy}
        saving={savingEnergy}
        loading={energyLoading}
      />

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-7">
          <ReminderCard reminder={reminder} />
        </div>
        <div className="lg:col-span-5">
          <QuickLogCard />
        </div>
      </div>

      <DailyOverview
        days={week}
        today={today}
        sleepMinutes={lastNight?.duration_minutes || 0}
        movementMinutes={todayMovement}
        cycleDay={cycleInfo.day}
        cycleLength={cycleInfo.length || 28}
        recent={recent}
        ready={!loading}
      />

      <MoodCheckinDialog
        open={moodOpen}
        onOpenChange={setMoodOpen}
        mood={todayMood?.mood ?? null}
        note={todayMood?.note ?? ""}
        onSave={saveMood}
        saving={saving}
      />
    </div>
  );
}

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Home — lotus" }] }),
  component: HomePage,
});