import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";

export default function SecuritySettingsPage() {
  return (
    <PageScaffold description="SSO, MFA policy, and active sessions." eyebrow="Settings" title="Security">
      <FoundationCard description="Google and GitHub SSO are MVP; SAML/SCIM remain future scope." title="SSO">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Google: planned</Badge>
          <Badge variant="outline">GitHub: planned</Badge>
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
