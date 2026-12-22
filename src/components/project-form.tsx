import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FieldError } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProject, type Project } from "@/lib/data";
import { STATUSES, VIDEO_TYPES, toISODate } from "@/lib/project-rules";
import { cn } from "@/lib/utils";

const schema = z.object({
  client_id: z.string().min(1, "Choose a client"),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(150, "Title must be 150 characters or fewer"),
  video_type: z.string().min(1, "Choose a video type"),
  deadline: z.string().min(1, "Deadline is required"),
  status: z.string().min(1),
  price: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\d{1,9}([.,]\d{1,2})?$/.test(v),
      "Enter an amount like 450 or 450.50",
    ),
  notes: z.string().trim().max(2000, "Notes must be 2000 characters or fewer"),
});
type Values = z.infer<typeof schema>;

export function ProjectForm({
  clients,
  project,
  defaultClientId,
  onSaved,
  onCancel,
}: {
  clients: { id: string; name: string }[];
  project?: Project;
  defaultClientId?: string;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const queryClient = useQueryClient();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      client_id:
        project?.client_id ??
        (clients.some((c) => c.id === defaultClientId) ? (defaultClientId ?? "") : ""),
      title: project?.title ?? "",
      video_type: project?.video_type ?? "Promo / Ad",
      deadline: project?.deadline ?? "",
      status: project?.status ?? "In progress",
      price: project?.price == null ? "" : String(project.price),
      notes: project?.notes ?? "",
    },
  });
  const { errors } = form.formState;

  const mutation = useMutation({
    mutationFn: (values: Values) => saveProject(values, project?.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success(project ? "Project updated" : "Project saved");
      onSaved();
    },
    onError: () => toast.error("Something went wrong"),
  });

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
    >
      <div className="grid gap-2">
        <Label htmlFor="project-client">Client</Label>
        <Controller
          control={form.control}
          name="client_id"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="project-client" aria-invalid={!!errors.client_id}>
                <SelectValue placeholder="Choose a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError message={errors.client_id?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="project-title">Title</Label>
        <Input id="project-title" aria-invalid={!!errors.title} {...form.register("title")} />
        <FieldError message={errors.title?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="project-type">Video type</Label>
          <Controller
            control={form.control}
            name="video_type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="project-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VIDEO_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={errors.video_type?.message} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="project-deadline">Deadline</Label>
          <Controller
            control={form.control}
            name="deadline"
            render={({ field }) => (
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="project-deadline"
                    type="button"
                    variant="outline"
                    aria-invalid={!!errors.deadline}
                    className={cn(
                      "w-full justify-start bg-transparent text-left font-normal",
                      !field.value && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon />
                    {field.value ? format(parseISO(field.value), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    {...(field.value ? { selected: parseISO(field.value) } : {})}
                    {...(field.value ? { defaultMonth: parseISO(field.value) } : {})}
                    onSelect={(date) => {
                      field.onChange(date ? toISODate(date) : "");
                      setCalendarOpen(false);
                    }}
                    className="pointer-events-auto p-3"
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          <FieldError message={errors.deadline?.message} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="project-status">Status</Label>
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="project-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="project-price">Price (EUR)</Label>
          <Input
            id="project-price"
            inputMode="decimal"
            placeholder="Optional"
            aria-invalid={!!errors.price}
            {...form.register("price")}
          />
          <FieldError message={errors.price?.message} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="project-notes">Notes</Label>
        <Textarea id="project-notes" rows={4} placeholder="Optional" {...form.register("notes")} />
        <FieldError message={errors.notes?.message} />
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={mutation.isPending}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
          {mutation.isPending ? "Saving…" : "Save project"}
        </Button>
      </div>
    </form>
  );
}
