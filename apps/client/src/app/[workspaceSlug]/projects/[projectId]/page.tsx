import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { getMockProjectById, mockIssues, mockMilestones } from "@/lib/tempo/mock-data";

type ProjectDetailPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { projectId } = await params;
  const project = getMockProjectById(projectId);

  if (!project) {
    notFound();
  }

  const projectIssues = mockIssues.filter((issue) => issue.projectId === project.id);

  return (
    <PageScaffold
      description={project.description ?? "Project planning and issue scope."}
      eyebrow="Project"
      title={project.name}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <FoundationCard description="Current project status and timeline." title="Overview">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{project.status}</Badge>
            <Badge variant="outline">Lead: {project.lead?.name ?? "Unassigned"}</Badge>
            <Badge variant="outline">{project.progress.percent}% complete</Badge>
          </div>
        </FoundationCard>
        <FoundationCard description="Dated checkpoints for roadmap planning." title="Milestones">
          <div className="flex flex-col gap-2">
            {mockMilestones.map((milestone) => (
              <div
                className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm"
                key={milestone.id}
              >
                <span>{milestone.name}</span>
                <Badge variant="outline">{milestone.date}</Badge>
              </div>
            ))}
          </div>
        </FoundationCard>
        <FoundationCard description="Issues linked to this project." title="Issue scope">
          <div className="flex flex-col gap-2">
            {projectIssues.map((issue) => (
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
