import { MikroORM } from "@mikro-orm/core";
import { betterAuth } from "better-auth";
import { mikroOrmAdapter } from "better-auth-mikro-orm";
import "dotenv/config";
import { jwt } from "better-auth/plugins";
import mikroOrmConfig from "./db/mikro-orm.config";
// import { tanstackStartCookies } from "better-auth/tanstack-start";

// Initialize MikroORM synchronously for Better Auth
const orm = MikroORM.initSync(mikroOrmConfig);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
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
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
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
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          secure: process.env.NODE_ENV === "production",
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
