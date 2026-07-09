import { cn } from "@/lib/utils";

type StepDotsProps = {
  currentStep: number;
  totalSteps: number;
  onStepClick?: (step: number) => void;
};

export function StepDots({ currentStep, totalSteps, onStepClick }: StepDotsProps) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: totalSteps }, (_, i) => {
        const dotKey = `step-dot-${i}`;
        const stepNumber = i + 1;
        const isPast = stepNumber < currentStep;
        const isClickable = isPast && onStepClick;

        let dotClass = "bg-foreground/10";

        if (stepNumber === currentStep) {
          dotClass = "bg-foreground";
        } else if (isPast) {
          dotClass = "bg-foreground/30";
        }

        if (isClickable) {
          return (
            <button
              key={dotKey}
              type="button"
              className={cn("size-3 rounded-full transition-colors hover:bg-foreground/50", dotClass)}
              onClick={() => onStepClick(stepNumber)}
              aria-label={`Go back to step ${stepNumber}`}
            />
          );
        }

        return <div key={dotKey} className={cn("size-1.5 rounded-full transition-colors", dotClass)} />;
      })}
    </div>
  );
}
