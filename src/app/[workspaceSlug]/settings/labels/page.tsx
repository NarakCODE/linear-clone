import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockLabels } from "@/lib/tempo/mock-data";

export default function LabelsSettingsPage() {
  return (
    <PageScaffold description="Workspace and team label management." eyebrow="Settings" title="Labels">
      <FoundationCard description="Label CRUD lands with shared issue controls." title="Configured labels">
        <div className="flex flex-wrap gap-2">
          {mockLabels.map((label) => (
            <Badge key={label.id} variant="outline">
              {label.name}
            </Badge>
          ))}
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
