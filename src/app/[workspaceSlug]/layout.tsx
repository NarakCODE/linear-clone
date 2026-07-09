import type { ReactNode } from "react";

import { notFound } from "next/navigation";

import { getMockWorkspaceContext } from "@/lib/tempo/mock-data";

import { WorkspaceShell } from "./_components/workspace-shell";

type WorkspaceLayoutProps = {
  children: ReactNode;
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function WorkspaceLayout({ children, params }: WorkspaceLayoutProps) {
  const { workspaceSlug } = await params;
  const context = getMockWorkspaceContext(workspaceSlug);

  if (!context) {
    notFound();
  }

  return <WorkspaceShell context={context}>{children}</WorkspaceShell>;
}
