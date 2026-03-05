import { CustomSeeder } from "./CustomSeeder";

/**
 * Example: Minimal seeder for quick testing
 * Uncomment and run with: bunx mikro-orm seeder:run --class=MinimalSeeder
 */
export class MinimalSeeder extends CustomSeeder {
	constructor() {
		super({
			userCount: 3, // 3 organizers + 1 admin = 4 total
			eventCount: 5,
			categoriesPerEvent: 3,
			nomineesPerCategory: 4,
			batchSize: 10,
		});
	}
}

/**
 * Example: Large dataset for staging environment
 * Uncomment and run with: bunx mikro-orm seeder:run --class=StagingSeeder
 */
export class StagingSeeder extends CustomSeeder {
	constructor() {
		super({
			userCount: 50, // 50 organizers + 1 admin = 51 total
			eventCount: 100,
			categoriesPerEvent: 8,
			nomineesPerCategory: 10,
			batchSize: 20,
		});
	}
}

/**
 * Example: Demo data for presentations
 * Uncomment and run with: bunx mikro-orm seeder:run --class=DemoSeeder
 */
export class DemoSeeder extends CustomSeeder {
	constructor() {
		super({
			userCount: 5, // 5 organizers + 1 admin = 6 total
			eventCount: 15,
			categoriesPerEvent: 6,
			nomineesPerCategory: 8,
			batchSize: 15,
		});
	}
}
