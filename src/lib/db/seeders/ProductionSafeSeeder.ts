import { Seeder } from "@mikro-orm/seeder";

/**
 * Base seeder class with production safety checks
 * Prevents accidental data seeding in production environments
 */
export class ProductionSafeSeeder extends Seeder {
	protected checkProductionSafety(): void {
		const nodeEnv = process.env.NODE_ENV;
		const isProduction = nodeEnv === "production";

		if (isProduction) {
			throw new Error(
				"🚨 SECURITY: Seeders are disabled in production environment. " +
					"This prevents accidental data seeding in live systems.",
			);
		}

		// Additional security: Check for production indicators in connection strings
		const productionIndicators = [
			process.env.DATABASE_URL?.toLowerCase().includes("prod"),
			process.env.DATABASE_URL?.toLowerCase().includes("production"),
			process.env.DATABASE_URL?.toLowerCase().includes("neon.tech"),
			process.env.CLIENT_URL?.toLowerCase().includes("crownd.io"),
		];

		if (productionIndicators.some((indicator) => indicator)) {
			throw new Error(
				"🚨 SECURITY: Production database detected. Seeders are blocked for safety.",
			);
		}

		console.log("✅ Environment check passed. Running in development mode.");
		console.log(`Environment: ${nodeEnv || "undefined"}`);
		console.log(`Database: ${process.env.DATABASE_URL?.split("@")[1] || "local"}`);
	}
}
