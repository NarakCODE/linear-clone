import type { ReactNode } from "react";

import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockActivities, mockWorkflow, getMockIssueById } from "@/lib/tempo/mock-data";

type IssueDetailPageProps = {
  params: Promise<{
    issueId: string;
  }>;
};

export default async function IssueDetailPage({ params }: IssueDetailPageProps) {
  const { issueId } = await params;
  const issue = getMockIssueById(issueId);

  if (!issue) {
    notFound();
  }

  const status = mockWorkflow.statuses.find((item) => item.id === issue.statusId);

  return (
    <PageScaffold
      description="Issue detail route scaffold with description, metadata, comments, activity, relations, and attachments slots."
      eyebrow={issue.identifier}
      title={issue.title}
    >
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-4">
          <FoundationCard
            description="Markdown body and attachments will be editable in the issue detail epic."
            title="Description"
          >
            <p className="text-muted-foreground text-sm">{issue.description}</p>
          </FoundationCard>
          <FoundationCard description="Threaded comments and mentions land in Epic 7." title="Comments">
            <p className="text-muted-foreground text-sm">No comments in the foundation mock.</p>
          </FoundationCard>
          <FoundationCard description="Immutable field changes and comments." title="Activity">
            <div className="flex flex-col gap-2">
              {mockActivities.map((activity) => (
                <div className="rounded-lg border px-3 py-2 text-sm" key={activity.id}>
                  {activity.actor.name} {activity.type} this issue.
                </div>
              ))}
            </div>
          </FoundationCard>
        </div>
        <FoundationCard description="Inline field controls are implemented in later issue epics." title="Metadata">
          <div className="flex flex-col gap-3 text-sm">
            <MetadataRow label="Status" value={<Badge variant="outline">{status?.name ?? "Unknown"}</Badge>} />
            <MetadataRow label="Priority" value={<Badge variant="secondary">{issue.priority}</Badge>} />
            <MetadataRow label="Assignee" value={issue.assignee?.name ?? "Unassigned"} />
            <MetadataRow label="Project" value={issue.projectId ?? "None"} />
            <MetadataRow label="Cycle" value={issue.cycleId ?? "None"} />
            <MetadataRow label="Due" value={issue.dueDate ?? "None"} />
            <MetadataRow label="Estimate" value={issue.estimate?.toString() ?? "None"} />
          </div>
        </FoundationCard>
      </div>
    </PageScaffold>
  );
}

function MetadataRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
