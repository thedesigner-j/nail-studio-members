"use client";

import { useActionState, useOptimistic, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import type { ChecklistGoal, ChecklistTask } from "@/lib/checklist";
import { NAV_ITEMS } from "../nav-links";
import {
  addChecklistTask,
  deleteChecklistGoal,
  deleteChecklistTask,
  setChecklistTaskDone,
  updateChecklistGoal,
  updateChecklistTask,
  type ChecklistFormState,
} from "./actions";

function linkLabel(url: string) {
  if (url.startsWith("/")) {
    const item = NAV_ITEMS.find((i) => url === i.href || url.startsWith(`${i.href}/`) || url.startsWith(`${i.href}?`));
    return item ? `Open ${item.label}` : "Open";
  }
  try {
    return `Open ${new URL(url).hostname.replace(/^www\./, "")}`;
  } catch {
    return "Open link";
  }
}

function TaskLink({ url }: { url: string }) {
  const label = linkLabel(url);
  if (url.startsWith("/")) {
    return (
      <Link href={url} className="text-xs font-medium text-neutral-500 underline hover:text-neutral-900">
        {label} →
      </Link>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs font-medium text-neutral-500 underline hover:text-neutral-900"
    >
      {label} ↗
    </a>
  );
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="h-2 overflow-hidden rounded-full bg-neutral-100"
    >
      <div
        className={`h-full rounded-full transition-all ${pct === 100 ? "bg-emerald-500" : "bg-neutral-900"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function FormError({ state }: { state: ChecklistFormState }) {
  return state?.error ? <p className="text-sm text-red-600">{state.error}</p> : null;
}

// Submits through the action without React's automatic form reset, so an
// edit that's rejected (say, a bad link) keeps what the admin typed.
function keepInputs(dispatch: (formData: FormData) => void, start: (callback: () => void) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    start(() => dispatch(formData));
  };
}

function EditTaskForm({ task, onClose }: { task: ChecklistTask; onClose: () => void }) {
  const [, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: ChecklistFormState, formData: FormData) => {
    const result = await updateChecklistTask(prev, formData);
    if (!result.error) onClose();
    return result;
  }, null);

  function handleDelete() {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    startDelete(async () => {
      const result = await deleteChecklistTask(task.id);
      if (result.error) setDeleteError(result.error);
      else onClose();
    });
  }

  return (
    <form onSubmit={keepInputs(formAction, startSave)} className="space-y-2 rounded-xl bg-neutral-50 p-3">
      <input type="hidden" name="id" value={task.id} />
      <div>
        <label className="field-label" htmlFor={`task-title-${task.id}`}>
          Task
        </label>
        <input
          id={`task-title-${task.id}`}
          name="title"
          defaultValue={task.title}
          required
          maxLength={200}
          className="field-input bg-white"
        />
      </div>
      <div>
        <label className="field-label" htmlFor={`task-details-${task.id}`}>
          Details (optional)
        </label>
        <textarea
          id={`task-details-${task.id}`}
          name="details"
          defaultValue={task.details ?? ""}
          rows={2}
          maxLength={500}
          className="field-input bg-white"
        />
      </div>
      <div>
        <label className="field-label" htmlFor={`task-link-${task.id}`}>
          Link (optional)
        </label>
        <input
          id={`task-link-${task.id}`}
          name="link"
          defaultValue={task.linkUrl ?? ""}
          placeholder="/admin/services or https://…"
          className="field-input bg-white"
        />
      </div>
      <FormError state={state} />
      {deleteError && <p className="text-sm text-red-600">{deleteError}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending} className="btn-primary btn-sm">
          {pending ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary btn-sm">
          Cancel
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="ml-auto text-xs font-medium text-red-600 hover:text-red-700"
        >
          {deleting ? "Deleting..." : "Delete task"}
        </button>
      </div>
    </form>
  );
}

function EditGoalForm({ goal, taskCount, onClose }: { goal: ChecklistGoal; taskCount: number; onClose: () => void }) {
  const [, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: ChecklistFormState, formData: FormData) => {
    const result = await updateChecklistGoal(prev, formData);
    if (!result.error) onClose();
    return result;
  }, null);

  function handleDelete() {
    const what = taskCount === 1 ? "its 1 task" : `its ${taskCount} tasks`;
    if (!window.confirm(`Delete "${goal.title}" and ${what}?`)) return;
    startDelete(async () => {
      const result = await deleteChecklistGoal(goal.id);
      if (result.error) setDeleteError(result.error);
    });
  }

  return (
    <form onSubmit={keepInputs(formAction, startSave)} className="space-y-2 rounded-xl bg-neutral-50 p-3">
      <input type="hidden" name="id" value={goal.id} />
      <div>
        <label className="field-label" htmlFor={`goal-title-${goal.id}`}>
          Goal
        </label>
        <input
          id={`goal-title-${goal.id}`}
          name="title"
          defaultValue={goal.title}
          required
          maxLength={120}
          className="field-input bg-white"
        />
      </div>
      <div>
        <label className="field-label" htmlFor={`goal-details-${goal.id}`}>
          Details (optional)
        </label>
        <textarea
          id={`goal-details-${goal.id}`}
          name="details"
          defaultValue={goal.details ?? ""}
          rows={2}
          maxLength={500}
          className="field-input bg-white"
        />
      </div>
      <div>
        <label className="field-label" htmlFor={`goal-month-${goal.id}`}>
          Month
        </label>
        <input
          id={`goal-month-${goal.id}`}
          type="month"
          name="month"
          defaultValue={goal.month}
          required
          className="field-input bg-white"
        />
      </div>
      <FormError state={state} />
      {deleteError && <p className="text-sm text-red-600">{deleteError}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending} className="btn-primary btn-sm">
          {pending ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary btn-sm">
          Cancel
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="ml-auto text-xs font-medium text-red-600 hover:text-red-700"
        >
          {deleting ? "Deleting..." : "Delete goal"}
        </button>
      </div>
    </form>
  );
}

function AddTaskForm({ goalId }: { goalId: string }) {
  const [state, formAction, pending] = useActionState(addChecklistTask, null);

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="goalId" value={goalId} />
      <div className="flex gap-2">
        <input
          name="title"
          required
          maxLength={200}
          placeholder="Add a task"
          aria-label="New task"
          className="field-input"
        />
        <button type="submit" disabled={pending} className="btn-secondary btn-sm shrink-0">
          {pending ? "Adding..." : "Add"}
        </button>
      </div>
      <FormError state={state} />
    </form>
  );
}

export default function GoalCard({ goal, isMain }: { goal: ChecklistGoal; isMain: boolean }) {
  const [tasks, setOptimisticDone] = useOptimistic(
    goal.tasks,
    (current, change: { id: string; done: boolean }) =>
      current.map((t) => (t.id === change.id ? { ...t, done: change.done } : t)),
  );
  const [, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [editingGoal, setEditingGoal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const complete = total > 0 && done === total;

  function toggle(task: ChecklistTask) {
    setError("");
    startTransition(async () => {
      setOptimisticDone({ id: task.id, done: !task.done });
      const result = await setChecklistTaskDone(task.id, !task.done);
      if (result.error) setError(result.error);
    });
  }

  return (
    <section className="card space-y-4" aria-labelledby={`goal-${goal.id}`}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
              {isMain ? "Main goal" : "Goal"}
            </p>
            <h2 id={`goal-${goal.id}`} className="mt-0.5 text-lg font-semibold text-neutral-900">
              {goal.title}
            </h2>
            {goal.details && <p className="mt-0.5 text-sm text-neutral-500">{goal.details}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {complete && <span className="badge bg-emerald-100 text-emerald-700">Done</span>}
            {!editingGoal && (
              <button
                type="button"
                onClick={() => setEditingGoal(true)}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
              >
                Edit
              </button>
            )}
          </div>
        </div>

        {editingGoal && <EditGoalForm goal={goal} taskCount={total} onClose={() => setEditingGoal(false)} />}

        <div className="space-y-1.5">
          <ProgressBar done={done} total={total} label={`${goal.title} progress`} />
          <p className="text-xs text-neutral-500">
            {total === 0 ? "No tasks yet" : `${done} of ${total} done`}
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {total > 0 && (
        <ul className="divide-y divide-neutral-100">
          {tasks.map((task) => (
            <li key={task.id} className="py-2.5">
              {editingTaskId === task.id ? (
                <EditTaskForm task={task} onClose={() => setEditingTaskId(null)} />
              ) : (
                <div className="flex items-start gap-3">
                  <input
                    id={`task-${task.id}`}
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggle(task)}
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-neutral-900"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`task-${task.id}`}
                      className={`block cursor-pointer text-sm font-medium ${
                        task.done ? "text-neutral-400 line-through" : "text-neutral-900"
                      }`}
                    >
                      {task.title}
                    </label>
                    {task.details && (
                      <p className={`mt-0.5 text-sm ${task.done ? "text-neutral-400" : "text-neutral-500"}`}>
                        {task.details}
                      </p>
                    )}
                    {task.linkUrl && (
                      <div className="mt-1">
                        <TaskLink url={task.linkUrl} />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingTaskId(task.id)}
                    aria-label={`Edit "${task.title}"`}
                    className="shrink-0 text-xs font-medium text-neutral-400 hover:text-neutral-900"
                  >
                    Edit
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <AddTaskForm goalId={goal.id} />
    </section>
  );
}
