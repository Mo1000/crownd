import type { EntityManager } from "@mikro-orm/core";
import { ProductionSafeSeeder } from "./ProductionSafeSeeder";
import { faker } from "@faker-js/faker";
import { auth } from "#/lib/auth";
import { User } from "../entities/user.entity";
import { Event } from "../entities/event.entity";
import { Category } from "../entities/category.entity";
import { Nominee } from "../entities/nominee.entity";
import {
  UserRoleEnum,
  OrganizerStatusEnum,
  VoteTypeEnum,
} from "#/enums/user.enum";
import { EventStatusEnum } from "#/enums/event.enum";
import process from "process";

export interface SeederConfig {
  userCount: number;
  eventCount: number;
  categoriesPerEvent: number;
  nomineesPerCategory: number;
  batchSize: number;
}

/**
 * Configurable seeder for Crownd database
 * Uses Better Auth for user creation and MikroORM for other entities
 */
export class CustomSeeder extends ProductionSafeSeeder {
  private config: SeederConfig = {
    userCount: 30,
    eventCount: 20,
    categoriesPerEvent: 5,
    nomineesPerCategory: 6,
    batchSize: 50,
  };

  constructor(config?: Partial<SeederConfig>) {
    super();
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }

  async run(em: EntityManager): Promise<void> {
    const startTime = new Date();
    console.log("\n🌱 Starting Crownd seeding...", startTime.toLocaleString());

    // Security check
    this.checkProductionSafety();

    console.log("📋 Seeder configuration:", this.config);

    try {
      // Step 1: Seed Users via Better Auth
      const users = await this.seedUsers(em);

      // Step 2: Seed Events
      await this.seedEvents(em, users);

      const endTime = new Date();
      const durationMs = endTime.getTime() - startTime.getTime();
      const durationSeconds = (durationMs / 1000).toFixed(2);

      console.log("\n✅ Seeding completed successfully!");
      console.log(`⏱️  Duration: ${durationSeconds}s (${durationMs}ms)`);
      process.exit(0);
    } catch (error) {
      console.error("\n❌ Seeding failed:", error);
      process.exit(1);
    }
  }

  /**
   * Seed users using Better Auth
   * Returns array of created user IDs
   */
  private async seedUsers(em: EntityManager): Promise<string[]> {
    console.log(`\n👥 Creating ${this.config.userCount} users...`);

    const createdUserIds: string[] = [];

    // Check if users already exist
    const existingCount = await em.count(User);
    if (existingCount > 5) {
      console.log(
        `⚠️  ${existingCount} users already exist. Fetching existing users...`
      );
      const existingUsers = await em.find(User, {}, { limit: 100 });
      return existingUsers.map((u) => u.id);
    }

    try {
      // Create Super Admin
      console.log("  🔐 Creating Super Admin...");
      const adminResult = await auth.api.signUpEmail({
        body: {
          email: "admin@crownd.io",
          password: "Admin123!@#",
          name: "Amos Ahounou",
        },
      });

      if (adminResult?.user?.id) {
        // Update user role to admin
        const adminUser = await em.findOne(User, { id: adminResult.user.id });
        if (adminUser) {
          adminUser.role = UserRoleEnum.ADMIN;
          adminUser.creditBalance = 10000;
          adminUser.emailVerified = true;
          await em.flush();
          createdUserIds.push(adminUser.id);
          console.log("  ✅ Super Admin created:", adminUser.email);
        }
      }

      // Create regular organizers
      console.log(`  📝 Creating ${this.config.userCount} organizers...`);

      for (let i = 0; i < this.config.userCount; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const email = faker.internet
          .email({ firstName, lastName })
          .toLowerCase();

        try {
          const result = await auth.api.signUpEmail({
            body: {
              email,
              password: "Password123!",
              name: `${firstName} ${lastName}`,
            },
          });

          if (result?.user?.id) {
            // Update user with additional data
            const user = await em.findOne(User, { id: result.user.id });
            if (user) {
              user.role = UserRoleEnum.ORGANIZER;
              user.creditBalance = faker.number.int({ min: 10, max: 100 });
              user.emailVerified = faker.datatype.boolean();

              // Randomly assign suspended status (~20% chance)
              if (faker.datatype.boolean(0.2)) {
                user.status = OrganizerStatusEnum.SUSPENDED;
                user.banned = true;
                user.banReason = faker.helpers.arrayElement([
                  "Violation des conditions d'utilisation",
                  "Comportement frauduleux détecté",
                  "Activité suspecte sur le compte",
                  "Non-respect des règles de la communauté",
                  "Tentative de manipulation des votes",
                ]);
                user.banExpires = faker.date.future({ years: 1 });
              }

              await em.flush();
              createdUserIds.push(user.id);
            }
          }

          if ((i + 1) % 10 === 0) {
            console.log(
              `    ✓ Created ${i + 1}/${this.config.userCount} organizers`
            );
          }
        } catch (error) {
          console.warn(`    ⚠️  Failed to create user ${email}:`, error);
          continue;
        }
      }

      console.log(
        `  ✅ Created ${createdUserIds.length} users (${createdUserIds.length - 1} organizers + 1 admin)`
      );
    } catch (error) {
      console.error("  ❌ User seeding error:", error);
      throw error;
    }

    return createdUserIds;
  }

