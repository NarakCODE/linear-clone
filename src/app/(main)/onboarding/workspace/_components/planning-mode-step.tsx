"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Flowchart01Icon, RepeatIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

const DAYS = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
];

const formSchema = z.object({
  planningMode: z.enum(["cycle", "flow"], {
    error: "Please select a planning mode",
  }),
  intervalWeeks: z.number().min(1).max(8).optional(),
  startDay: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type PlanningModeStepProps = {
  defaultValues?: Partial<FormValues>;
  onBack?: () => void;
  onContinue: (values: FormValues) => void;
  onSkip: () => void;
};

export function PlanningModeStep({
  defaultValues,
  onContinue,
  onSkip,
}: PlanningModeStepProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      planningMode: undefined,
      intervalWeeks: 2,
      startDay: "monday",
      ...defaultValues,
    },
  });

  const planningMode = form.watch("planningMode");
  const { setValue } = form;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onContinue)}
      className="flex flex-col gap-5"
    >
      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="planningMode"
          render={({ field }) => (
            <Field className="gap-3">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setValue("planningMode", "cycle", { shouldValidate: true })
                  }
                >
                  <Item
                    variant={planningMode === "cycle" ? "muted" : "outline"}
                    className={
                      planningMode === "cycle" ? "ring-1 ring-ring/20" : ""
                    }
                  >
                    <ItemMedia variant="icon">
                      <HugeiconsIcon
                        icon={RepeatIcon}
                        className="text-muted-foreground"
                      />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>Cycles (sprints)</ItemTitle>
                      <ItemDescription>
                        Fixed-length, time-boxed iterations with start/end dates
                        and scope tracking.
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setValue("planningMode", "flow", { shouldValidate: true })
                  }
                >
                  <Item
                    variant={planningMode === "flow" ? "muted" : "outline"}
                    className={
                      planningMode === "flow" ? "ring-1 ring-ring/20" : ""
                    }
                  >
                    <ItemMedia variant="icon">
                      <HugeiconsIcon
                        icon={Flowchart01Icon}
                        className="text-muted-foreground"
                      />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>Flow (continuous)</ItemTitle>
                      <ItemDescription>
                        A continuous Backlog Now Done stream with optional WIP
                        limits and no calendar pressure.
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                </button>
              </div>
            </Field>
          )}
        />

        {planningMode === "cycle" && (
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="intervalWeeks"
              render={({ field }) => (
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="cycle-interval">
                    Cycle length (weeks)
                  </FieldLabel>
                  <Input
                    id="cycle-interval"
                    type="number"
                    min={1}
                    max={8}
                    disabled={form.formState.isSubmitting}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      field.onChange(value === "" ? undefined : Number(value));
                    }}
                    ref={field.ref}
                    value={field.value ?? ""}
                  />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="startDay"
              render={({ field }) => (
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="cycle-start-day">Start day</FieldLabel>
                  <NativeSelect
                    {...field}
                    id="cycle-start-day"
                    disabled={form.formState.isSubmitting}
                  >
                    {DAYS.map((d) => (
                      <NativeSelectOption key={d.value} value={d.value}>
                        {d.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
              )}
            />
          </div>
        )}
      </FieldGroup>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onSkip}>
          Skip
        </Button>
        <Button
          type="submit"
          disabled={!planningMode || form.formState.isSubmitting}
        >
          Continue
        </Button>
      </div>
    </form>
  );
}
