"use client";

import * as React from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/user-avatar";

import { stores } from "@/data/stores";

type Store = (typeof stores)[number];

export function StoreSwitcher() {
  const [activeStore, setActiveStore] = React.useState<Store>(stores[0]);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserAvatar seed={activeStore.name} size={32} />
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{activeStore.name}</span>
                <span className="truncate text-muted-foreground text-xs">{activeStore.plan}</span>
              </div>
              <HugeiconsIcon icon={ArrowDown01Icon} className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            sideOffset={4}
          >
            {stores.map((store) => (
              <DropdownMenuItem
                key={store.id}
                onClick={() => setActiveStore(store)}
                className="gap-3"
              >
                <UserAvatar seed={store.name} size={28} className={store.id !== activeStore.id ? "opacity-50" : ""} />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{store.name}</span>
                  <span className="truncate text-muted-foreground text-xs">{store.plan}</span>
                </div>
                {store.id === activeStore.id && (
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
