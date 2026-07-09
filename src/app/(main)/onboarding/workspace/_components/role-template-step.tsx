"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  role: z.string().min(1, "Please enter your role"),
});

type FormValues = z.infer<typeof formSchema>;

type RoleTemplateStepProps = {
  defaultValues?: Partial<FormValues>;
  onBack?: () => void;
  onContinue: (values: FormValues) => void;
  onSkip: () => void;
};

export function RoleTemplateStep({
  defaultValues,
  onContinue,
  onSkip,
}: RoleTemplateStepProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { role: "", ...defaultValues },
  });

  const role = form.watch("role");
  const { setValue } = form;

  const SUGGESTIONS = ["Engineer", "Designer", "Product Manager", "Operations"];

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onContinue)}
      className="flex flex-col gap-5"
    >
      <FieldGroup className="gap-4">
        <Field>
          <Input
            placeholder="e.g. Engineer, Designer, Product Manager"
            {...form.register("role")}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setValue("role", suggestion, { shouldValidate: true })
              }
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </FieldGroup>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onSkip}>
          Skip
        </Button>
        <Button
          type="submit"
          disabled={!role || form.formState.isSubmitting}
        >
          Continue
        </Button>
      </div>
    </form>
  );
}
