import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { addDays } from "@/lib/format";
import { LOW_MOOD_REMINDERS, REMINDERS } from "@/data/reminders";

const items = (page) => (Array.isArray(page) ? page : page?.items ?? []);

function fallbackReminder(mood) {
  const pool = mood === "low" ? LOW_MOOD_REMINDERS : REMINDERS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function daysBetween(from, to) {
  const start = new Date(`${from}T12:00:00`);
  const end = new Date(`${to}T12:00:00`);
  return Math.round((end - start) / 86400000);
}

/**
 * One short, supportive reminder built only from what this person has recorded.
 * Falls back to a predefined general reminder when the model can't be reached.
 */
export const generateDailyReminder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ date: z.string().min(8).max(10) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const today = data.date;

    const [moods, energy, sleep, exercise, cycles] = await Promise.all([
      base44.entities.MoodCheckin.filter({}, { sort: "-date", limit: 7 }),
      base44.entities.EnergyCheckin.filter({}, { sort: "-date", limit: 7 }),
      base44.entities.SleepRecord.filter({}, { sort: "-date", limit: 7 }),
      base44.entities.ExerciseRecord.filter({}, { sort: "-date", limit: 30 }),
      base44.entities.CycleRecord.filter({}, { sort: "-start_date", limit: 5 }),
    ]);

    const todayMood = items(moods).find((record) => record.date === today) || null;
    const todayEnergy = items(energy).find((record) => record.date === today) || null;

    const facts = [];
    if (todayMood) facts.push(`Mood check-in today: ${todayMood.mood}.`);
    if (todayEnergy) facts.push(`Energy check-in today: ${todayEnergy.level}.`);

    const lastNight = items(sleep)[0];
    if (lastNight?.duration_minutes) {
      const hours = Math.round((lastNight.duration_minutes / 60) * 10) / 10;
      facts.push(`Last night's sleep: ${hours} hours.`);
    }

    const weekStart = addDays(today, -6);
    const weekSessions = items(exercise).filter((record) => record.date >= weekStart);
    const weekMinutes = weekSessions.reduce((sum, record) => sum + (record.duration_minutes || 0), 0);
    if (weekMinutes > 0) {
      facts.push(
        `Movement in the last seven days: ${weekMinutes} minutes across ${weekSessions.length} session${
          weekSessions.length === 1 ? "" : "s"
        }.`
      );
    }

    const lastPeriod = items(cycles)[0];
    if (lastPeriod?.start_date) {
      const day = daysBetween(lastPeriod.start_date, today) + 1;
      if (day >= 1 && day <= 60) facts.push(`Recorded cycle day: ${day}.`);
    }

    const contextBlock = facts.length
      ? facts.map((fact) => `- ${fact}`).join("\n")
      : "- Nothing recorded yet.";

    try {
      const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `You write one short daily reminder for "lotus", a calm PCOS wellness tracking app.

Here is everything this person has recorded. Use only what is listed and never invent details:
${contextBlock}

Write one reminder of one or two short sentences, under 150 characters, addressed to the person as "you".
Rules:
- Warm, plain and supportive. Optional in tone, never a directive or an obligation.
- No emojis, no exclamation marks, no hashtags, no quotation marks.
- No medical diagnosis, no claims that anything treats or cures PCOS, no supplement, medication, calorie or weight-loss advice, no "you should" or "you must".
- Never repeat, list or summarise the recorded data back to the person, and never quote its numbers. Let it quietly shape the tone only.
- Do not infer deficiencies, causes or health results from the data, and never say a number is good or bad.
- Assume nothing about how PCOS affects this person; many people have very different experiences.
- Vary the wording and the angle so it does not feel repetitive from day to day.

Return only the reminder text.`,
      });

      const clean = String(response || "")
        .trim()
        .replace(/^["'“”]+|["'“”]+$/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (clean.length >= 15) {
        return { reminder: clean.slice(0, 240), ai: true };
      }
    } catch (error) {
      // Fall through to the predefined reminder below.
    }

    return { reminder: fallbackReminder(todayMood?.mood), ai: false };
  });