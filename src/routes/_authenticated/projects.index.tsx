import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Check, Clapperboard, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState, Page, PageError, PageHeader } from "@/components/page-parts";
import { ProjectForm } from "@/components/project-form";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  clientOptionsOptions,
  deleteProject,
  projectsListOptions,
  setProjectStatus,
  type ProjectWithClient,
} from "@/lib/data";
import {
  formatDeadline,
  formatPrice,
  isOverdue,
  toggledStatus,
  toISODate,
  type ProjectStatus,
} from "@/lib/project-rules";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Search = { status?: ProjectStatus; sort?: "desc" };

export const Route = createFileRoute("/_authenticated/projects/")({
  head: () => pageMeta("Projects – CutBoard", "Every video project, with deadlines, status and price."),
  validateSearch: (s: Record<string, unknown>): Search => {
    const status = s["status"];
    return {
      ...(status === "In progress" || status === "Delivered" ? { status } : {}),
      ...(s["sort"] === "desc" ? { sort: "desc" as const } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ status: search.status ?? ("All" as const), sort: search.sort ?? ("asc" as const) }),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(projectsListOptions(deps.status, deps.sort)),
      context.queryClient.ensureQueryData(clientOptionsOptions()),
    ]),
  component: ProjectsPage,
  errorComponent: PageError,
});

const FILTERS = ["All", "In progress", "Delivered"] as const;

function ProjectsPage() {
  const search = Route.useSearch();
  const status = search.status ?? "All";
  const sort = search.sort ?? "asc";
  const queryClient = useQueryClient();
  const { data: projects } = useSuspenseQuery(projectsListOptions(status, sort));
  const { data: clients } = useSuspenseQuery(clientOptionsOptions());
  const [editing, setEditing] = useState<ProjectWithClient | null>(null);
  const [deleting, setDeleting] = useState<ProjectWithClient | null>(null);
  const today = toISODate(new Date());
  const sortSearch = search.sort ? { sort: search.sort } : {};

  const toggle = useMutation({
    mutationFn: (p: ProjectWithClient) => setProjectStatus(p.id, toggledStatus(p.status)),
    onSuccess: async (_d, p) => {
      await queryClient.invalidateQueries();
      toast.success(`Marked as ${toggledStatus(p.status).toLowerCase()}`);
    },
    onError: () => toast.error("Something went wrong"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Project deleted");
      setDeleting(null);
    },
    onError: () => toast.error("Something went wrong"),
  });

  return (
    <Page>
      <PageHeader
        title="Projects"
        description="Every cut you're working on or have shipped."
        actions={
          <Button asChild>
            <Link to="/projects/new">
              <Plus />
              New project
            </Link>
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter by status" className="inline-flex w-fit rounded-lg border bg-card p-1">
          {FILTERS.map((f) => (
            <Link
              key={f}
              to="/projects"
              search={f === "All" ? sortSearch : { ...sortSearch, status: f }}
              aria-current={status === f ? "true" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                status === f && "bg-primary text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {f}
            </Link>
          ))}
        </div>
        <Button asChild variant="outline" className="w-fit bg-transparent">
          <Link
            to="/projects"
            search={{
              ...(search.status ? { status: search.status } : {}),
              ...(sort === "asc" ? { sort: "desc" as const } : {}),
            }}
          >
            {sort === "asc" ? <ArrowUp /> : <ArrowDown />}
            Deadline: {sort === "asc" ? "earliest first" : "latest first"}
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        status === "All" ? (
          <EmptyState
            icon={Clapperboard}
            title="No projects yet"
            description="Add your first project to start tracking its deadline."
            action={
              <Button asChild>
                <Link to="/projects/new">
                  <Plus />
                  New project
                </Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Clapperboard}
            title={`No ${status.toLowerCase()} projects`}
            description="Try a different filter."
          />
        )
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Video type</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => {
                const overdue = isOverdue(p, today);
                const delivered = p.status === "Delivered";
                return (
                  <TableRow key={p.id} className={cn(overdue && "bg-destructive/10 hover:bg-destructive/15")}>
                    <TableCell className="min-w-40 font-medium">{p.title}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {p.clients ? (
                        <Link
                          to="/clients/$id"
                          params={{ id: p.clients.id }}
                          className="text-primary hover:underline"
                        >
                          {p.clients.name}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{p.video_type}</TableCell>
                    <TableCell className={cn("whitespace-nowrap", overdue && "text-destructive")}>
                      {formatDeadline(p.deadline)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} overdue={overdue} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular-nums">
                      {formatPrice(p.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-transparent"
                          disabled={toggle.isPending && toggle.variables?.id === p.id}
                          onClick={() => toggle.mutate(p)}
                        >
                          {delivered ? <RotateCcw /> : <Check />}
                          {delivered ? "Mark in progress" : "Mark delivered"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${p.title}`}
                          onClick={() => setEditing(p)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:text-destructive"
                          aria-label={`Delete ${p.title}`}
                          onClick={() => setDeleting(p)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit project</DialogTitle>
            <DialogDescription>Update the details and save.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <ProjectForm
              key={editing.id}
              clients={clients}
              project={editing}
              onSaved={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.title ?? "project"}?`}
        description="This can't be undone."
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        pending={remove.isPending}
      />
    </Page>
  );
}
