"use client";

import { Building2, Check, ChevronsUpDown, Download, LogOut, Settings, UserPlus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

export type WorkspaceDropdownItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
};

type WorkspaceDropdownProps = {
  currentWorkspace: WorkspaceDropdownItem;
  workspaces: WorkspaceDropdownItem[];
  canManageMembers: boolean;
  desktopAppUrl: string;
  onLogout: () => Promise<void> | void;
  onOpenSettings: () => void;
  onManageMembers: () => void;
  onWorkspaceChange?: (workspace: WorkspaceDropdownItem) => Promise<void> | void;
};

const SEQUENCE_TIMEOUT_MS = 800;

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

function getEquivalentWorkspacePath(pathname: string, currentSlug: string, nextSlug: string) {
  const currentPrefix = `/${currentSlug}`;

  if (pathname !== currentPrefix && !pathname.startsWith(`${currentPrefix}/`)) {
    return `/${nextSlug}/dashboard`;
  }

  const workspaceRelativePath = pathname.slice(currentPrefix.length);
  return `/${nextSlug}${workspaceRelativePath || "/dashboard"}`;
}

export function WorkspaceDropdown({
  currentWorkspace,
  workspaces,
  canManageMembers,
  desktopAppUrl,
  onLogout,
  onOpenSettings,
  onManageMembers,
  onWorkspaceChange,
}: WorkspaceDropdownProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const sequenceRef = useRef("");
  const sequenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setOpenMobile(false);
  }, [setOpenMobile]);

  const openSettings = useCallback(() => {
    closeMenu();
    onOpenSettings();
  }, [closeMenu, onOpenSettings]);

  const openMembers = useCallback(() => {
    closeMenu();
    onManageMembers();
  }, [closeMenu, onManageMembers]);

  const switchWorkspace = useCallback(
    async (workspace: WorkspaceDropdownItem) => {
      if (isSwitching) return;

      if (workspace.id === currentWorkspace.id) {
        closeMenu();
        return;
      }

      setIsSwitching(true);

      try {
        await onWorkspaceChange?.(workspace);

        const nextPath = getEquivalentWorkspacePath(pathname, currentWorkspace.slug, workspace.slug);

        // Preserve URL-backed filters and view state when possible.
        const query = window.location.search;
        const hash = window.location.hash;

        closeMenu();
        router.push(`${nextPath}${query}${hash}`);
      } finally {
        setIsSwitching(false);
      }
    },
    [closeMenu, currentWorkspace.id, currentWorkspace.slug, isSwitching, onWorkspaceChange, pathname, router],
  );

  const logout = useCallback(async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await onLogout();
      closeMenu();
    } finally {
      setIsLoggingOut(false);
    }
  }, [closeMenu, isLoggingOut, onLogout]);

  useEffect(() => {
    const clearSequence = () => {
      sequenceRef.current = "";

      if (sequenceTimerRef.current) {
        clearTimeout(sequenceTimerRef.current);
        sequenceTimerRef.current = null;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();

      if (event.altKey && event.shiftKey && key === "q") {
        event.preventDefault();
        clearSequence();
        void logout();
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const nextSequence = `${sequenceRef.current}${key}`;

      if (nextSequence === "gs") {
        event.preventDefault();
        clearSequence();
        openSettings();
        return;
      }

      if (nextSequence === "ow") {
        event.preventDefault();
        clearSequence();
        setOpen(true);
        return;
      }

      if (key === "g" || key === "o") {
        sequenceRef.current = key;

        if (sequenceTimerRef.current) {
          clearTimeout(sequenceTimerRef.current);
        }

        sequenceTimerRef.current = setTimeout(clearSequence, SEQUENCE_TIMEOUT_MS);

        return;
      }

      clearSequence();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearSequence();
    };
  }, [logout, openSettings]);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              aria-label={`Open ${currentWorkspace.name} workspace menu`}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="size-8 rounded-lg">
                <AvatarImage src={currentWorkspace.logoUrl ?? undefined} alt="" />
                <AvatarFallback className="rounded-lg text-xs font-semibold">
                  {getInitials(currentWorkspace.name)}
                </AvatarFallback>
              </Avatar>

              <span className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{currentWorkspace.name}</span>
                <span className="truncate text-xs text-muted-foreground">Workspace</span>
              </span>

              <ChevronsUpDown className="ml-auto size-4" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
            className="min-w-64 rounded-lg"
          >
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              {currentWorkspace.name}
            </DropdownMenuLabel>

            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={openSettings}>
                <Settings aria-hidden="true" />
                Settings
                <DropdownMenuShortcut>G then S</DropdownMenuShortcut>
              </DropdownMenuItem>

              {canManageMembers ? (
                <DropdownMenuItem onSelect={openMembers}>
                  <UserPlus aria-hidden="true" />
                  Invite and manage members
                </DropdownMenuItem>
              ) : null}

              <DropdownMenuItem asChild>
                <a href={desktopAppUrl} target="_blank" rel="noreferrer" onClick={closeMenu}>
                  <Download aria-hidden="true" />
                  Download desktop app
                </a>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Building2 aria-hidden="true" />
                Switch workspace
                <DropdownMenuShortcut>O then W</DropdownMenuShortcut>
              </DropdownMenuSubTrigger>

              <DropdownMenuSubContent className="min-w-56">
                {workspaces.map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.id}
                    disabled={isSwitching}
                    onSelect={() => void switchWorkspace(workspace)}
                  >
                    <Avatar className="size-5 rounded-md">
                      <AvatarImage src={workspace.logoUrl ?? undefined} alt="" />
                      <AvatarFallback className="rounded-md text-[9px] font-semibold">
                        {getInitials(workspace.name)}
                      </AvatarFallback>
                    </Avatar>

                    <span className="min-w-0 flex-1 truncate">{workspace.name}</span>

                    {workspace.id === currentWorkspace.id ? (
                      <Check className="ml-auto size-4 text-muted-foreground" aria-label="Current workspace" />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              disabled={isLoggingOut}
              onSelect={() => void logout()}
              className="text-destructive focus:text-destructive"
            >
              <LogOut aria-hidden="true" />
              {isLoggingOut ? "Logging out…" : "Log out"}
              <DropdownMenuShortcut>⌥ ⇧ Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
