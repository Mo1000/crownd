import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { existsSync } from "node:fs";
import postgres from "postgres";

config({
	path: existsSync(".env.local") ? ".env.local" : ".env",
	override: true,
});

let client;

if (process.env.DATABASE_URL) {
	client = postgres(process.env.DATABASE_URL, {
		max: 1,
		connect_timeout: 10,
	});
} else {
	const requiredDatabaseVariables = [
		"DATABASE_HOST",
		"DATABASE_PORT",
		"DATABASE_NAME",
		"DATABASE_USERNAME",
		"DATABASE_PASSWORD",
	];

	for (const variableName of requiredDatabaseVariables) {
		if (!process.env[variableName]) {
			throw new Error(`Missing required database variable: ${variableName}`);
		}
	}

	const databasePort = Number(process.env.DATABASE_PORT);
	if (!Number.isInteger(databasePort) || databasePort <= 0) {
		throw new Error("DATABASE_PORT must be a positive integer");
	}

	const ssl =
		process.env.DATABASE_SSL === "true"
			? {
					rejectUnauthorized: true,
					...(process.env.DATABASE_SSL_CA
						? { ca: process.env.DATABASE_SSL_CA.replaceAll("\\n", "\n") }
						: {}),
				}
			: false;

	client = postgres({
		host: process.env.DATABASE_HOST,
		port: databasePort,
		database: process.env.DATABASE_NAME,
		username: process.env.DATABASE_USERNAME,
		password: process.env.DATABASE_PASSWORD,
		ssl,
		max: 1,
		connect_timeout: 10,
	});
}

try {
	console.log("Applying database migrations...");
	await migrate(drizzle(client), { migrationsFolder: "drizzle" });
	console.log("Database migrations applied successfully.");
} catch (error) {
	console.error("Database migration failed:", error);
	process.exitCode = 1;
} finally {
	await client.end();
}

