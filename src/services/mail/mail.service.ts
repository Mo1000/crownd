import { env } from "#/lib/env";
import { sendMail } from "#/lib/mailer";

/**
 * Send admin credentials email when a super admin creates a new admin account.
 */
export async function sendAdminCredentialsEmail(params: {
  name: string;
  email: string;
  tempPassword: string;
  role?: string;
  loginUrl?: string;
}): Promise<void> {
  await sendMail({
    to: params.email,
    subject: "Vos identifiants Crownd Admin — Smarttco",
    template: "admin-credentials",
    variables: {
      ADMIN_NAME: params.name,
      ADMIN_EMAIL: params.email,
      TEMP_PASSWORD: params.tempPassword,
      ADMIN_ROLE: params.role ?? "Super Admin",
      LOGIN_URL: params.loginUrl ?? `${env.BETTER_AUTH_URL}/auth/login`,
      YEAR: String(new Date().getFullYear()),
    },
  });
}

/**
 * Send email verification link to a newly registered organizer.
 */
export async function sendVerifyEmailToOrganizer(params: {
  name: string;
  email: string;
  verifyUrl: string;
  expiryHours?: number;
}): Promise<void> {
  await sendMail({
    to: params.email,
    subject: "Confirmez votre email — Crownd",
    template: "verify-email",
    variables: {
      ORGANIZER_NAME: params.name,
      ORGANIZER_EMAIL: params.email,
      VERIFY_URL: params.verifyUrl,
      EXPIRY_HOURS: String(params.expiryHours ?? 24),
      YEAR: String(new Date().getFullYear()),
    },
  });
}

/**
 * Send password reset link to a user.
 */
export async function sendResetPasswordEmail(params: {
  name: string;
  email: string;
  resetUrl: string;
  expiryHours?: number;
}): Promise<void> {
  await sendMail({
    to: params.email,
    subject: "Réinitialisation de votre mot de passe — Crownd",
    template: "reset-password",
    variables: {
      USER_NAME: params.name,
      USER_EMAIL: params.email,
      RESET_URL: params.resetUrl,
      EXPIRY_HOURS: String(params.expiryHours ?? 1),
      YEAR: String(new Date().getFullYear()),
    },
  });
}
