import { useLogout } from "#/services/hook/mutates/auth.service";
import { Button } from "#/ui/inputs/Button";
import ThemeToggle from "#/components/ThemeToggle";

interface HeaderProps {
  user: {
    name: string;
    email: string;
  };
}

export default function Header({ user }: HeaderProps) {
  const logout = useLogout();
  return (
    <div>
      {/* Header */}
      <header className='border-b border-gray-200 dark:border-[#1E1E1E] bg-gray-50 dark:bg-[#141414]'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-between'>
          <div>
            <h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
              Crow
              <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
            </h1>
          </div>
          <div className='flex items-center gap-4'>
            <ThemeToggle variant='circle-blur' start='top-right' />
            <div className='text-right'>
              <p className='text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'>
                {user.name}
              </p>
              <p className='text-xs text-gray-500 dark:text-[#6B6B6B]'>
                {user.email}
              </p>
            </div>
            <Button
              variant='outlined'
              isLoading={logout.isPending}
              type='button'
              onClick={() => {
                logout.mutate();
              }}
              className='px-4 py-2 text-sm'
            >
              Déconnexion
            </Button>
          </div>
        </div>
      </header>
    </div>
  );
}
