import { MikroORM } from "@mikro-orm/core";
import { betterAuth } from "better-auth";
import { mikroOrmAdapter } from "better-auth-mikro-orm";
import "dotenv/config";
import { jwt } from "better-auth/plugins";
import mikroOrmConfig from "./db/mikro-orm.config";
import { env } from "#/lib/env";
import {
	sendVerifyEmailToOrganizer,
	sendResetPasswordEmail,
} from "#/services/mail/mail.service";
import {afterVerificationEmail} from "#/lib/servers/auth/better-auth.ts";
import {OrganizerStatusEnum} from "#/enums/user.enum.ts";
// import { tanstackStartCookies } from "better-auth/tanstack-start";

// Initialize MikroORM synchronously for Better Auth (separate from server ORM)
const orm = MikroORM.initSync(mikroOrmConfig);

export const auth = betterAuth({
  secret: env.auth.secret,
  emailAndPassword: {

    enabled: true,
    requireEmailVerification: false,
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
    async afterEmailVerification(user, ) {
       afterVerificationEmail({data:{userId: user.id, }})
    },
    sendOnSignUp: true,

  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day,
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
  database: mikroOrmAdapter(orm),

  plugins: [
    // tanstackStartCookies(),
    jwt(),
  ],
});
