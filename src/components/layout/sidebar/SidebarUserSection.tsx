import ThemeToggle from "#/components/ThemeToggle";
import { useLogout } from "#/services/hook/mutates/auth.service";
import { Button } from "#/ui/inputs/Button";

interface SidebarUserSectionProps {
  userName?: string;
  userEmail?: string;
  showThemeToggle?: boolean;
  className?: string;
}

export function SidebarUserSection({
  userName,
  userEmail,
  showThemeToggle = true,
  className,
}: SidebarUserSectionProps) {
  const logout = useLogout();
  return (
    <div className={className}>
      {/* Theme Toggle */}
      {showThemeToggle && (
        <div className='mb-3 flex justify-between'>
          <Button onClick={() => logout.mutate()} variant='ghost'>
            Se déconnecter
          </Button>
          <ThemeToggle variant='circle-blur' start='top-right' />
        </div>
      )}

      {/* User Info */}
      {userName && (
        <div className='px-3 py-2 rounded-lg bg-(--bg-tertiary)'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 rounded-full bg-(--crownd-blue) flex items-center justify-center text-white text-sm font-semibold'>
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className='flex-1 min-w-0'>
              <p className='text-sm font-medium text-(--text-primary) truncate'>
                {userName}
              </p>
              {userEmail && (
                <p className='text-xs text-(--text-muted) truncate'>
                  {userEmail}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
