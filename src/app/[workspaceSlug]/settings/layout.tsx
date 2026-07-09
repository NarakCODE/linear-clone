import type { ReactNode } from "react";

import Link from "next/link";

import { Separator } from "@/components/ui/separator";

const settingsSections = [
  ["General", "general"],
  ["Members", "members"],
  ["Teams", "teams"],
  ["Labels", "labels"],
  ["Integrations", "integrations"],
  ["Billing", "billing"],
  ["Security", "security"],
  ["Audit Log", "audit-log"],
  ["Export", "export"],
] as const;

type SettingsLayoutProps = {
  children: ReactNode;
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function SettingsLayout({ children, params }: SettingsLayoutProps) {
  const { workspaceSlug } = await params;

  return (
    <div className="grid min-h-full lg:grid-cols-[14rem_1fr]">
      <aside className="border-b bg-card/30 p-4 lg:border-r lg:border-b-0">
        <p className="mb-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">Settings</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {settingsSections.map(([label, section]) => (
            <Link
              className="shrink-0 rounded-lg px-2 py-1.5 text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground"
              href={`/${workspaceSlug}/settings/${section}`}
              key={section}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <Separator className="lg:hidden" />
        {children}
      </div>
    </div>
  );
}
