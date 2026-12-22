import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";

import { PageLoader } from "@/components/page-loader";
import { useAuth } from "@/hooks/use-auth";

// The session lives in the browser, so everything under this layout renders client-side.
// The redirect runs in the component, not beforeLoad: a redirect thrown while the page is
// still hydrating breaks the router. Data stays private through the database's row-level
// rules, not through this redirect.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthGate,
});

function AuthGate() {
  const { session, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!session) return <Navigate to="/login" replace />;
  return <Outlet />;
}
