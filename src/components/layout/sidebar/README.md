# Modular Sidebar System

A reusable sidebar system built on shadcn/ui components with Crownd visual identity.

## Architecture

```
sidebar/
├── AppSidebar.tsx           # Base sidebar component (reusable)
├── SidebarBranding.tsx      # Logo/branding section
├── SidebarNavItem.tsx       # Navigation items with expand/collapse
├── SidebarUserSection.tsx   # User info + theme toggle
├── config/
│   ├── organizer-nav.tsx    # Organizer navigation config
│   └── admin-nav.tsx        # Admin navigation config
└── index.ts                 # Barrel exports
```

## Components

### 1. AppSidebar (Base Component)

The main reusable sidebar that composes all sub-components.

```tsx
<AppSidebar
  brandingTo="/dashboard"
  navItems={navItems}
  userName="John Doe"
  userEmail="john@example.com"
  showThemeToggle={true}
/>
```

### 2. SidebarBranding

Displays the Crownd logo with configurable link destination.

```tsx
<SidebarBranding to="/dashboard" />
```

### 3. SidebarNav

Renders navigation items with support for:
- Simple links
- Expandable sub-menus
- Active state highlighting
- Badges (for credit balance, notifications, etc.)

```tsx
<SidebarNav items={navItems} />
```

### 4. SidebarUserSection

Shows user information and theme toggle.

```tsx
<SidebarUserSection
  userName="John Doe"
  userEmail="john@example.com"
  showThemeToggle={true}
/>
```

## Navigation Configuration

Navigation items are defined in config files for easy maintenance.

### NavItem Interface

```tsx
interface NavItem {
  label: string;
  icon: LucideIcon;
  to?: string;
  badge?: string | number;
  children?: {
    label: string;
    to: string;
    icon?: LucideIcon;
  }[];
}
```

### Example: Organizer Nav Config

```tsx
// config/organizer-nav.tsx
export const getOrganizerNavItems = (creditBalance?: number): NavItem[] => [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    to: "/organizer/dashboard",
  },
  {
    label: "Événements",
    icon: Calendar,
    children: [
      {
        label: "Tous les événements",
        to: "/organizer/events",
      },
      {
        label: "Créer un événement",
        to: "/organizer/events/new",
        icon: Plus,
      },
    ],
  },
  {
    label: "Crédits",
    icon: Wallet,
    to: "/organizer/credits",
    badge: creditBalance, // Dynamic badge
  },
];
```

## Creating a New Sidebar

Creating a new sidebar is as simple as:

1. **Create a nav config** (optional, or inline)
2. **Wrap AppSidebar** with your config

### Example: OrganizerSidebar

```tsx
import { useRootStore } from "#/stores/root.store";
import { AppSidebar } from "./sidebar/AppSidebar";
import { getOrganizerNavItems } from "./sidebar/config/organizer-nav";

export function OrganizerSidebar() {
  const user = useRootStore.use.user();
  const navItems = getOrganizerNavItems(user?.creditBalance);

  return (
    <AppSidebar
      brandingTo="/organizer/dashboard"
      navItems={navItems}
      userName={user?.name}
      userEmail={user?.email}
      showThemeToggle={true}
    />
  );
}
```

### Example: AdminSidebar

```tsx
import { useRootStore } from "#/stores/root.store";
import { AppSidebar } from "./sidebar/AppSidebar";
import { getAdminNavItems } from "./sidebar/config/admin-nav";

export function AdminSidebar() {
  const user = useRootStore.use.user();
  const navItems = getAdminNavItems();

  return (
    <AppSidebar
      brandingTo="/admin/dashboard"
      navItems={navItems}
      userName={user?.name}
      userEmail={user?.email}
      showThemeToggle={true}
    />
  );
}
```

## Features

✅ **Built on shadcn/ui** - Uses shadcn Sidebar primitives
✅ **Fully themed** - Uses Crownd CSS variables for auto light/dark mode
✅ **Expandable menus** - Support for nested navigation
✅ **Active state** - Automatic route-based highlighting
✅ **Badges** - Show counts, notifications, or status
✅ **Responsive** - Mobile support via shadcn Sidebar
✅ **Reusable** - Create unlimited sidebar variants
✅ **Type-safe** - Full TypeScript support

## Usage in Layouts

```tsx
// routes/_authed/organizer.tsx
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar";
import { SidebarProvider } from "#/components/ui/sidebar";

export function OrganizerLayout() {
  return (
    <SidebarProvider>
      <div className="flex h-screen">
        <OrganizerSidebar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
}
```

## Customization

### Custom Nav Items (Inline)

You don't need a config file for simple cases:

```tsx
const customNavItems = [
  {
    label: "Home",
    icon: HomeIcon,
    to: "/home",
  },
  {
    label: "Profile",
    icon: UserIcon,
    to: "/profile",
  },
];

<AppSidebar
  brandingTo="/home"
  navItems={customNavItems}
  userName="Jane"
/>
```

### Custom Styling

All components accept `className` props:

```tsx
<AppSidebar
  className="custom-sidebar"
  brandingTo="/dashboard"
  navItems={items}
/>
```

### Without User Section

```tsx
<AppSidebar
  brandingTo="/dashboard"
  navItems={items}
  // Don't pass userName to hide user section
/>
```

### Without Theme Toggle

```tsx
<AppSidebar
  brandingTo="/dashboard"
  navItems={items}
  userName="John"
  showThemeToggle={false}
/>
```

## Benefits Over Old Sidebar

| Old Sidebar | New Modular Sidebar |
|------------|---------------------|
| Monolithic component | Composable components |
| Hardcoded navigation | Config-based navigation |
| Difficult to reuse | Easy to create variants |
| Manual active state | Auto route detection |
| Inline styling | CSS variable theming |
| No shadcn integration | Built on shadcn/ui |

## Migration Guide

Replace the old `OrganizerSidebar.tsx` with the new one:

```tsx
// Before
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar"

// After (same import!)
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar"
```

The new component is a drop-in replacement!
