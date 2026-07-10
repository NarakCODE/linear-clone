"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";

const inviteSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  role: z.enum(["admin", "member", "guest"], { error: "Select a role" }),
});

const formSchema = z.object({
  invites: z.array(inviteSchema),
});

type FormValues = z.infer<typeof formSchema>;

type InviteMembersStepProps = {
  onBack?: () => void;
  onContinue: (values: FormValues) => void;
  onSkip: () => void;
};

export function InviteMembersStep({ onContinue, onSkip }: InviteMembersStepProps) {
  const [isSending, setIsSending] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { invites: [{ email: "", role: "member" }] },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "invites",
  });

  async function handleSubmit(values: FormValues) {
    setIsSending(true);
    console.log("Invites:", values.invites);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onContinue(values);
    setIsSending(false);
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-5">
      <FieldGroup className="gap-3">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-2">
            <div className="grid flex-1 grid-cols-[1fr_120px] gap-2">
              <Controller
                control={form.control}
                name={`invites.${index}.email`}
                render={({ field: f, fieldState }) => (
                  <Field className="gap-1" data-invalid={fieldState.invalid}>
                    {index === 0 && <FieldLabel className="sr-only">Email</FieldLabel>}
                    <Input
                      {...f}
                      placeholder="colleague@company.com"
                      disabled={isSending}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name={`invites.${index}.role`}
                render={({ field: f, fieldState }) => (
                  <Field className="gap-1" data-invalid={fieldState.invalid}>
                    {index === 0 && <FieldLabel className="sr-only">Role</FieldLabel>}
                    <NativeSelect {...f} disabled={isSending} aria-invalid={fieldState.invalid}>
                      <NativeSelectOption value="member">Member</NativeSelectOption>
                      <NativeSelectOption value="admin">Admin</NativeSelectOption>
                      <NativeSelectOption value="guest">Guest</NativeSelectOption>
                    </NativeSelect>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
            {fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-1.5 shrink-0"
                disabled={isSending}
                onClick={() => remove(index)}
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
              </Button>
            )}
          </div>
        ))}
      </FieldGroup>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        disabled={isSending}
        onClick={() => append({ email: "", role: "member" })}
      >
        <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
        Add another
      </Button>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onSkip} disabled={isSending}>
          Skip
        </Button>
        <Button type="submit" disabled={isSending}>
          {isSending ? (
            <span className="flex items-center gap-2">
              <Spinner />
              Sending invites...
            </span>
          ) : (
            "Send invites"
          )}
        </Button>
      </div>
    </form>
  );
}
