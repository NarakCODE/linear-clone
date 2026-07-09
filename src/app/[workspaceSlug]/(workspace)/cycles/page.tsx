import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockCycles } from "@/lib/tempo/mock-data";

export default function CyclesPage() {
  return (
    <PageScaffold
      actions={
        <Button asChild>
          <Link href="cycles/cycle-4">Open active cycle</Link>
        </Button>
      }
      description="Cycle overview scaffold with active cycle and history slots."
      eyebrow="Cycles"
      title="Cycle planning"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {mockCycles.map((cycle) => (
          <FoundationCard description={`${cycle.startDate} to ${cycle.endDate}`} key={cycle.id} title={cycle.name}>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{cycle.status}</Badge>
              <Badge variant="outline">
                {cycle.metrics.completedCount}/{cycle.metrics.issueCount} issues
              </Badge>
              <Badge variant="outline">
                {cycle.metrics.estimateCompleted}/{cycle.metrics.estimateTotal} points
              </Badge>
            </div>
          </FoundationCard>
        ))}
      </div>
    </PageScaffold>
  );
}
