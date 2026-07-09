import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockWorkspace } from "@/lib/tempo/mock-data";

export default function BillingSettingsPage() {
  return (
    <PageScaffold description="Plan, seats, invoices, and billing portal." eyebrow="Settings" title="Billing">
      <FoundationCard description="Billing provider integration is implemented in the admin epic." title="Current plan">
        <Badge variant="outline">{mockWorkspace.plan}</Badge>
      </FoundationCard>
    </PageScaffold>
  );
}
