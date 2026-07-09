import type { ReactNode } from "react";

import { getMockWorkspaceContext } from "@/lib/tempo/mock-data";

import { WorkspaceShell } from "../_components/workspace-shell";

type AppGroupLayoutProps = {
  children: ReactNode;
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function AppGroupLayout({ children, params }: AppGroupLayoutProps) {
  const { workspaceSlug } = await params;
  const context = getMockWorkspaceContext(workspaceSlug);

  return <WorkspaceShell context={context}>{children}</WorkspaceShell>;
}
