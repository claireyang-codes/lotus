import { addDays, todayISO } from "./format";

/**
 * Consecutive check-in days. Today counts when checked in; otherwise the streak
 * runs to yesterday (a missed day only ends it, it never criticises).
 */
export function moodStreak(dates, today = todayISO()) {
  const days = new Set(dates.filter(Boolean));
  if (days.size === 0) return 0;

  let cursor = days.has(today) ? today : addDays(today, -1);
  if (!days.has(cursor)) return 0;

  let streak = 0;
  while (days.has(cursor) && streak < 3650) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}