import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const linkClass =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[status=active]:text-primary";

export function SiteNav() {
  const { session, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const close = () => setOpen(false);

  // Leave the protected page first, so signing out never races its redirect to Login.
  const logout = async () => {
    close();
    await navigate({ to: "/" });
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Something went wrong");
      return;
    }
    queryClient.clear();
    toast.success("Logged out");
  };

  const links = loading ? null : session ? (
    <>
      <Link to="/dashboard" className={linkClass} onClick={close}>
        Dashboard
      </Link>
      <Link to="/clients" className={linkClass} onClick={close}>
        Clients
      </Link>
      <Link to="/projects" className={linkClass} activeOptions={{ exact: true }} onClick={close}>
        Projects
      </Link>
      <Link to="/projects/new" className={linkClass} onClick={close}>
        New Project
      </Link>
      <Button variant="ghost" size="sm" className="justify-start px-3" onClick={logout}>
        <LogOut />
        Logout
      </Button>
    </>
  ) : (
    <>
      <Link to="/" className={linkClass} activeOptions={{ exact: true }} onClick={close}>
        Home
      </Link>
      <Link to="/login" className={linkClass} onClick={close}>
        Login
      </Link>
      <Link to="/register" className={linkClass} onClick={close}>
        Register
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to={session ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
          onClick={close}
        >
          <LogoMark className="size-7" />
          CutBoard
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links}
        </nav>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open ? (
        <nav aria-label="Mobile" className="flex flex-col gap-1 border-t px-4 py-3 md:hidden">
          {links}
        </nav>
      ) : null}
    </header>
  );
}
