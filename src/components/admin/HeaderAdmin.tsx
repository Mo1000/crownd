import { useLogout } from "#/services/hook/mutates/auth.service";
import { useRootStore } from "#/stores/root.store";
import ThemeToggle from "../ThemeToggle";
import { Button } from "../ui/button";

export default function HeaderAdmin() {
  const user = useRootStore.use.user();
  const logout = useLogout();

  return (
    <header className='border-b border-divider bg-surface'>
      <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-end'>
        <div className='flex items-center gap-4'>
          <ThemeToggle variant='circle-blur' start='top-right' />
          <div className='text-right'>
            <p className='text-sm font-medium text-content'>{user?.name}</p>
            <p className='text-xs text-content-secondary'>{user?.email}</p>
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
