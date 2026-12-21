const timeZone = "Asia/Kolkata";
const calendar = new Intl.DateTimeFormat("en-US", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dateStyle = { month: "short", day: "numeric", year: "numeric" };
const event = new Intl.DateTimeFormat("en-US", {
  ...dateStyle,
  timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const due = new Intl.DateTimeFormat("en-US", { ...dateStyle, timeZone: "UTC" });

export function indianDate(instant = new Date()) {
  const parts = Object.fromEntries(
    calendar.formatToParts(instant).map(({ type, value }) => [type, value]),
  );
  return `${parts.year.padStart(4, "0")}-${parts.month}-${parts.day}`;
}

export function daysOverdue(currentLoan, today) {
  if (!currentLoan || currentLoan.dueDate >= today) return 0;
  // ISO date-only strings parse at UTC midnight.
  return (Date.parse(today) - Date.parse(currentLoan.dueDate)) / 86_400_000;
}

export function nextMidnight(instant) {
  const midnight = Date.parse(indianDate(instant) + "T00:00:00+05:30");
  return new Date(midnight + 86_400_000);
}

export function formatEvent(timestamp) {
  return event.format(new Date(timestamp)) + " IST";
}

export function formatDueDate(value) {
  // Anchor both parsing and formatting to UTC to preserve the literal day.
  return due.format(new Date(value + "T00:00:00Z"));
}
