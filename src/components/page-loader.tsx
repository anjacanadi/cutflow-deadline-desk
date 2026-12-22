import { Loader2 } from "lucide-react";

export function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[50vh] items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-5 animate-spin text-primary" />
      <span className="text-sm">Loading…</span>
    </div>
  );
}
