import { createServiceRoleClient } from "@/lib/supabase/server";
import { monthFromDate, type ChecklistGoal } from "@/lib/checklist";

type TaskRow = {
  id: string;
  title: string;
  details: string | null;
  link_url: string | null;
  position: number;
  done_at: string | null;
  created_at: string;
};

type GoalRow = {
  id: string;
  month: string;
  title: string;
  details: string | null;
  checklist_tasks: TaskRow[] | null;
};

// Admin-only, like the rest of /admin: the admin layout gates the page and
// the tables are closed to the data API, so this reads with the service role.
export async function getChecklist(): Promise<ChecklistGoal[]> {
  const { data } = await createServiceRoleClient()
    .from("checklist_goals")
    .select("id, month, title, details, checklist_tasks(id, title, details, link_url, position, done_at, created_at)")
    .order("month")
    .order("position")
    .order("created_at");

  return ((data ?? []) as GoalRow[]).map((goal) => ({
    id: goal.id,
    month: monthFromDate(goal.month),
    title: goal.title,
    details: goal.details,
    tasks: [...(goal.checklist_tasks ?? [])]
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at))
      .map((task) => ({
        id: task.id,
        title: task.title,
        details: task.details,
        linkUrl: task.link_url,
        done: task.done_at !== null,
      })),
  }));
}
