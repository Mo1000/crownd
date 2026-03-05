import { useLogout } from "#/services/hook/mutates/auth.service";
import { useRootStore } from "#/stores/root.store";
import ThemeToggle from "../ThemeToggle";
import { Button } from "../ui/button";

export default function HeaderAdmin() {
  const user = useRootStore.use.user();
  const logout = useLogout();

  return (
    <header className='border-b border-gray-200 dark:border-[#1E1E1E] bg-gray-50 dark:bg-[#141414]'>
      <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-end'>
        <div className='flex items-center gap-4'>
          <ThemeToggle variant='circle-blur' start='top-right' />
          <div className='text-right'>
            <p className='text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'>
              {user?.name}
            </p>
            <p className='text-xs text-gray-500 dark:text-[#6B6B6B]'>
              {user?.email}
            </p>
          </div>
          <Button
            type='button'
            onClick={() => logout.mutate()}
            variant='outline'
            className='px-4 py-2 text-sm'
          >
            Déconnexion
          </Button>
        </div>
      </div>
    </header>
  );
}
