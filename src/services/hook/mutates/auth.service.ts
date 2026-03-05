import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ILoginFormValues, IRegisterFormValues } from "#/interfaces/auth";
import { authClient } from "#/lib/auth-client";
import { queryKeys } from "#/lib/query-keys";
import { notify } from "#/utils/toast/toast";
import { redirectBasedOnRole } from "#/utils/auth/auth.utils";
import type { UserRoleEnum } from "#/enums/user.enum";

export const useRegister = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate: register, isPending: isLoading } = useMutation({
    mutationFn: async (data: IRegisterFormValues) => {
      const result = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      });

      if (result.error) {
        throw result.error;
      }

      return result.data;
    },
    onSuccess: () => {
      // Invalidate auth-related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      navigate({ to: "/organizer/dashboard" });
      notify("You have been registered successfully");
    },
    onError: (error) => {
      notify(error.message, { type: "error" });
    },
  });

  return { register, isLoading };
};

export const useLogin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate: login, isPending: isLoading } = useMutation({
    mutationFn: async (data: ILoginFormValues) => {
      const result = await authClient.signIn.email({
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        throw result.error;
      }
      const session = await authClient.getSession();

      return session;
    },
    onSuccess: (session) => {
      // Invalidate auth-related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      const user = session?.data?.user;
      navigate({ to: redirectBasedOnRole(user?.role as UserRoleEnum) });
    },
  });

  return { login, isLoading };
};

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await authClient.signOut();
    },
    onSuccess: () => {
      // Clear all queries on logout
      queryClient.clear();
      navigate({ to: "/auth/login" });
    },
  });
};
