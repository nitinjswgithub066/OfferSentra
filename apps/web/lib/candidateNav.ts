export interface SidebarNavItem {
  id: string;
  label: string;
  href: string;
  iconName:
    | "LayoutDashboard"
    | "Briefcase"
    | "Upload"
    | "History"
    | "ShieldCheck"
    | "FolderLock"
    | "LifeBuoy"
    | "MessageSquare"
    | "Bell"
    | "User"
    | "MonitorSmartphone"
    | "Settings";
  badgeKey?: "unreadNotifications" | "openTickets";
}

export interface SidebarNavGroup {
  heading: string;
  items: SidebarNavItem[];
}

export const CANDIDATE_SIDEBAR_STORAGE_KEY = "offersentra-candidate-sidebar-collapsed";

export const CANDIDATE_NAV_GROUPS: SidebarNavGroup[] = [
  {
    heading: "WORKSPACE",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/candidate/dashboard",
        iconName: "LayoutDashboard",
      },
      {
        id: "offers",
        label: "My Offers",
        href: "/candidate/offers",
        iconName: "Briefcase",
      },
      {
        id: "upload",
        label: "Upload Offer",
        href: "/candidate/offers/upload",
        iconName: "Upload",
      },
      {
        id: "verification",
        label: "Verification History",
        href: "/candidate/verification",
        iconName: "History",
      },
      {
        id: "consent",
        label: "Consent Center",
        href: "/candidate/consent",
        iconName: "ShieldCheck",
      },
      {
        id: "documents",
        label: "Document Vault",
        href: "/candidate/documents",
        iconName: "FolderLock",
      },
    ],
  },
  {
    heading: "COMMUNICATION",
    items: [
      {
        id: "tickets",
        label: "Reports & Tickets",
        href: "/candidate/tickets",
        iconName: "LifeBuoy",
        badgeKey: "openTickets",
      },
      {
        id: "feedback",
        label: "Feedback",
        href: "/candidate/feedback",
        iconName: "MessageSquare",
      },
      {
        id: "notifications",
        label: "Notifications",
        href: "/candidate/notifications",
        iconName: "Bell",
        badgeKey: "unreadNotifications",
      },
    ],
  },
  {
    heading: "ACCOUNT",
    items: [
      {
        id: "profile",
        label: "My Profile",
        href: "/candidate/profile",
        iconName: "User",
      },
      {
        id: "sessions",
        label: "Sessions & Devices",
        href: "/candidate/sessions",
        iconName: "MonitorSmartphone",
      },
      {
        id: "settings",
        label: "Settings",
        href: "/candidate/settings",
        iconName: "Settings",
      },
    ],
  },
];

export const CANDIDATE_ROUTE_LABELS: Record<string, string> = {
  "/candidate/dashboard": "Dashboard",
  "/candidate/offers": "My Offers",
  "/candidate/offers/upload": "Upload Offer",
  "/candidate/verification": "Verification History",
  "/candidate/consent": "Consent Center",
  "/candidate/documents": "Document Vault",
  "/candidate/tickets": "Reports & Tickets",
  "/candidate/tickets/new": "New Ticket",
  "/candidate/feedback": "Feedback",
  "/candidate/notifications": "Notifications",
  "/candidate/profile": "My Profile",
  "/candidate/sessions": "Sessions & Devices",
  "/candidate/settings": "Settings",
};
