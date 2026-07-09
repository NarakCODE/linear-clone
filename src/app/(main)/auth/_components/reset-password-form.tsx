"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

const formSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[a-z]/, "Must contain at least one lowercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof formSchema>;

export function ResetPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(values: FormValues) {
    setServerError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      console.log("Reset password:", values.password);
      setSubmitted(true);
    } catch {
      setServerError("This reset link has expired or is invalid. Please request a new one.");
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-6 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-lg">Password reset</h2>
          <p className="text-muted-foreground text-sm">
            Your password has been updated. You can now sign in with your new password.
          </p>
        </div>
        <Button asChild>
          <Link href="/auth/login">Sign in</Link>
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
          name="password"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reset-password">New password</FieldLabel>
              <Input
                {...field}
                id="reset-password"
                type="password"
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
              />
              <FieldContent>
                <p className="text-muted-foreground text-xs">
                  Must include uppercase, lowercase, and a number.
                </p>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reset-confirm-password">Confirm new password</FieldLabel>
              <Input
                {...field}
                id="reset-confirm-password"
                type="password"
                placeholder="Repeat your new password"
                autoComplete="new-password"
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
            Resetting password...
          </span>
        ) : (
          "Reset password"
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
