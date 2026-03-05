import type { EntityManager } from "@mikro-orm/core";
import { Seeder } from "@mikro-orm/seeder";
import { CustomSeeder } from "./CustomSeeder";

/**
 * Default database seeder
 * This is the entry point when running: mikro-orm seeder:run
 */
export class DatabaseSeeder extends Seeder {
	async run(em: EntityManager): Promise<void> {
		// Run the custom seeder with default configuration
		return this.call(em, [CustomSeeder]);
	}
}
