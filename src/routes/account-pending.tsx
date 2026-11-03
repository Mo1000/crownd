import { createFileRoute } from "@tanstack/react-router";
import { MailCheck, RefreshCw, LogOut } from "lucide-react";
import { Button } from "#/ui/inputs/Button";
import { authClient } from "#/lib/auth-client";
import { useState } from "react";
import { notify } from "#/utils/toast/toast";

export const Route = createFileRoute("/account-pending")({
  component: AccountPendingPage,
});

function AccountPendingPage() {
  const [resending, setResending] = useState(false);
  const { email }: Record<string, string> = Route.useSearch();

  const getEmail = async () => {
    const session = await authClient.getSession();
    return session?.data?.user?.email ?? "";
  };

  const handleResend = async () => {
    setResending(true);

    const mail = email ? email : await getEmail();
    const { error } = await authClient.sendVerificationEmail({
      email: mail,
      callbackURL: "/organizer/dashboard",
    });
    setResending(false);
    if (error) {
      notify(error.message ?? "Impossible d'envoyer l'email.", {
        type: "error",
      });
    } else {
      notify("Email de vérification envoyé !");
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    window.location.href = "/";
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] px-4'>
      <div className='text-center max-w-md'>
        {/* Icon */}
        <div className='mb-8'>
          <div className='w-24 h-24 mx-auto bg-crownd-blue-dim rounded-full flex items-center justify-center'>
            <MailCheck className='w-12 h-12 text-crownd-blue' />
          </div>
        </div>

        {/* Status Badge */}
        <div className='mb-4'>
          <span className='inline-block px-4 py-1.5 bg-crownd-blue-dim text-crownd-blue border border-crownd-blue-border rounded-full text-sm font-medium'>
            Vérification en attente
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA] mb-3">
          Confirmez votre adresse email
        </h1>

        {/* Message */}
        <p className='text-gray-600 dark:text-[#A8A8A8] mb-8 leading-relaxed'>
          Votre compte a bien été créé. Vérifiez votre boîte mail et cliquez sur
          le lien de confirmation pour activer votre compte.
        </p>

        {/* Info Box */}
        <div className='mb-8 p-4 bg-crownd-blue-dim border border-crownd-blue-border rounded-lg text-left'>
          <h3 className='text-sm font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2'>
            Vous n'avez pas reçu l'email ?
          </h3>
          <ul className='text-sm text-gray-600 dark:text-[#A8A8A8] space-y-1'>
            <li>• Vérifiez votre dossier spam / courrier indésirable</li>
            <li>• L'email peut prendre quelques minutes à arriver</li>
            <li>• Cliquez sur "Renvoyer" pour recevoir un nouvel email</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className='flex flex-col gap-3 mb-8'>
          <Button
            type='button'
            onClick={handleResend}
            disabled={resending}
            variant='filled'
            className='w-full'
          >
            <RefreshCw
              className={`w-4 h-4 ${resending ? "animate-spin" : ""}`}
            />
            {resending ? "Envoi en cours..." : "Renvoyer l'email"}
          </Button>

          <Button
            type='button'
            onClick={handleLogout}
            variant='outlined'
            className='w-full'
          >
            <LogOut className='w-4 h-4' />
            Se déconnecter
          </Button>
        </div>

        {/* Help Text */}
        <div className='pt-8 border-t border-gray-200 dark:border-[#1E1E1E]'>
          <p className='text-sm text-gray-500 dark:text-[#6B6B6B]'>
            Besoin d'aide ?{" "}
            <a
              href='mailto:support@crownd.io'
              className='text-crownd-blue hover:underline'
            >
              support@crownd.io
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
