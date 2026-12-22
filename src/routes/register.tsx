import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthCard } from "@/components/auth-card";
import { FieldError } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/register")({
  head: () =>
    pageMeta(
      "Register – CutBoard",
      "Create a free CutBoard account to track your video editing clients, projects and deadlines.",
    ),
  component: RegisterPage,
});

const schema = z
  .object({
    email: z.string().trim().min(1, "Email is required").max(255).email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(72, "Password must be 72 characters or fewer"),
    confirm: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });
type Values = z.infer<typeof schema>;

const ALREADY = "This email is already registered. Try logging in instead.";

function registerErrorMessage(message: string) {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already been registered")) return ALREADY;
  if (m.includes("password")) return "That password isn't allowed. Please choose a stronger one.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a moment and try again.";
  return "Something went wrong. Please try again.";
}

function RegisterPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", confirm: "" },
  });
  const { errors, isSubmitting } = form.formState;

  // The only redirect after signing in: it runs once the session is known.
  useEffect(() => {
    if (session) void navigate({ to: "/dashboard", replace: true });
  }, [session, navigate]);

  const onSubmit = async (values: Values) => {
    setFormError(null);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setFormError(registerErrorMessage(error.message));
      return;
    }
    if (data.session) {
      toast.success("Account created");
      return;
    }
    // With email confirmation on, an existing address comes back with no identities.
    if (data.user && data.user.identities?.length === 0) {
      setFormError(ALREADY);
      return;
    }
    setConfirmEmail(values.email);
  };

  if (confirmEmail) {
    return (
      <AuthCard
        title="Check your email"
        description={`We sent a confirmation link to ${confirmEmail}. Open it, then log in.`}
        footer={
          <Link to="/login" className="font-medium text-primary hover:underline">
            Go to login
          </Link>
        }
      >
        <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-4 text-sm text-primary">
          <MailCheck className="size-5 shrink-0" />
          Your account is almost ready.
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start tracking your clients and projects."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form noValidate className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...form.register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            {...form.register("confirm")}
          />
          <FieldError message={errors.confirm?.message} />
        </div>
        {formError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          {isSubmitting ? "Creating account…" : "Register"}
        </Button>
      </form>
    </AuthCard>
  );
}
