import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Clapperboard, Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ClientFormDialog } from "@/components/client-form-dialog";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState, Page, PageError } from "@/components/page-parts";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { clientDetailOptions, deleteClient } from "@/lib/data";
import { formatDeadline, formatPrice, isOverdue, toISODate } from "@/lib/project-rules";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/clients/$id")({
  head: () => pageMeta("Client details – CutBoard", "Contact details and every project for this client."),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(clientDetailOptions(params.id)),
  component: ClientDetails,
  errorComponent: PageError,
  notFoundComponent: () => (
    <Page>
      <EmptyState
        icon={Clapperboard}
        title="Client not found"
        description="This client doesn't exist or was deleted."
        action={
          <Button asChild>
            <Link to="/clients">Back to clients</Link>
          </Button>
        }
      />
    </Page>
  ),
});

function ClientDetails() {
  const { id } = Route.useParams();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(clientDetailOptions(id));
  const { client, projects } = data;
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const today = toISODate(new Date());

  const remove = useMutation({
    mutationFn: () => deleteClient(id),
    onSuccess: async () => {
      toast.success("Client deleted");
      await navigate({ to: "/clients" });
      queryClient.removeQueries({ queryKey: ["clients", "detail", id] });
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Something went wrong"),
  });

  return (
    <Page>
      <Link
        to="/clients"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All clients
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{client.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{client.company ?? "No company"}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil />
              Edit client
            </Button>
            <Button variant="destructive" onClick={() => setDeleting(true)}>
              <Trash2 />
              Delete client
            </Button>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="mt-1 flex items-center gap-2 break-all">
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              {client.email ? (
                <a href={`mailto:${encodeURIComponent(client.email)}`} className="hover:text-primary">
                  {client.email}
                </a>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="mt-1 flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-muted-foreground" />
              {client.phone ?? "—"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Notes</dt>
            <dd className="mt-1 whitespace-pre-wrap">{client.notes ?? "—"}</dd>
          </div>
        </dl>
      </div>

      <div className="mb-4 mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">Projects ({projects.length})</h2>
        <Button asChild>
          <Link to="/projects/new" search={{ client: client.id }}>
            <Plus />
            Add project for this client
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No projects for this client yet"
          description="Add the first video you're editing for them."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Video type</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => {
                const overdue = isOverdue(p, today);
                return (
                  <TableRow key={p.id} className={cn(overdue && "bg-destructive/10 hover:bg-destructive/15")}>
                    <TableCell className="min-w-40 font-medium">{p.title}</TableCell>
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
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <ClientFormDialog open={editing} onOpenChange={setEditing} client={client} />
      <ConfirmDelete
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${client.name}?`}
        description={
          projects.length > 0
            ? `This also deletes their ${projects.length} ${projects.length === 1 ? "project" : "projects"}. This can't be undone.`
            : "This can't be undone."
        }
        onConfirm={() => remove.mutate()}
        pending={remove.isPending}
      />
    </Page>
  );
}
