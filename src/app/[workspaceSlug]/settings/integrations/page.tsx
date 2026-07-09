import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";

const integrations = ["GitHub", "Slack", "Figma", "iCal", "Webhooks"];

export default function IntegrationsSettingsPage() {
  return (
    <PageScaffold description="Connect and configure MVP non-AI integrations." eyebrow="Settings" title="Integrations">
      <div className="grid gap-4 md:grid-cols-2">
        {integrations.map((integration) => (
          <FoundationCard description="Disconnected in the foundation scaffold." key={integration} title={integration}>
            <Badge variant="outline">Not connected</Badge>
          </FoundationCard>
        ))}
      </div>
    </PageScaffold>
  );
}
