import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/auth/login")({
  beforeLoad: async ({ context: _context }) => {
    const session = await authClient.getSession();
    if (session.data?.session) {
      redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || "Login failed");
        return;
      }

      // Redirect to dashboard after successful login
      await navigate({ to: "/dashboard" });
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-[#0A0A0A]'>
      <div className='w-full max-w-md p-8 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
        {/* Logo */}
        <div className='mb-8 text-center'>
          <h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond']">
            Crow<em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
          </h1>
          <p className='mt-2 text-sm text-[#A8A8A8]'>
            Connectez-vous à votre compte
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className='mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded text-sm text-red-500'>
            {error}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className='space-y-4'>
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='vous@exemple.com'
            />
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className='w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              placeholder='••••••••'
            />
          </div>

          <button
            type='submit'
            disabled={isLoading}
            className='w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5'
          >
            {isLoading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        {/* Register link */}
        <div className='mt-6 text-center text-sm'>
          <span className='text-[#A8A8A8]'>Pas encore de compte ? </span>
          <a
            href='/register'
            className='text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors'
          >
            Créer un compte
          </a>
        </div>
      </div>
    </div>
  );
}
