import {createTransport} from "nodemailer";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { env } from "#/lib/env";

const transporter = createTransport({
	host: env.mail.host,
	port: env.mail.port,
	secure: false,
	auth:
		env.mail.auth.user && env.mail.auth.pass
			? { user: env.mail.auth.user, pass: env.mail.auth.pass }
			: undefined,
});

/**
 * Load an HTML template and replace {{VARIABLE}} placeholders.
 */
async function loadTemplate(
	templateName: string,
	variables: Record<string, string>,
): Promise<string> {
	const filePath = resolve(env.mail.templatesRoot, `${templateName}.html`);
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
 * No-op when env.mail.send is false.
 */
export async function sendMail(options: SendMailOptions): Promise<void> {
	if (!env.mail.send) return;

	const html = await loadTemplate(options.template, options.variables);

	await transporter.sendMail({
		from: env.mail.from,
		replyTo: env.mail.replyTo,
		to: options.to,
		subject: options.subject,
		html,
	});
}
