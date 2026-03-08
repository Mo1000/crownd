import {zodResolver} from "@hookform/resolvers/zod";
import {createFileRoute, Link, redirect} from "@tanstack/react-router";
import {useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import type {ILoginFormValues} from "#/interfaces/auth";
import {useForgotPassword, useLogin} from "#/services/hook/mutates/auth.service";
import {Button} from "#/ui/inputs/Button";
import InputField from "#/ui/inputs/InputField";
import PasswordInput from "#/ui/inputs/PasswordInput";
import {loginValidator} from "#/utils/form/validator/auth.validator";
import Logo from "#/components/ui/Logo";
import {redirectBasedOnRole} from "#/utils/auth/auth.utils";
import type {UserRoleEnum} from "#/enums/user.enum";
import {ArrowLeft, Mail} from "lucide-react";
import {getSession} from "#/lib/servers/auth/auth.ts";

export const Route = createFileRoute("/auth/login")({
  beforeLoad: async ({context: _context}) => {
    const session = await getSession();

    const user = session?.user;
    if (user) {
      throw redirect({to: redirectBasedOnRole(user.role as UserRoleEnum)});
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const formMethods = useForm<ILoginFormValues>({
    resolver: zodResolver(loginValidator),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {handleSubmit} = formMethods;
  const loginMutate = useLogin();
  const {forgotPassword, isLoading: isSendingReset, isSuccess: resetSent} = useForgotPassword();

  const onSubmit = async (data: ILoginFormValues) => {
    loginMutate.login(data);
  };

  const onForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotEmail) forgotPassword(forgotEmail);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] py-12 px-4">
      <div
        className="w-full max-w-md p-8 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg shadow-lg">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Logo/>
          <p className="text-sm text-gray-600 dark:text-[#A8A8A8]">
            {showForgot ? "Réinitialiser votre mot de passe" : "Connectez-vous à votre compte"}
          </p>
        </div>

        {showForgot ? (
          /* ── Forgot password form ── */
          <div>
            {resetSent ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-crownd-blue-dim flex items-center justify-center">
                  <Mail className="w-5 h-5 text-crownd-blue"/>
                </div>
                <p className="text-sm font-semibold text-content">Email envoyé !</p>
                <p className="text-xs text-gray-500 dark:text-[#6B6B6B] leading-relaxed">
                  Un lien de réinitialisation a été envoyé à{" "}
                  <strong className="text-content">{forgotEmail}</strong>. Vérifiez votre boîte de réception.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(false);
                    setForgotEmail("");
                  }}
                  className="mt-2 text-xs text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors"
                >
                  ← Retour à la connexion
                </button>
              </div>
            ) : (
              <form onSubmit={onForgotSubmit} className="space-y-5">
                <p className="text-xs text-gray-500 dark:text-[#6B6B6B] leading-relaxed">
                  Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                </p>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#FAFAFA] mb-1.5">
                    Adresse email
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    required
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-[#2E2E2E] bg-white dark:bg-[#1E1E1E] text-sm text-gray-900 dark:text-[#FAFAFA] placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]"
                  />
                </div>
                <Button
                  type="submit"
                  variant="filled"
                  isLoading={isSendingReset}
                  className="w-full"
                >
                  Envoyer le lien
                </Button>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-[#6B6B6B] hover:text-gray-700 dark:hover:text-[#A8A8A8] transition-colors"
                >
                  <ArrowLeft className="w-3 h-3"/>
                  Retour à la connexion
                </button>
              </form>
            )}
          </div>
        ) : (
          /* ── Login form ── */
          <FormProvider {...formMethods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <InputField
                name="email"
                type="email"
                label="Email"
                placeholder="vous@exemple.com"
                autoComplete="email"
                isRequired
              />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#FAFAFA]">
                    Mot de passe <span className="text-[#EF4444]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-xs text-[#1A6BFF] hover:text-[#4D8FFF] transition-colors"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <PasswordInput
                  name="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="!mt-0"
                />
              </div>

              <Button
                type="submit"
                variant="filled"
                isLoading={loginMutate.isLoading}
                className="!mt-6 w-full"
              >
                Se connecter
              </Button>
            </form>
          </FormProvider>
        )}

        {/* Divider */}
        {!showForgot && (
          <>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-[#2E2E2E]"/>
              </div>
              <div className="relative flex justify-center text-xs">
								<span className="bg-gray-50 dark:bg-[#141414] px-2 text-gray-500 dark:text-[#6B6B6B]">
									ou
								</span>
              </div>
            </div>

            <div className="text-center text-sm">
							<span className="text-gray-600 dark:text-[#A8A8A8]">
								Pas encore de compte ?{" "}
							</span>
              <Link
                to="/auth/register"
                className="text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors"
              >
                Créer un compte
              </Link>
            </div>
          </>
        )}

        {/* Back to home */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs text-gray-500 dark:text-[#6B6B6B] hover:text-gray-700 dark:hover:text-[#A8A8A8] transition-colors inline-flex items-center gap-1"
          >
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
