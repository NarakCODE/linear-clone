import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockWorkspace } from "@/lib/tempo/mock-data";

export default function GeneralSettingsPage() {
  return (
    <PageScaffold
      description="Workspace identity, branding, accent, and destructive actions."
      eyebrow="Settings"
      title="General"
    >
      <FoundationCard description="Editable form fields are implemented in the admin epic." title="Workspace profile">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Name: {mockWorkspace.name}</Badge>
          <Badge variant="outline">Slug: {mockWorkspace.slug}</Badge>
          <Badge variant="outline">Accent: {mockWorkspace.accent}</Badge>
          <Badge variant="outline">Plan: {mockWorkspace.plan}</Badge>
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
