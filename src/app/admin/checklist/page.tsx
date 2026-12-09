import Link from "next/link";
import { getChecklist } from "@/lib/checklist-data";
import { countDone, formatMonth, pickMonth } from "@/lib/checklist";
import { todayInBusinessTimezone } from "@/lib/timezone";
import GoalCard, { ProgressBar } from "./goal-card";
import NewGoalForm from "./new-goal-form";

export default async function AdminChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month: requested } = await searchParams;
  const load = await getChecklist();

  if (load.status !== "ok") {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Checklist</h1>
        <div role="alert" className="card space-y-2 border-amber-300 bg-amber-50">
          {load.status === "missing" ? (
            <>
              <h2 className="font-medium text-neutral-900">The checklist needs a database update</h2>
              <p className="text-sm text-neutral-700">
                This database doesn&apos;t have the checklist yet. If you&apos;re running the app on your
                computer, stop it (Control+C) and start it again with <code>npm run local</code>: that applies
                the update. On the live app, apply <code>supabase/migrations/0020_checklist.sql</code> to the
                database. Your January plan appears as soon as it&apos;s in.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-medium text-neutral-900">Couldn&apos;t load the checklist</h2>
              <p className="text-sm text-neutral-700">Refresh the page to try again.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const goals = load.goals;

  const currentMonth = todayInBusinessTimezone().slice(0, 7);
  const goalMonths = [...new Set(goals.map((g) => g.month))];
  const month = pickMonth(goalMonths, requested, currentMonth);
  const months = [...new Set([...goalMonths, month])].sort();

  const monthGoals = goals.filter((g) => g.month === month);
  const { done, total } = countDone(monthGoals);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Checklist</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Your plan, month by month: a main goal broken into smaller tasks. Only admins can see this.
        </p>
      </div>

      <nav
        aria-label="Months"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {months.map((m) => {
          const counts = countDone(goals.filter((g) => g.month === m));
          const active = m === month;
          const complete = counts.total > 0 && counts.done === counts.total;
          return (
            <Link
              key={m}
              href={`/admin/checklist?month=${m}`}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 flex-col items-center rounded-2xl border px-4 py-2 text-sm transition-colors ${
                active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
              }`}
            >
              <span className="font-medium">{formatMonth(m, "short")}</span>
              <span
                className={`text-xs ${
                  active ? "text-neutral-300" : complete ? "text-emerald-600" : "text-neutral-400"
                }`}
              >
                {counts.total === 0 ? "—" : complete ? "All done" : `${counts.done}/${counts.total}`}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold text-neutral-900">{formatMonth(month)}</h2>
          {total > 0 && (
            <p className="text-sm text-neutral-500">
              {done} of {total} tasks done
            </p>
          )}
        </div>
        {/* With one goal, its own bar already shows this. */}
        {monthGoals.length > 1 && total > 0 && (
          <ProgressBar done={done} total={total} label={`${formatMonth(month)} progress`} />
        )}
      </div>

      {monthGoals.length === 0 && (
        <p className="text-sm text-neutral-500">No goals for {formatMonth(month)} yet.</p>
      )}

      {monthGoals.map((goal, i) => (
        <GoalCard key={goal.id} goal={goal} isMain={i === 0} />
      ))}

      <NewGoalForm key={month} month={month} startOpen={monthGoals.length === 0} />
    </div>
  );
}
