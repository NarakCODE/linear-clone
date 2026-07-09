import type { ReactNode } from "react";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PageScaffoldProps = {
  actions?: ReactNode;
  children?: ReactNode;
  description: string;
  eyebrow?: string;
  title: string;
};

export function PageScaffold({ actions, children, description, eyebrow, title }: PageScaffoldProps) {
  return (
    <div className="flex min-h-dvh flex-col gap-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow ? (
            <Badge className="w-fit" variant="outline">
              {eyebrow}
            </Badge>
          ) : null}
          <div className="flex flex-col gap-1">
            <h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
            <p className="max-w-3xl text-muted-foreground text-sm">{description}</p>
          </div>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}

type FoundationCardProps = {
  children?: ReactNode;
  description: string;
  title: string;
};

export function FoundationCard({ children, description, title }: FoundationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
    </Card>
  );
}

type RoutePlaceholderProps = {
  api?: string[];
  description: string;
  docsHref?: string;
  title: string;
};

export function RoutePlaceholder({ api = [], description, docsHref = "/docs", title }: RoutePlaceholderProps) {
  return (
    <FoundationCard description={description} title={title}>
      <div className="flex flex-col gap-4">
        {api.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="font-medium text-sm">Planned API contracts</p>
            <ul className="flex flex-col gap-1 text-muted-foreground text-sm">
              {api.map((endpoint) => (
                <li key={endpoint}>
                  <code>{endpoint}</code>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {docsHref ? (
          <Button asChild className="w-fit" variant="outline">
            <Link href={docsHref}>Open planning docs</Link>
          </Button>
        ) : null}
      </div>
    </FoundationCard>
  );
}
