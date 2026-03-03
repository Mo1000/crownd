import { useRootStore } from "#/stores/root.store";
import type { SessionData, UserData } from "#/types";
import { useEffect } from "react";

interface RootGuardProps {
  children: React.ReactNode;
  user: UserData | null;
  session: SessionData | null;
}

export default function RootGuard(props: RootGuardProps) {
  const { children, user, session } = props;

  const updateUser = useRootStore.use.updateUser();
  const updateSession = useRootStore.use.updateSession();

  useEffect(() => {
    if (user) {
      updateUser(user);
    }
  }, [user]);

  useEffect(() => {
    if (session) {
      updateSession(session);
    }
  }, [session]);

  return <div>{children}</div>;
}
