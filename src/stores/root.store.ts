import type {SessionData, UserData} from "#/types/entities";
import {createSelectors} from "#/utils/store";
import {create} from "zustand";
import {combine, devtools} from "zustand/middleware";

type State = {
  user: UserData | null;
  session: SessionData | null;
};

type Action = {
  updateUser: (user: State["user"]) => void;
  updateSession: (session: State["session"]) => void;
  clearSession: () => void;
};

const useRootStoreBase = create(
  devtools(
    combine(
      {user: null, session: null} as State,
      (set) =>
        ({
          clearSession: () => {
            set(() => ({
              user: null, session: null
            }));
          },

          updateUser: (user) => {
            set((state) => ({
              user: {
                ...(state.user ?? {}),
                ...user,
              } as State["user"],
            }));
          },
          updateSession: (session) => {
            set((state) => ({
              session: {
                ...(state.session ?? {}),
                ...session,
              } as State["session"],
            }));
          },
        }) as Action,
    ),
  ),
);

export const useRootStore = createSelectors(useRootStoreBase);
