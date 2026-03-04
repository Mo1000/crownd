# Custom Link Component

A themed Link component that extends TanStack Router's Link with Crownd visual identity colors.

## Import

```tsx
import { Link } from "#/ui/navigation/Link";
// or
import { Link } from "#/ui/navigation";
```

## Variants

### `primary` (default)
Blue accent color, perfect for primary actions and important links.
```tsx
<Link to="/dashboard" variant="primary">
  Dashboard
</Link>
```

### `secondary`
Medium emphasis links with secondary text color.
```tsx
<Link to="/settings" variant="secondary">
  Settings
</Link>
```

### `muted`
Low emphasis links with muted text color.
```tsx
<Link to="/help" variant="muted">
  Help
</Link>
```

### `accent`
Bold blue accent, high emphasis.
```tsx
<Link to="/create" variant="accent">
  Create Event
</Link>
```

### `destructive`
Red color for dangerous actions.
```tsx
<Link to="/delete" variant="destructive">
  Delete Account
</Link>
```

### `ghost`
Subtle link with background on hover.
```tsx
<Link to="/archive" variant="ghost">
  Archive
</Link>
```

### `nav`
Navigation link with underline on hover/active.
```tsx
<Link to="/events" variant="nav">
  Events
</Link>
```

## Active State

Use the `isActive` prop to highlight the current page:

```tsx
<Link
  to="/dashboard"
  variant="nav"
  isActive={router.state.location.pathname === "/dashboard"}
>
  Dashboard
</Link>
```

## Custom Classes

You can add additional Tailwind classes:

```tsx
<Link
  to="/profile"
  variant="primary"
  className="text-lg font-bold"
>
  My Profile
</Link>
```

## Complete Example

```tsx
import { Link } from "#/ui/navigation";
import { useRouterState } from "@tanstack/react-router";

function NavBar() {
  const router = useRouterState();

  return (
    <nav className="flex gap-4">
      <Link
        to="/dashboard"
        variant="nav"
        isActive={router.location.pathname === "/dashboard"}
      >
        Dashboard
      </Link>

      <Link
        to="/events"
        variant="nav"
        isActive={router.location.pathname.startsWith("/events")}
      >
        Events
      </Link>

      <Link to="/help" variant="muted">
        Help
      </Link>
    </nav>
  );
}
```

## Color Reference

All variants automatically adapt to light/dark mode:

| Variant | Light Mode | Dark Mode |
|---------|-----------|-----------|
| `primary` | `#1A6BFF` | `#1A6BFF` |
| `secondary` | `#555555` | `#A8A8A8` |
| `muted` | `#6B6B6B` | `#6B6B6B` |
| `destructive` | `#EF4444` | `#EF4444` |

## TypeScript

The component is fully typed with TanStack Router's LinkProps:

```tsx
interface CustomLinkProps extends LinkProps {
  variant?: "primary" | "secondary" | "muted" | "accent" | "destructive" | "ghost" | "nav";
  isActive?: boolean;
  className?: string;
}
```
