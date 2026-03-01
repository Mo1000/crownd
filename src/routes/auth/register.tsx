import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { FormProvider, useForm } from "react-hook-form";
import Logo from "#/components/ui/Logo";
import type { IRegisterFormValues } from "#/interfaces/auth";
import { authClient } from "#/lib/auth-client";
import { useRegister } from "#/services/hook/mutates/auth.service";
import InputField from "#/ui/inputs/InputField";
import PasswordInput from "#/ui/inputs/PasswordInput";
import { registerSchema } from "#/utils/form/validator/auth.validator";

export const Route = createFileRoute("/auth/register")({
  beforeLoad: async ({ context: _context }) => {
    const session = await authClient.getSession();

    if (session.data?.session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const formMethods = useForm<IRegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { handleSubmit } = formMethods;
  const registerMutate = useRegister();

  const onSubmit = async (data: IRegisterFormValues) => {
    registerMutate.register(data);
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] py-12 px-4'>
      <div className='w-full max-w-md p-8 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg shadow-lg'>
        {/* Logo */}
        <div className='mb-8 text-center'>
          <Logo />
          <p className='text-sm text-gray-600 dark:text-[#A8A8A8]'>
            Créez votre compte organisateur
          </p>
        </div>

        {/* Register form */}
        <FormProvider {...formMethods}>
          <form
            method='post'
            onSubmit={handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <InputField
              name='name'
              type='text'
              label='Nom complet'
              placeholder='John Doe'
              autoComplete='name'
              isRequired
            />

            <InputField
              name='email'
              type='email'
              label='Email'
              placeholder='vous@exemple.com'
              autoComplete='email'
              isRequired
            />

            <PasswordInput
              name='password'
              label='Mot de passe'
              placeholder='••••••••'
              autoComplete='new-password'
              isRequired
            />
            <p className='!mt-1 text-xs text-gray-500 dark:text-[#6B6B6B]'>
              Minimum 8 caractères
            </p>

            <PasswordInput
              name='confirmPassword'
              label='Confirmer le mot de passe'
              placeholder='••••••••'
              autoComplete='new-password'
              isRequired
            />

            <button
              type='submit'
              disabled={registerMutate.isLoading}
              className='!mt-6 w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0'
            >
              {registerMutate.isLoading
                ? "Création du compte..."
                : "Créer mon compte"}
            </button>
          </form>
        </FormProvider>

        {/* Divider */}
        <div className='relative my-6'>
          <div className='absolute inset-0 flex items-center'>
            <div className='w-full border-t border-gray-200 dark:border-[#2E2E2E]' />
          </div>
          <div className='relative flex justify-center text-xs'>
            <span className='bg-gray-50 dark:bg-[#141414] px-2 text-gray-500 dark:text-[#6B6B6B]'>
              ou
            </span>
          </div>
        </div>

        {/* Login link */}
        <div className='text-center text-sm'>
          <span className='text-gray-600 dark:text-[#A8A8A8]'>
            Déjà un compte ?{" "}
          </span>
          <Link
            to='/auth/login'
            className='text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors'
          >
            Se connecter
          </Link>
        </div>

        {/* Back to home */}
        <div className='mt-6 text-center'>
          <Link
            to='/'
            className='text-xs text-gray-500 dark:text-[#6B6B6B] hover:text-gray-700 dark:hover:text-[#A8A8A8] transition-colors inline-flex items-center gap-1'
          >
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
