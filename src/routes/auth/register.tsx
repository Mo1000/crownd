import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/lib/auth-client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "#/utils/form/validator/auth.validator";
import type { IRegisterFormValues } from "#/interfaces/auth";
import ErrorMessageField from "#/components/ErrorMessageField";

export const Route = createFileRoute("/auth/register")({
  beforeLoad: async ({ context: _context }) => {
    const session = await authClient.getSession();

    if (session.data?.session) {
      redirect({ to: "/dashboard" });
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IRegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: IRegisterFormValues) => {
    setIsLoading(true);

    try {
      const result = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      });

      if (result.error) {
        setError(result.error.message || "Registration failed");
        return;
      }

      // Redirect to dashboard after successful registration
      await navigate({ to: "/dashboard" });
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-[#0A0A0A] py-12'>
      <div className='w-full max-w-md p-8 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
        {/* Logo */}
        <div className='mb-8 text-center'>
          <h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond']">
            Crow<em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
          </h1>
          <p className='mt-2 text-sm text-[#A8A8A8]'>
            Créez votre compte organisateur
          </p>
        </div>

        {/* Register form */}
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <div>
            <label
              htmlFor='name'
              className='block text-sm font-medium text-[#FAFAFA] mb-1.5'
            >
              Nom complet
            </label>
            <input
              type='text'
              id='name'
              {...register("name")}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='John Doe'
            />
            <ErrorMessageField error={errors.name} />
          </div>

          <div>
            <label
              htmlFor='email'
              className='block text-sm font-medium text-[#FAFAFA] mb-1.5'
            >
              Email
            </label>
            <input
              type='email'
              id='email'
              {...register("email")}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='vous@exemple.com'
            />
            <ErrorMessageField error={errors.email} />
          </div>

          <div>
            <label
              htmlFor='password'
              className='block text-sm font-medium text-[#FAFAFA] mb-1.5'
            >
              Mot de passe
            </label>
            <input
              type='password'
              id='password'
              {...register("password")}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='••••••••'
            />
            <p className='mt-1 text-xs text-[#6B6B6B]'>Minimum 8 caractères</p>
            <ErrorMessageField error={errors.password} />
          </div>

          <div>
            <label
              htmlFor='confirmPassword'
              className='block text-sm font-medium text-[#FAFAFA] mb-1.5'
            >
              Confirmer le mot de passe
            </label>
            <input
              type='password'
              id='confirmPassword'
              {...register("confirmPassword")}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='••••••••'
            />
            <ErrorMessageField error={errors.confirmPassword} />
          </div>

          <button
            type='submit'
            disabled={isLoading}
            className='w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5'
          >
            {isLoading ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        {/* Login link */}
        <div className='mt-6 text-center text-sm'>
          <span className='text-[#A8A8A8]'>Déjà un compte ? </span>
          <a
            href='/login'
            className='text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors'
          >
            Se connecter
          </a>
        </div>
      </div>
    </div>
  );
}
