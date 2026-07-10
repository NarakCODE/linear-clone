"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { PageScaffold } from "@/components/tempo/page-scaffold";
import { logError } from "@/lib/tempo/telemetry";

type WorkspaceErrorProps = {
  error: Error & {
    digest?: string;
  };
  unstable_retry: () => void;
};

export default function WorkspaceError({ error, unstable_retry }: WorkspaceErrorProps) {
  useEffect(() => {
    logError(error, {
      digest: error.digest,
      route: "workspace",
    });
  }, [error]);

  return (
    <PageScaffold
      actions={
        <Button onClick={() => unstable_retry()} type="button" variant="outline">
          Try again
        </Button>
      }
      description="The route could not finish rendering. The error has been recorded by the foundation telemetry hook."
      eyebrow="Error"
      title="Something went wrong"
    />
  );
}
