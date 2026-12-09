"use client";

import { useActionState, useState } from "react";
import { addChecklistGoal } from "./actions";

export default function NewGoalForm({ month, startOpen }: { month: string; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [state, formAction, pending] = useActionState(addChecklistGoal, null);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary">
        + Add a goal
      </button>
    );
  }

  return (
    <form action={formAction} className="card space-y-3">
      <h2 className="font-medium text-neutral-900">Add a goal</h2>
      <div>
        <label className="field-label" htmlFor="new-goal-title">
          Goal
        </label>
        <input
          id="new-goal-title"
          name="title"
          required
          maxLength={120}
          placeholder="e.g. Book 10 new clients"
          className="field-input"
        />
      </div>
      <div>
        <label className="field-label" htmlFor="new-goal-details">
          Details (optional)
        </label>
        <textarea id="new-goal-details" name="details" rows={2} maxLength={500} className="field-input" />
      </div>
      <div>
        <label className="field-label" htmlFor="new-goal-month">
          Month
        </label>
        <input
          id="new-goal-month"
          type="month"
          name="month"
          defaultValue={month}
          required
          className="field-input"
        />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn-primary btn-sm">
          {pending ? "Adding..." : "Add goal"}
        </button>
        {!startOpen && (
          <button type="button" onClick={() => setOpen(false)} className="btn-secondary btn-sm">
            Cancel
          </button>
        )}
      </div>
      <p className="text-xs text-neutral-500">Add the smaller tasks once the goal is saved.</p>
    </form>
  );
}
