// Short, supportive, non-medical reminders. Rotated each time the app opens.
export const REMINDERS = [
  "Feeling tired today? A gentle activity, some rest and a balanced meal are more than enough.",
  "A short walk and a glass of water count as care. Small things add up.",
  "You don't have to do it all today. Pick the one thing that feels kindest.",
  "Rest is part of the plan, not a break from it.",
  "If today feels heavy, lower the bar on purpose. Gentle movement and a nourishing meal are enough.",
  "Notice one thing your body did well today — even if it was simply getting through it.",
  "Your worth isn't measured by your streak, your steps or your energy.",
  "Try a slow stretch before bed tonight. Nothing to achieve, just a little space.",
  "A regular meal and a full water bottle can make an ordinary day feel steadier.",
  "Your pace is the right pace. Comparison only steals the calm.",
  "If you're planning a meal, adding one fibre-rich food is a simple place to start.",
  "There is no perfect way to track your health. Whatever you noticed today is useful.",
];

export const LOW_MOOD_REMINDERS = [
  "Feeling tired today? A gentle activity, some rest and a balanced meal are more than enough.",
  "If today feels heavy, lower the bar on purpose. Gentle movement and a nourishing meal are enough.",
  "Rest is part of the plan, not a break from it.",
  "You don't have to do it all today. Pick the one thing that feels kindest.",
  "Be as kind to yourself as you would be to a friend having the same day.",
];

export function pickReminder(mood) {
  const pool = mood === "low" ? LOW_MOOD_REMINDERS : REMINDERS;
  return pool[Math.floor(Math.random() * pool.length)];
}