import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const {
	MAILER_SEND,
	MAILER_HOST,
	MAILER_PORT,
	MAILER_AUTH_USERNAME,
	MAILER_AUTH_PASSWORD,
	MAILER_EMAIL_DEFAULT_FROM,
	MAILER_EMAIL_DEFAULT_REPLY_TO,
	MAILER_TEMPLATES_VIEWS_ROOT,
} = process.env;

const transporter = nodemailer.createTransport({
	host: MAILER_HOST || "localhost",
	port: Number(MAILER_PORT) || 1025,
	secure: false,
	auth:
		MAILER_AUTH_USERNAME && MAILER_AUTH_PASSWORD
			? { user: MAILER_AUTH_USERNAME, pass: MAILER_AUTH_PASSWORD }
			: undefined,
});

/**
 * Load an HTML template and replace {{VARIABLE}} placeholders.
 */
async function loadTemplate(
	templateName: string,
	variables: Record<string, string>,
): Promise<string> {
	const root = MAILER_TEMPLATES_VIEWS_ROOT || "./emails/templates";
	const filePath = resolve(root, `${templateName}.html`);
	let html = await readFile(filePath, "utf-8");

	for (const [key, value] of Object.entries(variables)) {
		html = html.replaceAll(`{{${key}}}`, value);
	}

	return html;
}

export interface SendMailOptions {
	to: string;
	subject: string;
	template: string;
	variables: Record<string, string>;
}

/**
 * Send a templated email.
 * When MAILER_SEND is not "true", the mail is skipped (silent in production if not configured).
 */
export async function sendMail(options: SendMailOptions): Promise<void> {
	if (MAILER_SEND !== "true") return;

	const html = await loadTemplate(options.template, options.variables);

	await transporter.sendMail({
		from: MAILER_EMAIL_DEFAULT_FROM || "Crownd <noreply@crownd.io>",
		replyTo: MAILER_EMAIL_DEFAULT_REPLY_TO,
		to: options.to,
		subject: options.subject,
		html,
	});
}
