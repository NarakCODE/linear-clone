import type { ReactNode } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { WorkspaceContext } from "@/lib/tempo/types";

import { WorkspaceBreadcrumb } from "./workspace-breadcrumb";

type WorkspaceShellProps = {
  children: ReactNode;
  context: WorkspaceContext;
};

export function WorkspaceShell({ children, context }: WorkspaceShellProps) {
  const { lenses, teams, workspace } = context;
  const baseHref = `/${workspace.slug}`;

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[17rem_1fr]">
      <aside className="hidden border-r bg-card/40 lg:flex lg:flex-col">
        <nav className="flex flex-1 flex-col gap-5 p-4 text-sm">
          <div className="flex flex-col gap-1">
            <p className="px-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Workspace
            </p>
            <SidebarLink href={`${baseHref}/dashboard`}>Dashboard</SidebarLink>
            <SidebarLink href={`${baseHref}/issues`}>Issues</SidebarLink>
            <SidebarLink href={`${baseHref}/projects`}>Projects</SidebarLink>
            <SidebarLink href={`${baseHref}/cycles`}>Cycles</SidebarLink>
          </div>
          <div className="flex flex-col gap-1">
            <p className="px-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Teams
            </p>
            {teams.map((team) => (
              <SidebarLink
                href={`${baseHref}/issues?team=${team.key}`}
                key={team.id}
              >
                {team.name}
              </SidebarLink>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <p className="px-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Views
            </p>
            {lenses.map((lens) => (
              <SidebarLink href={`${baseHref}/views/${lens.id}`} key={lens.id}>
                {lens.name}
              </SidebarLink>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-1">
            <SidebarLink href={`${baseHref}/settings/general`}>
              Settings
            </SidebarLink>
          </div>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex h-14 items-center justify-between gap-3 border-b px-4">
          <WorkspaceBreadcrumb
            baseHref={baseHref}
            workspaceName={workspace.name}
          />
          <div className="flex items-center gap-2">
            <Button asChild size="sm">
              <Link href={`${baseHref}/issues`}>Create issue</Link>
            </Button>
          </div>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

function SidebarLink({
  children,
  href,
}: {
  children: ReactNode;
  href: string;
}) {
  return (
    <Link
      className="rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      href={href}
    >
      {children}
    </Link>
  );
}
