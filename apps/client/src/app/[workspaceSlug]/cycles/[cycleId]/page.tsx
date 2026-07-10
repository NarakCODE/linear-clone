import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { getMockCycleById, mockIssues } from "@/lib/tempo/mock-data";

type CycleDetailPageProps = {
  params: Promise<{
    cycleId: string;
  }>;
};

export default async function CycleDetailPage({ params }: CycleDetailPageProps) {
  const { cycleId } = await params;
  const cycle = getMockCycleById(cycleId);

  if (!cycle) {
    notFound();
  }

  const scopedIssues = mockIssues.filter((issue) => issue.cycleId === cycle.id);

  return (
    <PageScaffold description={`${cycle.startDate} to ${cycle.endDate}`} eyebrow="Cycle" title={cycle.name}>
      <div className="grid gap-4 lg:grid-cols-3">
        <FoundationCard description="Completion and estimate summary." title="Progress">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              {cycle.metrics.completedCount}/{cycle.metrics.issueCount} issues
            </Badge>
            <Badge variant="outline">
              {cycle.metrics.estimateCompleted}/{cycle.metrics.estimateTotal} points
            </Badge>
          </div>
        </FoundationCard>
        <FoundationCard description="Assignee load visualization lands in Epic 10." title="Load">
          <p className="text-muted-foreground text-sm">
            Mock load data is available through the cycle detail endpoint contract.
          </p>
        </FoundationCard>
        <FoundationCard description="Issues currently scoped to this cycle." title="Scope">
          <div className="flex flex-col gap-2">
            {scopedIssues.map((issue) => (
              <div className="rounded-lg border px-3 py-2 text-sm" key={issue.id}>
                <span className="font-medium">{issue.identifier}</span> {issue.title}
              </div>
            ))}
          </div>
        </FoundationCard>
      </div>
    </PageScaffold>
  );
}
