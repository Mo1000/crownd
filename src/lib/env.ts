/**
 * Typed environment configuration
 *
 * All process.env access should go through this file.
 * Add new variables here when they are introduced in .env.
 */

function required(key: string): string {
	const value = process.env[key];
	if (!value) throw new Error(`Missing required environment variable: ${key}`);
	return value;
}

function optional(key: string, fallback?: string): string | undefined {
	return process.env[key] ?? fallback;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export const env = {
	// ── App ──────────────────────────────────────────────────────────────────
	NODE_ENV: (optional("NODE_ENV", "development") as "development" | "production" | "test"),
	isDev: process.env.NODE_ENV !== "production",
	isProd: process.env.NODE_ENV === "production",

	// ── Better Auth ───────────────────────────────────────────────────────────
	auth: {
		url: required("BETTER_AUTH_URL"),
		secret: required("BETTER_AUTH_SECRET"),
	},

	// ── Database ──────────────────────────────────────────────────────────────
	db: {
		url: required("DATABASE_URL"),
	},

	// ── Cloudinary ────────────────────────────────────────────────────────────
	cloudinary: {
		cloudName: optional("VITE_CLOUDINARY_CLOUD_NAME", "") as string,
		apiKey: optional("VITE_CLOUDINARY_API_KEY", "") as string,
		folder: optional("VITE_CLOUDINARY_FOLDER", "crownd") as string,
		uploadPreset: optional("VITE_CLOUDINARY_UPLOAD_PRESET", "") as string,
		maxFileSizeMb: Number(optional("VITE_MAX_FILE_SIZE", "3")),
	},

	// ── Mailer ────────────────────────────────────────────────────────────────
	mail: {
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
	},
} as const;
