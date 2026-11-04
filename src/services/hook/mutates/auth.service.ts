import type { UserRoleEnum } from "#/enums/user.enum";
import type { ILoginFormValues, IRegisterFormValues } from "#/interfaces/auth";
import { authClient } from "#/lib/auth-client";
import { queryKeys } from "#/lib/query-keys";
import { useRootStore } from "#/stores/root.store.ts";
import { redirectBasedOnRole } from "#/utils/auth/auth.utils";
import { notify } from "#/utils/toast/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

export const useRegister = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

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
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      notify(
        "Compte créé avec succès ! Vérifiez votre boîte mail pour activer votre compte.",
      );
      navigate({ to: "/auth/login" });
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
      const result = await authClient.signIn.email(
        {
          email: data.email,
          password: data.password,
        },
        //   {
        //   onError: (ctx) => {
        //     // Handle the error
        //     if(ctx.error.code === "EMAIL_NOT_VERIFIED") {
        //     console.log(ctx)
        //
        //      throw redirect({to:'/account-pending'})
        //     }
        //
        //     //you can also show the original error message
        //     notify(ctx.error.message,{
        //       type: "error",
        //     })
        //     return
        //   }
        // }
      );
      if (result.error) {
        throw result.error;
      }
      return await authClient.getSession();
    },
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      const user = session?.data?.user;
      navigate({ to: redirectBasedOnRole(user?.role as UserRoleEnum) });
    },
    onError: async (err, variables) => {
      const error = err as unknown as { message: string; code: string };
      if (error.code === "EMAIL_NOT_VERIFIED") {
        await navigate({
          to: "/account-pending",
          search: {
            email: variables.email,
          },
        });
        return;
      }
      notify(error.message, { type: "error" });
    },
  });

  return { login, isLoading };
};

export const useForgotPassword = () => {
  const {
    mutate: forgotPassword,
    isPending: isLoading,
    isSuccess,
  } = useMutation({
    mutationFn: async (email: string) => {
      const result = await authClient.forgetPassword({
        email,
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (result.error) {
        throw result.error;
      }
      return result.data;
    },
    onSuccess: () => {
      notify("Un lien de réinitialisation a été envoyé à votre adresse email.");
    },
    onError: () => {
      notify("Impossible d'envoyer l'email. Vérifiez l'adresse et réessayez.", {
        type: "error",
      });
    },
  });

  return { forgotPassword, isLoading, isSuccess };
};

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const clearSession = useRootStore.use.clearSession();
  return useMutation({
    mutationFn: async () => {
      await authClient.signOut();
    },
    onSuccess: () => {
      // Clear all queries on logout
      clearSession();
      queryClient.clear();
      navigate({ to: "/auth/login" });
    },
  });
};
