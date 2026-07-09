"use client";

import { useCallback, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

const WORKFLOW_TEMPLATES = [
  { value: "engineering", label: "Engineering" },
  { value: "design", label: "Design" },
  { value: "product", label: "Product" },
  { value: "operations", label: "Operations" },
];

const formSchema = z.object({
  name: z
    .string()
    .min(1, "Team name is required")
    .max(120, "Name must be 120 characters or less"),
  key: z
    .string()
    .min(2, "Key must be 2-6 characters")
    .max(6, "Key must be 2-6 characters")
    .regex(/^[A-Z0-9]+$/, "Use uppercase letters and numbers only"),
  workflowTemplate: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

type FirstTeamStepProps = {
  defaultValues?: Partial<FormValues>;
  onBack?: () => void;
  onContinue: (values: FormValues) => void;
  onSkip: () => void;
};

export function FirstTeamStep({
  defaultValues,
  onContinue,
  onSkip,
}: FirstTeamStepProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      key: "",
      workflowTemplate: "engineering",
      ...defaultValues,
    },
  });

  const watchName = form.watch("name");

  const generateKey = useCallback((name: string): string => {
    if (!name) return "";
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.slice(0, 3).toUpperCase();
  }, []);

  useEffect(() => {
    const key = generateKey(watchName);
    if (key && !form.getValues("key")) {
      form.setValue("key", key, { shouldValidate: true });
    }
  }, [watchName, generateKey, form]);

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onContinue)}
      className="flex flex-col gap-5"
    >
      <FieldGroup className="gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="team-name">Team name</FieldLabel>
                <Input
                  {...field}
                  id="team-name"
                  placeholder="Platform"
                  disabled={form.formState.isSubmitting}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="key"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="team-key">Team key</FieldLabel>
                <Input
                  {...field}
                  id="team-key"
                  placeholder="PLT"
                  maxLength={6}
                  className="font-mono uppercase"
                  disabled={form.formState.isSubmitting}
                  aria-invalid={fieldState.invalid}
                />
                <p className="text-muted-foreground text-xs">
                  Issues appear as{" "}
                  <Badge
                    variant="secondary"
                    className="mx-0.5 px-1 py-0 font-mono text-[10px]"
                  >
                    {field.value || "KEY"}-1
                  </Badge>
                </p>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
        <Controller
          control={form.control}
          name="workflowTemplate"
          render={({ field }) => (
            <Field className="gap-1.5">
              <FieldLabel htmlFor="team-workflow">Workflow template</FieldLabel>
              <NativeSelect
                {...field}
                id="team-workflow"
                disabled={form.formState.isSubmitting}
              >
                {WORKFLOW_TEMPLATES.map((t) => (
                  <NativeSelectOption key={t.value} value={t.value}>
                    {t.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          )}
        />
      </FieldGroup>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onSkip}>
          Skip
        </Button>
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
        >
          Continue
        </Button>
      </div>
    </form>
  );
}
