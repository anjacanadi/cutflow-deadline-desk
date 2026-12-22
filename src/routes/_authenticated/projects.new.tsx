import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Users } from "lucide-react";

import { EmptyState, Page, PageError, PageHeader } from "@/components/page-parts";
import { ProjectForm } from "@/components/project-form";
import { Button } from "@/components/ui/button";
import { clientOptionsOptions } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/projects/new")({
  head: () => pageMeta("New project – CutBoard", "Add a new video project and its deadline."),
  validateSearch: (s: Record<string, unknown>): { client?: string } => {
    const client = s["client"];
    return typeof client === "string" && client ? { client } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(clientOptionsOptions()),
  component: NewProjectPage,
  errorComponent: PageError,
});

function NewProjectPage() {
  const { client } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: clients } = useSuspenseQuery(clientOptionsOptions());

  return (
    <Page>
      <div className="mx-auto max-w-2xl">
        <PageHeader title="New project" description="Add a video you're editing for a client." />
        {clients.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Add a client first"
            description="A project belongs to a client, and you don't have any clients yet."
            action={
              <Button asChild>
                <Link to="/clients">Add your first client</Link>
              </Button>
            }
          />
        ) : (
          <div className="rounded-xl border bg-card p-6 shadow-card">
            <ProjectForm
              clients={clients}
              {...(client ? { defaultClientId: client } : {})}
              onSaved={() => void navigate({ to: "/projects" })}
            />
          </div>
        )}
      </div>
    </Page>
  );
}
