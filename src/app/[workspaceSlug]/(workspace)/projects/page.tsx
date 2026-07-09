import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockProjects } from "@/lib/tempo/mock-data";

export default function ProjectsPage() {
  return (
    <PageScaffold
      actions={
        <Button asChild>
          <Link href="projects/project-auth">Open project</Link>
        </Button>
      }
      description="Browse project status, lead, dates, and progress before full CRUD lands."
      eyebrow="Projects"
      title="Project list"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {mockProjects.map((project) => (
          <FoundationCard description={project.description ?? "No description"} key={project.id} title={project.name}>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{project.status}</Badge>
              <Badge variant="outline">Lead: {project.lead?.name ?? "Unassigned"}</Badge>
              <Badge variant="outline">{project.progress.percent}% complete</Badge>
              <Badge variant="outline">Target: {project.targetDate}</Badge>
            </div>
          </FoundationCard>
        ))}
      </div>
    </PageScaffold>
  );
}
