import { OrganizerStatusEnum } from "#/enums/user.enum.ts";
import { env } from "#/lib/env";
import { afterVerificationEmail } from "#/lib/servers/auth/better-auth.ts";
import {
  sendResetPasswordEmail,
  sendVerifyEmailToOrganizer,
} from "#/services/mail/mail.service";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import "dotenv/config";
import { db } from "./db";
import * as authSchema from "./db/auth.schema";

export const auth = betterAuth({
  secret: env.auth.secret,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      void sendResetPasswordEmail({
        name: user.name,
        email: user.email,
        resetUrl: url,
      });
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      void sendVerifyEmailToOrganizer({
        name: user.name,
        email: user.email,
        verifyUrl: url,
      });
    },
    async afterEmailVerification(user) {
      afterVerificationEmail({ data: { userId: user.id } });
    },
    sendOnSignUp: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day,
  },
  account: {
    additionalFields: {
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "organizer",
      },
      creditBalance: {
        type: "number",
        required: false,
        defaultValue: 0,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: OrganizerStatusEnum.NEW,
      },
    },
  },
  advanced: {
    cookiePrefix: "crownd",
    database: { generateId: false },
    cookies: {
      sessionToken: {
        name: "crownd_session",
        attributes: {
          httpOnly: true,
          sameSite: env.isProd ? "none" : "lax",
          secure: env.isProd,
          path: "/",
        },
      },
    },
  },
  trustedOrigins: [
    "http://localhost:3000",
    "https://localhost:3000",
    "https://crownd.io",
    "https://app.crownd.io",
    "https://admin.crownd.io",
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...authSchema,
      user: authSchema.users,
    },
  }),

  plugins: [jwt()],
});
