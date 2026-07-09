import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockMembership, mockUsers } from "@/lib/tempo/mock-data";

export default function MembersSettingsPage() {
  return (
    <PageScaffold
      description="Workspace members, invites, roles, suspension, and removal."
      eyebrow="Settings"
      title="Members"
    >
      <FoundationCard
        description="Invite and role mutations are implemented in the admin epic."
        title="Member directory"
      >
        <div className="flex flex-col gap-2">
          {mockUsers.map((user) => (
            <div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2 text-sm" key={user.id}>
              <span>{user.name}</span>
              <Badge variant="outline">{user.id === mockMembership.user.id ? mockMembership.role : "member"}</Badge>
            </div>
          ))}
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
