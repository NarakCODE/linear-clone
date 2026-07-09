import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";

export default function ExportSettingsPage() {
  return (
    <PageScaffold description="JSON plus Markdown export for workspace data." eyebrow="Settings" title="Export">
      <FoundationCard
        description="The export queue and download URL are implemented in the admin epic."
        title="Data export"
      >
        <Badge variant="outline">No export queued</Badge>
      </FoundationCard>
    </PageScaffold>
  );
}
