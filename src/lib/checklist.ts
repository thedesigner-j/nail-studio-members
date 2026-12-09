// Shapes and helpers for Admin > Checklist, shared by the server page and the
// client components. Months are "YYYY-MM" strings everywhere in the app; the
// database stores the first of the month as a date.

export type ChecklistTask = {
  id: string;
  title: string;
  details: string | null;
  linkUrl: string | null;
  done: boolean;
};

export type ChecklistGoal = {
  id: string;
  month: string;
  title: string;
  details: string | null;
  tasks: ChecklistTask[];
};

export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function monthFromDate(date: string) {
  return date.slice(0, 7);
}

export function monthToDate(month: string) {
  return `${month}-01`;
}

// Read as UTC so the first of the month never slips into the month before.
function monthAsDate(month: string) {
  return new Date(`${month}-01T12:00:00Z`);
}

export function formatMonth(month: string, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat("en-US", { month: style, year: "numeric", timeZone: "UTC" }).format(
    monthAsDate(month),
  );
}

// Which month to open on: the one asked for, else this month if it has
// goals, else the next month that does, else the last one.
export function pickMonth(months: string[], requested: string | undefined, current: string) {
  if (requested && MONTH_PATTERN.test(requested)) return requested;
  if (months.includes(current)) return current;
  return months.find((m) => m > current) ?? months[months.length - 1] ?? current;
}

export function countDone(goals: ChecklistGoal[]) {
  let done = 0;
  let total = 0;
  for (const goal of goals) {
    total += goal.tasks.length;
    done += goal.tasks.filter((t) => t.done).length;
  }
  return { done, total };
}

// A link is either one of the app's own pages or an outside web address.
export function isValidChecklistLink(link: string) {
  if (link.startsWith("/")) return !link.startsWith("//");
  try {
    const url = new URL(link);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