  /**
   * Seed events with categories and nominees
   */
  private async seedEvents(
    em: EntityManager,
    userIds: string[]
  ): Promise<void> {
    console.log(`\n📅 Creating ${this.config.eventCount} events...`);

    if (userIds.length === 0) {
      throw new Error("No users found. Cannot seed events.");
    }

    // Get user entities
    const users = await em.find(User, { id: { $in: userIds } });

    let totalEventsCreated = 0;
    let totalCategoriesCreated = 0;
    let totalNomineesCreated = 0;

    const batchSize = this.config.batchSize;

    for (
      let batch = 0;
      batch < Math.ceil(this.config.eventCount / batchSize);
      batch++
    ) {
      const events: Event[] = [];
      const startIndex = batch * batchSize;
      const endIndex = Math.min(startIndex + batchSize, this.config.eventCount);

      for (let i = startIndex; i < endIndex; i++) {
        const organizer = faker.helpers.arrayElement(users);

        // Generate event dates
        const votingOpenAt = faker.date.between({
          from: new Date(),
          to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
        });

        const votingCloseAt = faker.date.between({
          from: votingOpenAt,
          to: new Date(votingOpenAt.getTime() + 60 * 24 * 60 * 60 * 1000), // +60 days from open
        });

        const ceremonyAt = faker.date.between({
          from: votingCloseAt,
          to: new Date(votingCloseAt.getTime() + 14 * 24 * 60 * 60 * 1000), // +14 days from close
        });

        // Create event
        const eventName =
          faker.helpers.arrayElement([
            "Bénin Music Awards",
            "Fashion Week Cotonou",
            "Togo Film Festival",
            "Miss West Africa",
            "Dance Competition",
            "Chef Awards",
            "Artist of the Year",
            "Beauty Pageant",
            "Talent Show",
            "Sports Awards",
          ]) + ` ${faker.date.future().getFullYear()}`;

        const uniqueId = faker.string.alphanumeric(6);

        const event = em.create(Event, {
          organizer,
          name: eventName,
          description: faker.lorem.paragraph(),
          slug: faker.helpers.slugify(`${eventName}-${uniqueId}`).toLowerCase(),
          logoUrl: faker.image.url(),
          bannerUrl: faker.image.url(),
          votingOpenAt,
          votingCloseAt,
          ceremonyAt,
          status: faker.helpers.arrayElement([
            EventStatusEnum.DRAFT,
            EventStatusEnum.ACTIVE,
            EventStatusEnum.CLOSED,
          ]),
          allowPublicResults: faker.datatype.boolean(),
          requireAccount: faker.datatype.boolean(),
          juryEnabled: faker.datatype.boolean(),
          juryWeight: faker.number.int({ min: 20, max: 80 }),
          creditsCost: faker.number.int({ min: 10, max: 25 }),
        });

        // Create categories for this event
        const categoryEmojis = ["🎵", "🎭", "👗", "🎬", "🏆", "⚽", "🎨", "📚"];
        const categoryNames = [
          "Best Artist",
          "Song of the Year",
          "Best Newcomer",
          "Best Album",
          "Best Video",
          "Best Performance",
          "Fan Favorite",
          "Lifetime Achievement",
        ];

        for (let c = 0; c < this.config.categoriesPerEvent; c++) {
          const category = em.create(Category, {
            event,
            name: categoryNames[c % categoryNames.length],
            description: faker.lorem.sentence(),
            emoji: categoryEmojis[c % categoryEmojis.length],
            isActive: true,
            order: c,
            voteType: faker.helpers.arrayElement([
              VoteTypeEnum.FREE,
              VoteTypeEnum.PAID,
            ]),
            pricePerVote: faker.number.int({ min: 100, max: 1000 }),
          });

          // Create nominees for this category
          for (let n = 0; n < this.config.nomineesPerCategory; n++) {
            const nominee = em.create(Nominee, {
              category,
              event,
              name: faker.person.fullName(),
              bio: faker.lorem.sentences(2),
              photoUrl: faker.image.avatar(),
              isActive: true,
            });

            totalNomineesCreated++;
          }

          totalCategoriesCreated++;
        }

        events.push(event);
      }

      // Persist batch
      await em.begin();
      try {
        await em.persistAndFlush(events);
        await em.commit();
        totalEventsCreated += events.length;
        console.log(
          `  ✓ Batch ${batch + 1}: ${events.length} events (${totalEventsCreated}/${this.config.eventCount})`
        );
      } catch (err) {
        await em.rollback();
        throw err;
      }

      em.clear(); // Clear entity manager to free memory
    }

    console.log(`  ✅ Created ${totalEventsCreated} events`);
    console.log(`  ✅ Created ${totalCategoriesCreated} categories`);
    console.log(`  ✅ Created ${totalNomineesCreated} nominees`);
  }
}
