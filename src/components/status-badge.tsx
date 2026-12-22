import { cn } from "@/lib/utils";

const styles = {
  "In progress": "border-warning/30 bg-warning/15 text-warning",
  Delivered: "border-success/30 bg-success/15 text-success",
  Overdue: "border-destructive/40 bg-destructive/15 text-destructive",
} as const;

export function StatusBadge({ status, overdue = false }: { status: string; overdue?: boolean }) {
  const label = overdue ? "Overdue" : status === "Delivered" ? "Delivered" : "In progress";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[label],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
