import type { IconSvgElement } from "@hugeicons/react";
import {
  BarChartIcon,
  Calendar01Icon,
  CheckListIcon,
  CheckmarkSquare01Icon,
  DashboardSquare01Icon,
  FingerPrintIcon,
  ForkliftIcon,
  GaugeIcon,
  Invoice01Icon,
  KanbanIcon,
  LockIcon,
  Mail01Icon,
  Message01Icon,
  Money01Icon,
  Mortarboard01Icon,
  ServerStack01Icon,
  ShoppingBag01Icon,
  SquareArrowUpRightIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";

export type NavBadge = "new" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: IconSvgElement;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: IconSvgElement;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Dashboards",
    items: [
      {
        id: "default",
        title: "Default",
        url: "/dashboard/default",
        icon: DashboardSquare01Icon,
      },
      {
        id: "crm",
        title: "CRM",
        url: "/dashboard/crm",
        icon: BarChartIcon,
      },
      {
        id: "finance",
        title: "Finance",
        url: "/dashboard/finance",
        icon: Money01Icon,
      },
      {
        id: "analytics",
        title: "Analytics",
        url: "/dashboard/analytics",
        icon: GaugeIcon,
      },
      {
        id: "productivity",
        title: "Productivity",
        url: "/dashboard/productivity",
        icon: CheckListIcon,
      },
      {
        id: "ecommerce",
        title: "E-commerce",
        url: "/dashboard/ecommerce",
        icon: ShoppingBag01Icon,
      },
      {
        id: "academy",
        title: "Academy",
        url: "/dashboard/academy",
        icon: Mortarboard01Icon,
      },
      {
        id: "logistics",
        title: "Logistics",
        url: "/dashboard/logistics",
        icon: ForkliftIcon,
      },
      {
        id: "infrastructure",
        title: "Infrastructure",
        url: "/dashboard/infrastructure",
        icon: ServerStack01Icon,
        badge: "new",
      },
    ],
  },
  {
    id: 2,
    label: "Pages",
    items: [
      {
        id: "email",
        title: "Email",
        url: "/dashboard/mail",
        icon: Mail01Icon,
      },
      {
        id: "chat",
        title: "Chat",
        url: "/dashboard/chat",
        icon: Message01Icon,
      },
      {
        id: "calendar",
        title: "Calendar",
        url: "/dashboard/calendar",
        icon: Calendar01Icon,
      },
      {
        id: "kanban",
        title: "Kanban",
        url: "/dashboard/kanban",
        icon: KanbanIcon,
      },
      {
        id: "tasks",
        title: "Tasks",
        url: "/dashboard/tasks",
        icon: CheckmarkSquare01Icon,
        badge: "new",
      },
      {
        id: "invoice",
        title: "Invoice",
        url: "/dashboard/invoice",
        icon: Invoice01Icon,
      },
      {
        id: "users",
        title: "Users",
        url: "/dashboard/users",
        icon: UserMultipleIcon,
      },
      {
        id: "roles",
        title: "Roles",
        url: "/dashboard/roles",
        icon: LockIcon,
      },
      {
        id: "authentication",
        title: "Authentication",
        icon: FingerPrintIcon,
        subItems: [
          { id: "auth-login-v1", title: "Login v1", url: "/auth/v1/login", newTab: true },
          { id: "auth-login-v2", title: "Login v2", url: "/auth/v2/login", newTab: true },
          { id: "auth-register-v1", title: "Register v1", url: "/auth/v1/register", newTab: true },
          { id: "auth-register-v2", title: "Register v2", url: "/auth/v2/register", newTab: true },
        ],
      },
    ],
  },
  {
    id: 3,
    label: "Legacy",
    items: [
      {
        id: "legacy-dashboards",
        title: "Dashboards",
        subItems: [
          { id: "legacy-default", title: "Default V1", url: "/dashboard/default-v1" },
          { id: "legacy-crm", title: "CRM V1", url: "/dashboard/crm-v1" },
          { id: "legacy-finance", title: "Finance V1", url: "/dashboard/finance-v1" },
          { id: "legacy-analytics", title: "Analytics V1", url: "/dashboard/analytics-v1" },
        ],
      },
    ],
  },
  {
    id: 4,
    label: "Misc",
    items: [
      {
        id: "others",
        title: "Others",
        url: "/dashboard/coming-soon",
        icon: SquareArrowUpRightIcon,
        badge: "soon",
        disabled: true,
      },
    ],
  },
];
