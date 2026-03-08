import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import {
  TrendingUp,
  Users,
  Calendar,
  Vote,
  DollarSign,
  CreditCard,
  Percent,
  Flag,
  FileText,
  Settings,
  Receipt,
  Zap,
  BookIcon,
  ShieldCheck,
} from "lucide-react";
import { cn } from "#/lib/utils";
import { useRootStore } from "#/stores/root.store";
import { useLogout } from "#/services/hook/mutates/auth.service";
import ThemeToggle from "../../ThemeToggle";

interface NavSection {
  label: string;
  items: NavItem[];
}

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  badge?: {
    value: number;
    variant?: "blue" | "purple" | "amber";
  };
}

const navSections: NavSection[] = [
  {
    label: "Plateforme",
    items: [
      {
        icon: TrendingUp,
        label: "Vue Globale",
        href: "/admin/dashboard",
      },
      {
        icon: Users,
        label: "Organisateurs",
        href: "/admin/organizers",
        // badge: { value: 24, variant: "blue" },
      },
      {
        icon: Calendar,
        label: "Événements",
        href: "/admin/events",
        // badge: { value: 18, variant: "blue" },
      },
      {
        icon: Vote,
        label: "Votes",
        href: "/admin/votes",
      },
    ],
  },
  {
    label: "Finances",
    items: [
      {
        icon: DollarSign,
        label: "Revenus Crownd",
        href: "/admin/revenue",
      },
      {
        icon: CreditCard,
        label: "Crédits",
        href: "/admin/credits",
        // badge: { value: 3, variant: "amber" },
      },
      {
        icon: Percent,
        label: "Commissions",
        href: "/admin/commissions",
      },
      {
        icon: BookIcon,
        label: "Rapports",
        href: "/admin/reports",
        // badge: { value: 2, variant: "purple" },
      },
    ],
  },
  {
    label: "Modération",
    items: [
      {
        icon: Flag,
        label: "Signalements",
        href: "/admin/complaints",
        // badge: { value: 2, variant: "purple" },
      },
      {
        icon: FileText,
        label: "Logs d'audit",
        href: "/admin/audit-logs",
      },
    ],
  },
  {
    label: "Système",
    items: [
      {
        icon: Settings,
        label: "Configuration",
        href: "/admin/settings",
      },
      {
        icon: Receipt,
        label: "Taux & Tarifs",
        href: "/admin/pricing",
      },
      {
        icon: ShieldCheck,
        label: "Admins",
        href: "/admin/admins",
      },
    ],
  },
];

// Main navigation items for mobile bottom bar
const mobileNavItems: NavItem[] = [
  {
    icon: TrendingUp,
    label: "Dashboard",
    href: "/admin/dashboard",
  },
  {
    icon: Users,
    label: "Organisateurs",
    href: "/admin/organizers",
    // badge: { value: 24, variant: "blue" },
  },
  {
    icon: DollarSign,
    label: "Revenus",
    href: "/admin/revenue",
  },
  {
    icon: Settings,
    label: "Config",
    href: "/admin/settings",
  },
];

