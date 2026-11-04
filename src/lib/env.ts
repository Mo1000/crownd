/**
 * Typed environment configuration
 *
 * All env access should go through this file.
 * - Server-only vars (auth, db, mail): use process.env via getters (lazy — not evaluated on client)
 * - VITE_* vars (cloudinary): static import.meta.env access (Vite requires this),
 *   with process.env fallback for Node.js contexts (seeder, MikroORM CLI)
 */

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

function optional(key: string, fallback?: string): string | undefined {
  return process.env[key] ?? fallback;
}

// Static VITE_ access: Vite requires literal property names (no dynamic bracket access).
// Optional chaining handles Node.js contexts where import.meta.env is undefined.
const vite = {
  CLOUDINARY_CLOUD_NAME:
    import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME ??
    process.env.VITE_CLOUDINARY_CLOUD_NAME ??
    "",
  CLOUDINARY_API_KEY:
    import.meta.env?.VITE_CLOUDINARY_API_KEY ??
    process.env.VITE_CLOUDINARY_API_KEY ??
    "",
  CLOUDINARY_FOLDER:
    import.meta.env?.VITE_CLOUDINARY_FOLDER ??
    process.env.VITE_CLOUDINARY_FOLDER ??
    "crownd",
  CLOUDINARY_UPLOAD_PRESET:
    import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET ??
    process.env.VITE_CLOUDINARY_UPLOAD_PRESET ??
    "",
  MAX_FILE_SIZE:
    import.meta.env?.VITE_MAX_FILE_SIZE ??
    process.env.VITE_MAX_FILE_SIZE ??
    "3",
} as const;

export const env = {
  BETTER_AUTH_URL:
    import.meta.env?.BETTER_AUTH_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000",
  BETTER_AUTH_SECRET:
    import.meta.env?.BETTER_AUTH_SECRET ?? process.env.BETTER_AUTH_SECRET ?? "",

  // ── App ────────────────────────────────────────────────────────────────────
  NODE_ENV: optional("NODE_ENV", "development") as
    | "development"
    | "production"
    | "test",
  isDev: process.env.NODE_ENV !== "production",
  isProd: process.env.NODE_ENV === "production",
  get adminSeedSecret() {
    return optional("ADMIN_SEED_SECRET");
  },

  // ── Better Auth (server-only, lazy) ───────────────────────────────────────
  get auth() {
    return {
      url: required("BETTER_AUTH_URL"),
      secret: required("BETTER_AUTH_SECRET"),
    };
  },

  // ── Database (server-only, lazy) ──────────────────────────────────────────
  get db() {
    return {
      url: required("DATABASE_URL"),
    };
  },

  // ── Cloudinary (VITE_ vars — safe on client + server + Node CLI) ──────────
  cloudinary: {
    cloudName: vite.CLOUDINARY_CLOUD_NAME as string,
    apiKey: vite.CLOUDINARY_API_KEY as string,
    folder: vite.CLOUDINARY_FOLDER as string,
    uploadPreset: vite.CLOUDINARY_UPLOAD_PRESET as string,
    maxFileSizeMb: Number(vite.MAX_FILE_SIZE),
  },

  // ── Mailer (server-only, lazy) ────────────────────────────────────────────
  get mail() {
    return {
      send: optional("MAILER_SEND", "false") === "true",
      host: optional("MAILER_HOST", "localhost") as string,
      port: Number(optional("MAILER_PORT", "1025")),
      auth: {
        user: optional("MAILER_AUTH_USERNAME"),
        pass: optional("MAILER_AUTH_PASSWORD"),
      },
      from: optional(
        "MAILER_EMAIL_DEFAULT_FROM",
        "Crownd <noreply@crownd.io>",
      ) as string,
      replyTo: optional("MAILER_EMAIL_DEFAULT_REPLY_TO"),
      templatesRoot: optional(
        "MAILER_TEMPLATES_VIEWS_ROOT",
        "./emails/templates",
      ) as string,
    };
  },
};
