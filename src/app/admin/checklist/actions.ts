"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { MONTH_PATTERN, isValidChecklistLink, monthToDate } from "@/lib/checklist";
import { requireAdmin } from "../require-admin";

export type ChecklistFormState = { error: string } | null;

const NOT_ADMIN = { error: "You must be an admin to do that." };
const PATH = "/admin/checklist";

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function parseTask(formData: FormData) {
  const title = text(formData, "title");
  const details = text(formData, "details");
  const link = text(formData, "link");
  if (!title) return { error: "Give the task a name." };
  if (title.length > 200) return { error: "Keep the task name under 200 characters." };
  if (details.length > 500) return { error: "Keep the details under 500 characters." };
  if (link && !isValidChecklistLink(link)) {
    return { error: "The link should be an app page like /admin/services, or a full https:// address." };
  }
  return { fields: { title, details: details || null, link_url: link || null } };
}

function parseGoal(formData: FormData) {
  const title = text(formData, "title");
  const details = text(formData, "details");
  const month = text(formData, "month");
  if (!title) return { error: "Give the goal a name." };
  if (title.length > 120) return { error: "Keep the goal name under 120 characters." };
  if (details.length > 500) return { error: "Keep the details under 500 characters." };
  if (!MONTH_PATTERN.test(month)) return { error: "Pick a month." };
  return { month, fields: { title, details: details || null, month: monthToDate(month) } };
}

export async function setChecklistTaskDone(taskId: string, done: boolean) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const { error } = await createServiceRoleClient()
    .from("checklist_tasks")
    .update(done ? { done_at: new Date().toISOString(), done_by: admin.id } : { done_at: null, done_by: null })
    .eq("id", taskId);

  revalidatePath(PATH);
  return { error: error ? "Could not save that. Try again." : "" };
}

export async function addChecklistTask(_prev: ChecklistFormState, formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const parsed = parseTask(formData);
  if (!parsed.fields) return { error: parsed.error };

  const goalId = text(formData, "goalId");
  const serviceRole = createServiceRoleClient();
  const { data: last } = await serviceRole
    .from("checklist_tasks")
    .select("position")
    .eq("goal_id", goalId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await serviceRole
    .from("checklist_tasks")
    .insert({ ...parsed.fields, goal_id: goalId, position: (last?.position ?? -1) + 1 });
  if (error) return { error: "Could not add that task." };

  revalidatePath(PATH);
  return { error: "" };
}

export async function updateChecklistTask(_prev: ChecklistFormState, formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const parsed = parseTask(formData);
  if (!parsed.fields) return { error: parsed.error };

  const { error } = await createServiceRoleClient()
    .from("checklist_tasks")
    .update(parsed.fields)
    .eq("id", text(formData, "id"));
  if (error) return { error: "Could not save that task." };

  revalidatePath(PATH);
  return { error: "" };
}

export async function deleteChecklistTask(taskId: string) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const { error } = await createServiceRoleClient().from("checklist_tasks").delete().eq("id", taskId);

  revalidatePath(PATH);
  return { error: error ? "Could not delete that task." : "" };
}

export async function addChecklistGoal(_prev: ChecklistFormState, formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const parsed = parseGoal(formData);
  if (!parsed.fields) return { error: parsed.error };

  const serviceRole = createServiceRoleClient();
  const { data: last } = await serviceRole
    .from("checklist_goals")
    .select("position")
    .eq("month", parsed.fields.month)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await serviceRole
    .from("checklist_goals")
    .insert({ ...parsed.fields, position: (last?.position ?? -1) + 1 });
  if (error) return { error: "Could not add that goal." };

  revalidatePath(PATH);
  redirect(`${PATH}?month=${parsed.month}`);
}

export async function updateChecklistGoal(_prev: ChecklistFormState, formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const parsed = parseGoal(formData);
  if (!parsed.fields) return { error: parsed.error };

  const { error } = await createServiceRoleClient()
    .from("checklist_goals")
    .update(parsed.fields)
    .eq("id", text(formData, "id"));
  if (error) return { error: "Could not save that goal." };

  revalidatePath(PATH);
  return { error: "" };
}

export async function deleteChecklistGoal(goalId: string) {
  const admin = await requireAdmin();
  if (!admin) return NOT_ADMIN;

  const { error } = await createServiceRoleClient().from("checklist_goals").delete().eq("id", goalId);

  revalidatePath(PATH);
  return { error: error ? "Could not delete that goal." : "" };
}
