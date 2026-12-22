import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FieldError } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveClient, type Client } from "@/lib/data";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  company: z.string().trim().max(100, "Company must be 100 characters or fewer"),
  email: z
    .string()
    .trim()
    .max(255, "Email must be 255 characters or fewer")
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address"),
  phone: z.string().trim().max(50, "Phone must be 50 characters or fewer"),
  notes: z.string().trim().max(2000, "Notes must be 2000 characters or fewer"),
});
type Values = z.infer<typeof schema>;

const valuesOf = (client?: Client): Values => ({
  name: client?.name ?? "",
  company: client?.company ?? "",
  email: client?.email ?? "",
  phone: client?.phone ?? "",
  notes: client?.notes ?? "",
});

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client;
}) {
  const queryClient = useQueryClient();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: valuesOf(client) });
  const { errors } = form.formState;
  const { reset } = form;

  useEffect(() => {
    if (open) reset(valuesOf(client));
  }, [open, client, reset]);

  const mutation = useMutation({
    mutationFn: (values: Values) => saveClient(values, client?.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success(client ? "Client updated" : "Client saved");
      onOpenChange(false);
    },
    onError: () => toast.error("Something went wrong"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{client ? "Edit client" : "Add client"}</DialogTitle>
          <DialogDescription>Only the name is required.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="grid gap-2">
            <Label htmlFor="client-name">Name</Label>
            <Input id="client-name" aria-invalid={!!errors.name} {...form.register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-company">Company</Label>
            <Input id="client-company" {...form.register("company")} />
            <FieldError message={errors.company?.message} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="client-email">Email</Label>
              <Input id="client-email" type="email" {...form.register("email")} />
              <FieldError message={errors.email?.message} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="client-phone">Phone</Label>
              <Input id="client-phone" type="tel" {...form.register("phone")} />
              <FieldError message={errors.phone?.message} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-notes">Notes</Label>
            <Textarea id="client-notes" rows={3} {...form.register("notes")} />
            <FieldError message={errors.notes?.message} />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
              {mutation.isPending ? "Saving…" : "Save client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
