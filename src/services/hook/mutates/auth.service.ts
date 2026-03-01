import { useMutation } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import type { IRegisterFormValues } from "#/interfaces/auth";
import { useNavigate } from "@tanstack/react-router";

export const useRegister = () => {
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
      navigate({ to: "/dashboard" });
    },
  });

  return { register, isLoading };
};