export function AdminSidebar() {
  const user = useRootStore.use.user();
  const logout = useLogout();
  const location = useLocation();
  const [expandedSections] = useState<string[]>([
    "Plateforme",
    "Finances",
    "Modération",
    "Système",
  ]);

  const isActive = (href: string) => {
    if (href === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(href);
  };

  const getBadgeClasses = (variant?: "blue" | "purple" | "amber") => {
    switch (variant) {
      case "purple":
        return "bg-crownd-purple text-white";
      case "amber":
        return "bg-crownd-amber text-white";
      default:
        return "bg-crownd-blue text-white";
    }
  };

  return (
    <section className='md:w-15 lg:w-57.5'>
      {/* Desktop/Tablet Sidebar - hidden on mobile */}
      <aside className='hidden fixed md:flex md:w-15 lg:w-57.5 shrink-0 flex-col bg-surface-alt border-r border-divider h-screen overflow-hidden'>
        {/* Logo */}
        <div className='px-3 lg:px-5 py-6 border-b border-divider'>
          <Link to='/admin' className='block'>
            <div className='font-display text-[20px] font-light tracking-tight text-content lg:block hidden'>
              Crow
              <em className='not-italic font-semibold text-crownd-blue'>nd</em>
            </div>
            {/* Mobile logo - just icon */}
            <div className='lg:hidden flex items-center justify-center'>
              <div className='w-8 h-8 rounded-lg bg-crownd-purple-dim border border-crownd-purple/25 flex items-center justify-center'>
                <Zap className='w-4 h-4 text-crownd-purple' />
              </div>
            </div>
            <div className='lg:inline-flex hidden items-center gap-1.5 mt-1 px-1.75 py-0.5 bg-crownd-purple-dim border border-crownd-purple/25 rounded text-[8px] font-bold tracking-[2px] uppercase text-crownd-purple'>
              Super Admin
            </div>
          </Link>
        </div>

        {/* Navigation sections */}
        <nav className='flex-1 overflow-y-auto py-4 px-2 lg:px-3'>
          {navSections.map((section) => {
            const isExpanded = expandedSections.includes(section.label);

            return (
              <div key={section.label} className='mb-5'>
                {/* Section label - hidden on tablet */}
                <div className='px-2 mb-1 lg:block hidden'>
                  <div className='text-[9px] font-semibold tracking-[3px] uppercase text-content-subtle'>
                    {section.label}
                  </div>
                </div>

                {/* Section items */}
                {isExpanded && (
                  <div className='space-y-0.5'>
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);

                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          className={cn(
                            "flex items-center gap-2.5 px-2.5 py-2.25 rounded-lg text-[13px] font-medium transition-colors group relative",
                            active
                              ? "bg-crownd-blue-dim text-crownd-blue border border-crownd-blue-border"
                              : "text-content-secondary hover:bg-surface-elevated hover:text-content",
                            "lg:justify-start justify-center"
                          )}
                          title={item.label}
                        >
                          <Icon className='w-4.5 h-4.5 shrink-0' />
                          <span className='flex-1 lg:block hidden'>
                            {item.label}
                          </span>
                          {item.badge && (
                            <span
                              className={cn(
                                "px-1.5 py-0.5 rounded-lg text-[10px] font-bold lg:static absolute -top-1 -right-1",
                                getBadgeClasses(item.badge.variant)
                              )}
                            >
                              {item.badge.value}
                            </span>
                          )}

                          {/* Tooltip for collapsed state */}
                          <span className='lg:hidden absolute left-full ml-2 px-2 py-1 bg-surface border border-divider rounded text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg z-50'>
                            {item.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User identity - hidden on tablet */}
        <div className='p-3 border-t border-divider lg:block hidden'>
          <div className='flex items-center flex-col bg-surface-elevated gap-2.5 p-3 rounded-[10px]'>
            <ThemeToggle variant='circle-blur' start='top-right' />

            <div className='flex items-center gap-2.5  '>
              <div className='w-8 h-8 rounded-lg bg-crownd-purple-dim border border-crownd-purple/25 flex items-center justify-center text-base shrink-0'>
                <Zap className='w-4 h-4 text-crownd-purple' />
              </div>
              <div className='flex-1 min-w-0'>
                <div
                  title={user?.email}
                  className='text-xs font-semibold text-content truncate'
                >
                  {user?.email}
                </div>
                <div className='text-[10px] text-crownd-purple'>
                  {user?.name}
                </div>
              </div>

              <button
                type='button'
                onClick={() => {
                  logout.mutate();
                }}
                className='p-1.5 rounded hover:bg-app text-content-subtle hover:text-crownd-red transition-colors'
                title='Déconnexion'
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' />
                  <polyline points='16 17 21 12 16 7' />
                  <line x1='21' y1='12' x2='9' y2='12' />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className='md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around bg-surface-alt border-t border-divider px-2 py-2 safe-area-bottom'>
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors flex-1 relative",
                active
                  ? "text-crownd-blue"
                  : "text-content-subtle hover:text-content"
              )}
            >
              <div className='relative'>
                <Icon className='w-5 h-5' />
                {item.badge && (
                  <span
                    className={cn(
                      "absolute -top-1.5 -right-1.5 px-1 rounded-full text-[8px] font-bold min-w-4 h-4 flex items-center justify-center",
                      getBadgeClasses(item.badge.variant)
                    )}
                  >
                    {item.badge.value}
                  </span>
                )}
              </div>
              <span className='text-[10px] font-semibold'>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
