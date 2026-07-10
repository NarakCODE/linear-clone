import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockIssues, mockWorkflow } from "@/lib/tempo/mock-data";

export default function IssuesPage() {
  return (
    <PageScaffold
      actions={
        <Button asChild>
          <Link href="issues/PLT-1">Open PLT-1</Link>
        </Button>
      }
      description="Cross-team issue browser scaffold with list-ready data and workflow status mappings."
      eyebrow="Issues"
      title="Issue list"
    >
      <FoundationCard
        description="ENG-001 route scaffold plus mock data adapter for early UI development."
        title="Workspace issues"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 pr-4 font-medium">ID</th>
                <th className="py-2 pr-4 font-medium">Title</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Priority</th>
                <th className="py-2 pr-4 font-medium">Assignee</th>
              </tr>
            </thead>
            <tbody>
              {mockIssues.map((issue) => {
                const status = mockWorkflow.statuses.find((item) => item.id === issue.statusId);

                return (
                  <tr className="border-b last:border-b-0" key={issue.id}>
                    <td className="py-3 pr-4">
                      <Link
                        className="font-medium underline-offset-4 hover:underline"
                        href={`issues/${issue.identifier}`}
                      >
                        {issue.identifier}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{issue.title}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">{status?.name ?? "Unknown"}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={issue.priority === "urgent" ? "destructive" : "secondary"}>
                        {issue.priority}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{issue.assignee?.name ?? "Unassigned"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
