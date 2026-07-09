"use client";

import { useState } from "react";

import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

import { FirstTeamStep } from "./_components/first-team-step";
import { InviteMembersStep } from "./_components/invite-members-step";
import { StepDots } from "./_components/onboarding-stepper";
import { PlanningModeStep } from "./_components/planning-mode-step";
import { RoleTemplateStep } from "./_components/role-template-step";
import { WorkspaceCreateStep } from "./_components/workspace-create-step";

const TOTAL_STEPS = 5;

type WorkspaceData = {
  name: string;
  slug: string;
  accent: string;
};

type RoleData = {
  role: string;
};

type PlanningData = {
  planningMode: "cycle" | "flow";
  intervalWeeks?: number;
  startDay?: string;
};

type TeamData = {
  name: string;
  key: string;
  workflowTemplate: string;
};

type InviteData = {
  invites: { email: string; role: string }[];
};

export default function WorkspaceOnboardingPage() {
  const [step, setStep] = useState(1);
  const [workspaceData, setWorkspaceData] = useState<WorkspaceData | null>(
    null,
  );
  const [roleData, setRoleData] = useState<RoleData | null>(null);
  const [planningData, setPlanningData] = useState<PlanningData | null>(null);
  const [teamData, setTeamData] = useState<TeamData | null>(null);

  function handleWorkspaceContinue(values: WorkspaceData) {
    setWorkspaceData(values);
    setStep(2);
  }

  function handleRoleContinue(values: RoleData) {
    setRoleData(values);
    setStep(3);
  }

  function handlePlanningContinue(values: PlanningData) {
    setPlanningData(values);
    setStep(4);
  }

  function handleTeamContinue(values: TeamData) {
    setTeamData(values);
    setStep(5);
  }

  function handleInviteComplete(values: InviteData) {
    console.log("Onboarding complete:", {
      workspace: workspaceData,
      role: roleData,
      planning: planningData,
      team: teamData,
      invites: values,
    });
    setStep(TOTAL_STEPS + 1);
  }

  function handleInviteSkip() {
    console.log("Onboarding complete (invites skipped):", {
      workspace: workspaceData,
      role: roleData,
      planning: planningData,
      team: teamData,
    });
    setStep(TOTAL_STEPS + 1);
  }

  function handleStepClick(targetStep: number) {
    if (targetStep < step) {
      setStep(targetStep);
    }
  }

  if (step > TOTAL_STEPS) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-background p-4">
        <div className="absolute top-8 left-1/2 -translate-x-1/2">
          <Logo className="size-8" variant="iconOnly" />
        </div>

        <div className="flex w-full max-w-xs flex-col items-center gap-6 text-center">
          <div className="space-y-2">
            <h1 className="font-semibold text-2xl tracking-tight">
              You&apos;re all set
            </h1>
            <p className="text-muted-foreground text-sm">
              <span className="font-medium text-foreground">
                {workspaceData?.name}
              </span>{" "}
              is ready.
              {teamData && (
                <>
                  {" "}
                  Team{" "}
                  <span className="font-medium text-foreground">
                    {teamData.name}
                  </span>{" "}
                  has been created.
                </>
              )}
            </p>
          </div>
          <p className="text-muted-foreground text-sm">
            Head to your dashboard to create your first issue and start
            shipping.
          </p>
          <Link href={`/${workspaceData?.slug}`} className="w-full">
            <Button className="w-full">Go to workspace</Button>
          </Link>
        </div>

        <p className="absolute bottom-4 text-muted-foreground/50 text-xs">
          Using you@example.com
        </p>
      </div>
    );
  }

  const stepTitles: Record<number, string> = {
    1: "Create your workspace",
    2: "What's your role?",
    3: "Choose a planning mode",
    4: "Create your first team",
    5: "Invite your team",
  };

  const stepDescriptions: Record<number, string> = {
    1: "Move work forward across teams and agents",
    2: "We'll tailor your starter template to how you work.",
    3: "Cycles for structured sprints, Flow for continuous planning.",
    4: "Teams own issues, projects, and cycles.",
    5: "Send invites or skip — you can always do this later.",
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 left-1/2 -translate-x-1/2">
        <Logo className="size-8" variant="iconOnly" />
      </div>

      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <div className="w-full space-y-8">
          <div className="space-y-1.5 text-center">
            <h1 className="font-semibold text-2xl tracking-tight">
              {stepTitles[step]}
            </h1>
            <p className="text-muted-foreground/80 text-sm">
              {stepDescriptions[step]}
            </p>
          </div>

          <div>
            {step === 1 && (
              <WorkspaceCreateStep
                defaultValues={workspaceData ?? undefined}
                onContinue={handleWorkspaceContinue}
              />
            )}
            {step === 2 && (
              <RoleTemplateStep
                defaultValues={roleData ?? undefined}
                onBack={() => setStep(1)}
                onContinue={handleRoleContinue}
                onSkip={() => setStep(3)}
              />
            )}
            {step === 3 && (
              <PlanningModeStep
                defaultValues={planningData ?? undefined}
                onBack={() => setStep(2)}
                onContinue={handlePlanningContinue}
                onSkip={() => setStep(4)}
              />
            )}
            {step === 4 && (
              <FirstTeamStep
                defaultValues={teamData ?? undefined}
                onBack={() => setStep(3)}
                onContinue={handleTeamContinue}
                onSkip={() => setStep(5)}
              />
            )}
            {step === 5 && (
              <InviteMembersStep
                onBack={() => setStep(4)}
                onContinue={handleInviteComplete}
                onSkip={handleInviteSkip}
              />
            )}
          </div>
        </div>

        <StepDots currentStep={step} totalSteps={TOTAL_STEPS} onStepClick={handleStepClick} />
      </div>

      <p className="absolute bottom-4 text-muted-foreground/50 text-xs">
        Using you@example.com
      </p>
    </div>
  );
}
