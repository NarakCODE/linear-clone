import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { getMockDashboardData } from "@/lib/tempo/mock-data";

type DashboardPageProps = {
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { workspaceSlug } = await params;
  const baseHref = `/${workspaceSlug}`;
  const { activeCycle, assignedIssues, dueSoonIssues, health, mentions } = getMockDashboardData();

  return (
    <PageScaffold
      actions={
        <Button asChild>
          <Link href={`${baseHref}/issues`}>Create issue</Link>
        </Button>
      }
      description="Personal work, active cycle context, mentions, and deterministic team health."
      eyebrow="Dashboard"
      title="Today"
    >
      <div className="grid gap-4 xl:grid-cols-3">
        <FoundationCard description="Active work assigned to the current user." title="Assigned to me">
          <IssueSummaryList baseHref={baseHref} issues={assignedIssues} />
        </FoundationCard>
        <FoundationCard description="Issues approaching their due dates." title="Due soon">
          <IssueSummaryList baseHref={baseHref} issues={dueSoonIssues} />
        </FoundationCard>
        <FoundationCard description="Unread mention and assignment activity." title="Mentions">
          <div className="flex flex-col gap-2">
            {mentions.map((notification) => (
              <div className="rounded-lg border px-3 py-2 text-sm" key={notification.id}>
                {String(notification.payload.message)}
              </div>
            ))}
          </div>
        </FoundationCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <FoundationCard description={`${activeCycle.startDate} to ${activeCycle.endDate}`} title={activeCycle.name}>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{activeCycle.metrics.completedCount} completed</Badge>
            <Badge variant="outline">{activeCycle.metrics.issueCount} scoped</Badge>
            <Badge variant="outline">
              {activeCycle.metrics.estimateCompleted}/{activeCycle.metrics.estimateTotal} points
            </Badge>
          </div>
        </FoundationCard>
        <FoundationCard description="Computed without AI or prediction." title="Team Health">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              {health.completedPoints}/{health.committedPoints} points
            </Badge>
            <Badge variant="outline">{health.carryOverCount} carry-over</Badge>
            <Badge variant="outline">{health.staleCount} stale</Badge>
            <Badge variant="outline">{health.throughput} throughput</Badge>
          </div>
        </FoundationCard>
      </div>
    </PageScaffold>
  );
}

function IssueSummaryList({
  baseHref,
  issues,
}: {
  baseHref: string;
  issues: { id: string; identifier: string; title: string }[];
}) {
  return (
    <div className="flex flex-col gap-2">
      {issues.map((issue) => (
        <Link
          className="rounded-lg border px-3 py-2 text-sm hover:bg-muted"
          href={`${baseHref}/issues/${issue.identifier}`}
          key={issue.id}
        >
          <span className="font-medium">{issue.identifier}</span> {issue.title}
        </Link>
      ))}
    </div>
  );
}
