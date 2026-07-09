import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";

export default function AuditLogSettingsPage() {
  return (
    <PageScaffold description="Immutable admin and sensitive action trail." eyebrow="Settings" title="Audit Log">
      <FoundationCard
        description="Audit entries are produced by admin mutations and background services."
        title="No entries yet"
      />
    </PageScaffold>
  );
}
