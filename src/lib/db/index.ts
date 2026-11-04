import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as authSchema from "./auth.schema";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

let client: postgres.Sql;

if (databaseUrl) {
	client = postgres(databaseUrl, {
		max: 10,
		idle_timeout: 20,
		connect_timeout: 10,
	});
} else {
	const host = process.env.DATABASE_HOST ?? "localhost";
	const port = Number(process.env.DATABASE_PORT ?? 5432);
	const database = process.env.DATABASE_NAME ?? "crownd";
	const username = process.env.DATABASE_USERNAME ?? "postgres";
	const password = process.env.DATABASE_PASSWORD ?? "";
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
		host,
		port,
		database,
		username,
		password,
		ssl,
		max: 10,
		idle_timeout: 20,
		connect_timeout: 10,
	});
}

export { client };

export const fullSchema = {
	...authSchema,
	...schema,
};

export const db = drizzle(client, { schema: fullSchema });

/** Shared query interface: a pool or the connection held by a transaction. */
export type DatabaseExecutor =
	| typeof db
	| Parameters<Parameters<typeof db.transaction>[0]>[0];

// Re-export all schema tables and relations
export * from "./auth.schema";
export * from "./schema";
