"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail01Icon, ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

const formSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof formSchema>;

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "" },
  });

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(values: FormValues) {
    setServerError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      console.log("Forgot password request:", values);
      setSubmitted(true);
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <HugeiconsIcon icon={Mail01Icon} className="size-6 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-lg">Check your email</h2>
          <p className="text-muted-foreground text-sm">
            If an account exists for <span className="font-medium text-foreground">{form.getValues("email")}</span>,
            we&apos;ve sent a password reset link. Check your spam folder if you don&apos;t see it.
          </p>
        </div>
        <Button variant="outline" onClick={() => setSubmitted(false)}>
          Try another email
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="forgot-email">Email address</FieldLabel>
              <Input
                {...field}
                id="forgot-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <Button className="w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Spinner />
            Sending reset link...
          </span>
        ) : (
          "Send reset link"
        )}
      </Button>
      <div className="text-center">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3" />
          Back to sign in
        </Link>
      </div>
    </form>
  );
}
