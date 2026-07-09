"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

type WorkspaceBreadcrumbProps = {
  baseHref: string;
  workspaceName: string;
};

function formatSegment(segment: string) {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function WorkspaceBreadcrumb({ baseHref, workspaceName }: WorkspaceBreadcrumbProps) {
  const pathname = usePathname();

  const segments = useMemo(() => {
    const relative = pathname.replace(baseHref, "").replace(/^\//, "");
    if (!relative) return [];
    return relative.split("/").filter(Boolean);
  }, [pathname, baseHref]);

  const items = useMemo(() => {
    return segments.map((segment, index) => {
      const href = `${baseHref}/${segments.slice(0, index + 1).join("/")}`;
      const label = formatSegment(segment);
      const isLast = index === segments.length - 1;
      return { href, label, isLast };
    });
  }, [segments, baseHref]);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={baseHref}>{workspaceName}</BreadcrumbLink>
        </BreadcrumbItem>
        {items.map((item) => (
          <BreadcrumbItem key={item.href}>
            <BreadcrumbSeparator />
            {item.isLast ? (
              <BreadcrumbPage>{item.label}</BreadcrumbPage>
            ) : (
              <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
            )}
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
