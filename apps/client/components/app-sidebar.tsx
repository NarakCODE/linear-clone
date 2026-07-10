"use client";

import {
  Bug,
  CaretRight,
  ChartBar,
  CheckSquare,
  Folder,
  Gear,
  Layout,
  MagnifyingGlass,
  Question,
  SignOut,
  Tray,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentType, useCallback, useState } from "react";

import { AuthDialog, type AuthMode } from "@/components/auth/AuthDialog";
import { ProgressCircle } from "@/components/progress-circle";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { activeProjects, footerItems, type NavItemId, navItems, type SidebarFooterItemId } from "@/lib/data/sidebar";

import { WorkspaceDropdown, type WorkspaceDropdownItem } from "./workspace-switcher";

type WorkspaceRole = "owner" | "admin" | "member" | "guest";

const FALLBACK_WORKSPACE: WorkspaceDropdownItem = {
  id: "default",
  name: "Personal",
  slug: "personal",
};

type AppSidebarProps = {
  currentWorkspace?: WorkspaceDropdownItem;
  workspaces?: WorkspaceDropdownItem[];
  membership?: {
    role: WorkspaceRole;
  };
  desktopAppUrl?: string;
  onWorkspaceChange?: (workspace: WorkspaceDropdownItem) => Promise<void> | void;
  onManageMembers?: () => void;
  onLogout?: () => Promise<void> | void;
};

const navItemIcons: Record<NavItemId, ComponentType<{ className?: string }>> = {
  inbox: Tray,
  "my-tasks": CheckSquare,
  issues: Bug,
  projects: Folder,
  clients: Users,
  performance: ChartBar,
};

const footerItemIcons: Record<SidebarFooterItemId, ComponentType<{ className?: string }>> = {
  settings: Gear,
  templates: Layout,
  help: Question,
};

export function AppSidebar({
  currentWorkspace = FALLBACK_WORKSPACE,
  workspaces = [FALLBACK_WORKSPACE],
  membership,
  desktopAppUrl = "https://tempo.app/download",
  onWorkspaceChange,
  onManageMembers,
  onLogout,
}: AppSidebarProps) {
  const pathname = usePathname();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("sign-in");

  const openAuth = useCallback((mode: AuthMode) => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  }, []);

  const handleManageMembers = useCallback(() => {
    if (onManageMembers) {
      onManageMembers();
      return;
    }

    // Until SettingsDialog supports a section prop, open its default view.
    setIsSettingsOpen(true);
  }, [onManageMembers]);

  const handleLogout = useCallback(async () => {
    if (onLogout) {
      await onLogout();
      return;
    }

    // Demo fallback used by the existing sidebar.
    openAuth("sign-in");
  }, [onLogout, openAuth]);

  const getHrefForNavItem = (id: NavItemId): string => {
    if (id === "my-tasks") return "/tasks";
    if (id === "issues") return "/issues";
    if (id === "projects") return "/";
    if (id === "inbox") return "/inbox";
    if (id === "clients") return "/clients";
    if (id === "performance") return "/performance";
    return "#";
  };

  const isItemActive = (id: NavItemId): boolean => {
    if (id === "projects") {
      return pathname === "/" || pathname.startsWith("/projects");
    }

    if (id === "my-tasks") {
      return pathname.startsWith("/tasks");
    }

    if (id === "issues") {
      return pathname.startsWith("/issues");
    }

    if (id === "inbox") {
      return pathname.startsWith("/inbox");
    }

    if (id === "clients") {
      return pathname.startsWith("/clients");
    }

    if (id === "performance") {
      return pathname.startsWith("/performance");
    }

    return false;
  };

  return (
    <Sidebar className="border-none shadow-none">
      <SidebarHeader className="p-2">
        <WorkspaceDropdown
          currentWorkspace={currentWorkspace}
          workspaces={workspaces}
          canManageMembers={membership?.role === "owner" || membership?.role === "admin"}
          desktopAppUrl={desktopAppUrl}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onManageMembers={handleManageMembers}
          onWorkspaceChange={onWorkspaceChange}
          onLogout={handleLogout}
        />
      </SidebarHeader>

      <SidebarContent className="gap-0 px-0">
        <SidebarGroup>
          <div className="relative px-0 py-0">
            <MagnifyingGlass className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search"
              className="h-9 rounded-lg border border-border bg-muted/50 pl-8 text-sm shadow-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/20"
            />
            <kbd className="pointer-events-none absolute right-4 top-1/2 hidden h-5 -translate-y-1/2 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const href = getHrefForNavItem(item.id);
                const active = isItemActive(item.id);
                const Icon = navItemIcons[item.id];

                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className="h-9 rounded-lg px-3 font-normal text-muted-foreground"
                    >
                      <Link href={href}>
                        <Icon className="size-[18px]" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>

                    {item.badge ? (
                      <SidebarMenuBadge className="rounded-full bg-muted px-2 text-muted-foreground">
                        {item.badge}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-medium text-muted-foreground">
            Active Projects
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {activeProjects.map((project) => (
                <SidebarMenuItem key={project.name}>
                  <SidebarMenuButton className="group h-9 rounded-lg px-3">
                    <ProgressCircle progress={project.progress} color={project.color} size={18} />
                    <span className="flex-1 truncate text-sm">{project.name}</span>
                    <span className="rounded p-0.5 opacity-0 group-hover:opacity-100 hover:bg-accent">
                      <span className="text-lg text-muted-foreground">···</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/40 p-2">
        <SidebarMenu>
          {footerItems.map((item) => {
            const Icon = footerItemIcons[item.id];

            return (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  className="h-9 rounded-lg px-3 text-muted-foreground"
                  onClick={() => {
                    if (item.id === "settings") {
                      setIsSettingsOpen(true);
                    }
                  }}
                >
                  <Icon className="size-[18px]" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left hover:bg-accent"
            >
              <Avatar className="size-8">
                <AvatarImage src="/avatar-profile.jpg" alt="" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>

              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">Jason D</span>
                <span className="truncate text-xs text-muted-foreground">jason.duong@mail.com</span>
              </div>

              <CaretRight className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="right" align="end" className="w-40">
            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onSelect={() => void handleLogout()}
            >
              <SignOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>

      <SettingsDialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />

      <AuthDialog open={isAuthOpen} onOpenChange={setIsAuthOpen} mode={authMode} onModeChange={setAuthMode} />
    </Sidebar>
  );
}
