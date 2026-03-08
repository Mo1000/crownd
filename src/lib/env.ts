/**
 * Typed environment configuration
 *
 * All env access should go through this file.
 * - VITE_* vars → import.meta.env (available on client + server)
 * - Other vars  → process.env (server-only)
 *
 * Server-only sections (auth, db, mail) use getters so they are lazily
 * evaluated — client-side code importing only env.cloudinary will not
 * trigger a missing-variable error for BETTER_AUTH_URL etc.
 */

function getEnvVar(key: string): string | undefined {
	// import.meta.env exists in Vite (client + SSR); undefined in plain Node (seeder, CLI tools)
	const metaValue = (import.meta as any)?.env?.[key] as string | undefined;
	return metaValue ?? process.env[key];
}

function required(key: string): string {
	const value = getEnvVar(key);
	if (!value) throw new Error(`Missing required environment variable: ${key}`);
	return value;
}

function optional(key: string, fallback?: string): string | undefined {
	return getEnvVar(key) ?? fallback;
}

export const env = {
	// ── App ────────────────────────────────────────────────────────────────────
	NODE_ENV: (optional("NODE_ENV", "development") as "development" | "production" | "test"),
	isDev: process.env.NODE_ENV !== "production",
	isProd: process.env.NODE_ENV === "production",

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

	// ── Cloudinary (VITE_ vars — safe on client + server) ────────────────────
	cloudinary: {
		cloudName: optional("VITE_CLOUDINARY_CLOUD_NAME", "") as string,
		apiKey: optional("VITE_CLOUDINARY_API_KEY", "") as string,
		folder: optional("VITE_CLOUDINARY_FOLDER", "crownd") as string,
		uploadPreset: optional("VITE_CLOUDINARY_UPLOAD_PRESET", "") as string,
		maxFileSizeMb: Number(optional("VITE_MAX_FILE_SIZE", "3")),
	},

	// ── Mailer (server-only, lazy) ────────────────────────────────────────────
	get mail() {
		return {
			/** Set to "true" to actually send emails */
			send: optional("MAILER_SEND", "false") === "true",
			host: optional("MAILER_HOST", "localhost") as string,
			port: Number(optional("MAILER_PORT", "1025")),
			auth: {
				user: optional("MAILER_AUTH_USERNAME"),
				pass: optional("MAILER_AUTH_PASSWORD"),
			},
			from: optional("MAILER_EMAIL_DEFAULT_FROM", "Crownd <noreply@crownd.io>") as string,
			replyTo: optional("MAILER_EMAIL_DEFAULT_REPLY_TO"),
			templatesRoot: optional("MAILER_TEMPLATES_VIEWS_ROOT", "./emails/templates") as string,
		};
	},
};
