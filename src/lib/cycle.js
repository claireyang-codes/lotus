import { addDays, daysBetween, todayISO } from "./format";

/** Cycle lengths are first day -> first day. Only computed where records allow. */
export function cycleStats(records) {
  const sorted = [...records].sort((a, b) => (a.start_date < b.start_date ? -1 : 1));
  const lengths = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const length = daysBetween(sorted[i - 1].start_date, sorted[i].start_date);
    if (length > 0) lengths.push(length);
  }
  const durations = sorted
    .filter((r) => r.end_date)
    .map((r) => daysBetween(r.start_date, r.end_date) + 1)
    .filter((d) => d > 0);

  const avg = (list) =>
    list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null;

  return {
    sorted,
    lengths,
    durations,
    avgLength: avg(lengths),
    avgDuration: avg(durations),
  };
}

/** Day of the current cycle, counting from the most recent period start. */
export function currentCycleInfo(records, today = todayISO()) {
  const past = records
    .filter((r) => r.start_date <= today)
    .sort((a, b) => (a.start_date < b.start_date ? 1 : -1));
  const last = past[0];
  if (!last) return { day: 0, start: null, length: null, estimated: true };
  const { avgLength } = cycleStats(records);
  return {
    day: daysBetween(last.start_date, today) + 1,
    start: last.start_date,
    length: avgLength ?? 28,
    estimated: !avgLength,
  };
}

/** Every recorded period day, for calendar highlighting. */
export function periodDays(records) {
  const days = new Set();
  records.forEach((r) => {
    if (!r.start_date) return;
    const end = r.end_date && r.end_date >= r.start_date ? r.end_date : r.start_date;
    let cursor = r.start_date;
    let guard = 0;
    while (cursor <= end && guard < 60) {
      days.add(cursor);
      cursor = addDays(cursor, 1);
      guard += 1;
    }
  });
  return days;
}