import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "#/components/ui/sidebar";
import { SidebarBranding } from "./SidebarBranding";
import { SidebarNav, type NavItem } from "./SidebarNavItem";
import { SidebarUserSection } from "./SidebarUserSection";

interface AppSidebarProps {
  brandingTo: string;
  navItems: NavItem[];
  userName?: string;
  userEmail?: string;
  showThemeToggle?: boolean;
  className?: string;
}

export function AppSidebar({
  brandingTo,
  navItems,
  userName,
  userEmail,
  showThemeToggle = true,
  className,
}: AppSidebarProps) {
  return (
    <Sidebar className={className}>
      {/* Header with Logo */}
      <SidebarHeader className='px-6 py-5 border-b border-(--border-primary)'>
        <SidebarBranding to={brandingTo} />
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className='px-3 py-4'>
        <SidebarNav items={navItems} />
      </SidebarContent>

      {/* Footer with User Info */}
      <SidebarFooter className='px-3 py-4 border-t border-(--border-primary)'>
        <SidebarUserSection
          userName={userName}
          userEmail={userEmail}
          showThemeToggle={showThemeToggle}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
