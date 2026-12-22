import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CheckCircle2, Plus, Timer, Users } from "lucide-react";

import { EmptyState, Page, PageError, PageHeader } from "@/components/page-parts";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { dashboardOptions } from "@/lib/data";
import { deadlineHint, formatDeadline, isOverdue } from "@/lib/project-rules";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageMeta("Dashboard – CutBoard", "Your clients, projects and upcoming deadlines at a glance."),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardOptions()),
  component: Dashboard,
  errorComponent: PageError,
});

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardOptions());
  const stats = [
    { label: "Total clients", value: data.clientCount, icon: Users, tone: "text-primary bg-primary/15" },
    { label: "In progress", value: data.inProgressCount, icon: Timer, tone: "text-warning bg-warning/15" },
    { label: "Delivered", value: data.deliveredCount, icon: CheckCircle2, tone: "text-success bg-success/15" },
  ];

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        description="What's on your timeline right now."
        actions={
          <Button asChild>
            <Link to="/projects/new">
              <Plus />
              New project
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-card">
            <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", s.tone)}>
              <s.icon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="text-3xl font-semibold tabular-nums">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-4 mt-10 text-lg font-semibold">Deadlines in the next 7 days</h2>
      {data.upcoming.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="Nothing due this week"
          description="No deadlines in the next 7 days and nothing overdue. Enjoy the breathing room."
        />
      ) : (
        <ul className="grid gap-3">
          {data.upcoming.map((p) => {
            const overdue = isOverdue(p, data.today);
            return (
              <li
                key={p.id}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4 shadow-card",
                  overdue && "border-destructive/50 bg-destructive/10",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {p.clients ? (
                      <Link
                        to="/clients/$id"
                        params={{ id: p.clients.id }}
                        className="hover:text-foreground hover:underline"
                      >
                        {p.clients.name}
                      </Link>
                    ) : null}
                    {" · "}
                    {p.video_type}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={p.status} overdue={overdue} />
                  <p className={cn("text-xs", overdue ? "text-destructive" : "text-muted-foreground")}>
                    {formatDeadline(p.deadline)} · {deadlineHint(p.deadline, data.today)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
