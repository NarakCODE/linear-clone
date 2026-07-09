import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockLenses } from "@/lib/tempo/mock-data";

export default function ViewsPage() {
  return (
    <PageScaffold
      description="Saved filters, grouping, sort, and view mode definitions."
      eyebrow="Views"
      title="Saved lenses"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {mockLenses.map((lens) => (
          <FoundationCard description={lens.description ?? "Saved view"} key={lens.id} title={lens.name}>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{lens.viewType}</Badge>
              <Badge variant="outline">{lens.isShared ? "Shared" : "Personal"}</Badge>
            </div>
          </FoundationCard>
        ))}
      </div>
    </PageScaffold>
  );
}
