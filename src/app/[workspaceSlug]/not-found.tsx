import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ScreenEmptyState } from "@/components/tempo/screen-state";

export default function WorkspaceNotFound() {
  return (
    <div className="p-6">
      <ScreenEmptyState
        description="The workspace resource you requested does not exist or is outside your permission scope."
        title="Workspace page not found"
      />
      <div className="mt-4 flex justify-center">
        <Button asChild variant="outline">
          <Link href="/auth/login">Return to sign in</Link>
        </Button>
      </div>
    </div>
  );
}
