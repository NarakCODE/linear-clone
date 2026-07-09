import type { ReactNode } from "react";

import { getMockWorkspaceContext } from "@/lib/tempo/mock-data";

import { WorkspaceShell } from "../_components/workspace-shell";

type WorkspaceGroupLayoutProps = {
  children: ReactNode;
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function WorkspaceGroupLayout({
  children,
  params,
}: WorkspaceGroupLayoutProps) {
  const { workspaceSlug } = await params;
  const context = getMockWorkspaceContext(workspaceSlug);

  return <WorkspaceShell context={context}>{children}</WorkspaceShell>;
}
