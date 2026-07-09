"use client";

import { useCallback, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  name: z
    .string()
    .min(1, "Workspace name is required")
    .max(120, "Name must be 120 characters or less"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(63, "Slug must be 63 characters or less")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only",
    ),
  accent: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

type WorkspaceCreateStepProps = {
  defaultValues?: Partial<FormValues>;
  onContinue: (values: FormValues) => void;
};

export function WorkspaceCreateStep({
  defaultValues,
  onContinue,
}: WorkspaceCreateStepProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", slug: "", accent: "blue", ...defaultValues },
  });

  const watchName = form.watch("name");

  const generateSlug = useCallback((name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }, []);

  useEffect(() => {
    const slug = generateSlug(watchName);
    if (slug && !form.getValues("slug")) {
      form.setValue("slug", slug, { shouldValidate: true });
    }
  }, [watchName, generateSlug, form]);

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onContinue)}
      className="flex flex-col gap-5"
    >
      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="ws-name"
                className="font-normal text-[0.8rem] text-muted-foreground/60"
              >
                Workspace name
              </FieldLabel>
              <Input
                {...field}
                id="ws-name"
                placeholder="Acme Inc."
                disabled={form.formState.isSubmitting}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="slug"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="ws-slug"
                className="font-normal text-[0.8rem] text-muted-foreground/60"
              >
                URL
              </FieldLabel>
              <div className="flex items-center rounded-lg border border-input bg-transparent dark:bg-input/30">
                <span className="border-input border-r py-1 pr-2 pl-2.5 text-muted-foreground/70 text-sm dark:border-input/50">
                  tempo.app/
                </span>
                <input
                  {...field}
                  id="ws-slug"
                  placeholder="acme"
                  disabled={form.formState.isSubmitting}
                  aria-invalid={fieldState.invalid}
                  className="h-8 w-full min-w-0 bg-transparent px-2.5 py-1 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <Button
        type="submit"
        className="w-full"
        disabled={form.formState.isSubmitting}
      >
        Create workspace
      </Button>
    </form>
  );
}
