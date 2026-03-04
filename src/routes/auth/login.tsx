import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import type { ILoginFormValues } from "#/interfaces/auth";
import { authClient } from "#/lib/auth-client";
import { useLogin } from "#/services/hook/mutates/auth.service";
import { Button } from "#/ui/inputs/Button";
import InputField from "#/ui/inputs/InputField";
import PasswordInput from "#/ui/inputs/PasswordInput";
import { loginSchema } from "#/utils/form/validator/auth.validator";

export const Route = createFileRoute("/auth/login")({
  beforeLoad: async ({ context: _context }) => {
    const session = await authClient.getSession();

    if (session.data?.session) {
      throw redirect({ to: "/organizer/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const formMethods = useForm<ILoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { handleSubmit } = formMethods;
  const loginMutate = useLogin();

  const onSubmit = async (data: ILoginFormValues) => {
    loginMutate.login(data);
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] py-12 px-4'>
      <div className='w-full max-w-md p-8 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg shadow-lg'>
        {/* Logo */}
        <div className='mb-8 text-center'>
          <div className='flex items-center justify-center gap-2 mb-3'>
            <Crown className='w-8 h-8 text-[#1A6BFF]' />
            <h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
              Crow
              <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
            </h1>
          </div>
          <p className='text-sm text-gray-600 dark:text-[#A8A8A8]'>
            Connectez-vous à votre compte
          </p>
        </div>

        {/* Login form */}
        <FormProvider {...formMethods}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
            <InputField
              name='email'
              type='email'
              label='Email'
              placeholder='vous@exemple.com'
              autoComplete='email'
              isRequired
            />

            <div>
              <div className='flex items-center justify-between mb-2'>
                <label className='block text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'>
                  Mot de passe <span className='text-[#EF4444]'>*</span>
                </label>
                <a
                  href='#'
                  className='text-xs text-[#1A6BFF] hover:text-[#4D8FFF] transition-colors'
                >
                  Mot de passe oublié ?
                </a>
              </div>
              <PasswordInput
                name='password'
                placeholder='••••••••'
                autoComplete='current-password'
                className='!mt-0'
              />
            </div>

            <Button
              type='submit'
              variant='filled'
              isLoading={loginMutate.isLoading}
              className='!mt-6 w-full'
            >
              Se connecter
            </Button>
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

        {/* Register link */}
        <div className='text-center text-sm'>
          <span className='text-gray-600 dark:text-[#A8A8A8]'>
            Pas encore de compte ?{" "}
          </span>
          <Link
            to='/auth/register'
            className='text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors'
          >
            Créer un compte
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
