import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockTeams } from "@/lib/tempo/mock-data";

export default function TeamsSettingsPage() {
  return (
    <PageScaffold description="Create, edit, and remove workspace teams." eyebrow="Settings" title="Teams">
      <FoundationCard
        description="Team CRUD and membership controls are implemented in the teams epic."
        title="Team list"
      >
        <div className="flex flex-col gap-2">
          {mockTeams.map((team) => (
            <div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2 text-sm" key={team.id}>
              <span>{team.name}</span>
              <div className="flex gap-2">
                <Badge variant="outline">{team.key}</Badge>
                <Badge variant="outline">{team.planningMode}</Badge>
              </div>
            </div>
          ))}
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
