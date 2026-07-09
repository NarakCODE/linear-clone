import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { FoundationCard, PageScaffold } from "@/components/tempo/page-scaffold";
import { mockLenses } from "@/lib/tempo/mock-data";

type LensPageProps = {
  params: Promise<{
    lensId: string;
  }>;
};

export default async function LensPage({ params }: LensPageProps) {
  const { lensId } = await params;
  const lens = mockLenses.find((item) => item.id === lensId);

  if (!lens) {
    notFound();
  }

  return (
    <PageScaffold description={lens.description ?? "Saved filter view."} eyebrow="View" title={lens.name}>
      <FoundationCard
        description="Saved lens rendering is implemented in the search and lenses epic."
        title="Lens state"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{lens.viewType}</Badge>
          <Badge variant="outline">{lens.isShared ? "Shared" : "Personal"}</Badge>
        </div>
      </FoundationCard>
    </PageScaffold>
  );
}
