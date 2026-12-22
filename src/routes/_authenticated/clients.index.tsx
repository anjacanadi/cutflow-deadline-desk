import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Plus, Search, SearchX, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { ClientFormDialog } from "@/components/client-form-dialog";
import { EmptyState, Page, PageError, PageHeader } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clientsListOptions } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/clients/")({
  head: () => pageMeta("Clients – CutBoard", "All the clients you edit videos for."),
  validateSearch: (s: Record<string, unknown>): { q?: string } => {
    const q = s["q"];
    return typeof q === "string" && q.trim() ? { q: q.slice(0, 100) } : {};
  },
  loaderDeps: ({ search }) => ({ q: search.q ?? "" }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(clientsListOptions(deps.q)),
  component: ClientsPage,
  errorComponent: PageError,
});

function ClientsPage() {
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: clients } = useSuspenseQuery(clientsListOptions(q));
  const [text, setText] = useState(q);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const next = text.trim();
    if (next === q) return;
    const timer = setTimeout(() => {
      void navigate({ to: ".", search: next ? { q: next } : {}, replace: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [text, q, navigate]);

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <Plus />
      Add client
    </Button>
  );

  return (
    <Page>
      <PageHeader title="Clients" description="Everyone you cut for." actions={addButton} />

      <div className="relative mb-6 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search clients by name"
          placeholder="Search by name"
          className="pl-9"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      {clients.length === 0 ? (
        q ? (
          <EmptyState
            icon={SearchX}
            title="No clients match your search"
            description={`Nothing found for "${q}". Try a different name.`}
          />
        ) : (
          <EmptyState
            icon={Users}
            title="No clients yet"
            description="Add your first client to start tracking their projects."
            action={addButton}
          />
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <li key={c.id}>
              <Link
                to="/clients/$id"
                params={{ id: c.id }}
                className="block h-full rounded-xl border bg-card p-5 shadow-card transition-colors hover:border-primary/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      <Building2 className="size-3.5 shrink-0" />
                      <span className="truncate">{c.company ?? "No company"}</span>
                    </p>
                  </div>
                </div>
                <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{c.projectCount}</span>{" "}
                  {c.projectCount === 1 ? "project" : "projects"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ClientFormDialog open={adding} onOpenChange={setAdding} />
    </Page>
  );
}
