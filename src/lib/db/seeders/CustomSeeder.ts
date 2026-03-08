import { faker } from "@faker-js/faker";
import type { EntityManager } from "@mikro-orm/core";
import process from "process";
import { Account } from "../entities/account.entity";
import { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import {
	ComplaintEntityTypeEnum,
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import { EventStatusEnum } from "#/enums/event.enum";
import { PlatformSettingsEnum } from "#/enums/settings.enum";
import {
	OrganizerStatusEnum,
	UserRoleEnum,
	VoteTypeEnum,
} from "#/enums/user.enum";
import { PaymentMethod, PaymentStatus } from "#/enums/vote.enum";
import { auth } from "#/lib/auth";
import { AuditLog } from "../entities/audit-log.entity";
import { Category } from "../entities/category.entity";
import { Complaint } from "../entities/complaint.entity";
import { CreditPack } from "../entities/credit-pack.entity";
import { CreditTransaction } from "../entities/credit-transaction.entity";
import { Event } from "../entities/event.entity";
import { Nominee } from "../entities/nominee.entity";
import { PlatformSetting } from "../entities/platform-setting.entity";
import { User } from "../entities/user.entity";
import { Vote } from "../entities/vote.entity";
import { VoteTransaction } from "../entities/vote-transaction.entity";
import { ProductionSafeSeeder } from "./ProductionSafeSeeder";

export interface SeederConfig {
	userCount: number;
	eventCount: number;
	categoriesPerEvent: number;
	nomineesPerCategory: number;
	batchSize: number;
	creditTransactionsPerUser: number;
	voteTransactionsPerEvent: number;
	freeVotesPerEvent: number;
	auditLogsCount: number;
	complaintsCount: number;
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
		creditTransactionsPerUser: 3,
		voteTransactionsPerEvent: 10,
		freeVotesPerEvent: 50,
		auditLogsCount: 100,
		complaintsCount: 25,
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
			const events = await this.seedEvents(em, users);

			// Step 3: Seed Credit Transactions (organizers buying/using credits)
			await this.seedCreditTransactions(em, users);

			// Step 4: Seed Vote Transactions and Votes (paid and free)
			await this.seedVotesAndTransactions(em, events);

			// Step 5: Seed Audit Logs
			await this.seedAuditLogs(em, users, events);

			// Step 6: Seed Complaints (signalements)
			await this.seedComplaints(em, events);

			// Step 7: Seed Platform Settings
			await this.seedPlatformSettings(em);

			// Step 8: Seed Credit Packs
			await this.seedCreditPacks(em);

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
				`⚠️  ${existingCount} users already exist. Fetching existing users...`,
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
				// Update user role to admin and activate account
				const adminUser = await em.findOne(User, { id: adminResult.user.id });
				const adminAccount = await em.findOne(Account, { accountId: adminResult.user.id });
				if (adminUser) {
					adminUser.role = UserRoleEnum.ADMIN;
					adminUser.creditBalance = 10000;
					adminUser.emailVerified = true;
					adminUser.status = OrganizerStatusEnum.ACTIVE;
				}
				if (adminAccount) {
					adminAccount.isActive = true;
				}
				await em.flush();
				if (adminUser) {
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
						// Update user with additional data and activate account (bypassing email flow)
						const user = await em.findOne(User, { id: result.user.id });
						const account = await em.findOne(Account, { accountId: result.user.id });
						if (user) {
							user.role = UserRoleEnum.ORGANIZER;
							user.creditBalance = faker.number.int({ min: 10, max: 100 });
							user.emailVerified = true;

							// Randomly assign suspended status (~20% chance), otherwise active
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
							} else {
								user.status = OrganizerStatusEnum.ACTIVE;
								if (account) account.isActive = true;
							}

							await em.flush();
							createdUserIds.push(user.id);
						}
					}

					if ((i + 1) % 10 === 0) {
						console.log(
							`    ✓ Created ${i + 1}/${this.config.userCount} organizers`,
						);
					}
				} catch (error) {
					console.warn(`    ⚠️  Failed to create user ${email}:`, error);
				}
			}

			console.log(
				`  ✅ Created ${createdUserIds.length} users (${createdUserIds.length - 1} organizers + 1 admin)`,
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
		userIds: string[],
	): Promise<Event[]> {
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
						em.create(Nominee, {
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
					`  ✓ Batch ${batch + 1}: ${events.length} events (${totalEventsCreated}/${this.config.eventCount})`,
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

		// Return all created events for use in other seeders
		return await em.find(Event, {});
	}

	/**
	 * Seed credit transactions for organizers
	 */
	private async seedCreditTransactions(
		em: EntityManager,
		userIds: string[],
	): Promise<void> {
		console.log(`\n💳 Creating credit transactions...`);

		const organizers = await em.find(User, {
			id: { $in: userIds },
			role: UserRoleEnum.ORGANIZER,
		});

		let totalCreditTransactions = 0;

		for (const organizer of organizers) {
			// Create 1-3 credit transactions per organizer
			const transactionCount = faker.number.int({
				min: 1,
				max: this.config.creditTransactionsPerUser,
			});

			for (let i = 0; i < transactionCount; i++) {
				const type = faker.helpers.arrayElement([
					CreditTransactionTypeEnum.PURCHASE,
					CreditTransactionTypeEnum.DEDUCTION,
					CreditTransactionTypeEnum.MANUAL,
				]);

				const creditCount = faker.number.int({ min: 10, max: 100 });
				// Price per credit: 100 FCFA
				const amount = creditCount * 100;

				em.create(CreditTransaction, {
					organizer,
					amount,
					creditCount,
					type,
					description: faker.helpers.arrayElement([
						"Achat de crédits",
						"Déduction pour création d'événement",
						"Ajout manuel par l'admin",
						"Bonus de bienvenue",
						"Remboursement",
					]),
					paymentRef:
						type === CreditTransactionTypeEnum.PURCHASE
							? `PAY-${faker.string.alphanumeric(10).toUpperCase()}`
							: undefined,
				});

				totalCreditTransactions++;
			}
		}

		await em.flush();
		console.log(`  ✅ Created ${totalCreditTransactions} credit transactions`);
	}

	/**
	 * Seed votes and vote transactions
	 */
	private async seedVotesAndTransactions(
		em: EntityManager,
		events: Event[],
	): Promise<void> {
		console.log(`\n🗳️  Creating votes and transactions...`);

		let totalVoteTransactions = 0;
		let totalVotes = 0;

		// Get categories with their events and nominees
		const categories = await em.find(Category, {
			event: { $in: events.map((e) => e.id) },
		});

		// Get nominees for these categories
		const nominees = await em.find(Nominee, {
			category: { $in: categories.map((c) => c.id) },
		});

		// Group nominees by category for easy access
		const nomineesByCategory = new Map<string, typeof nominees>();
		for (const nominee of nominees) {
			const catId = nominee.category.id;
			if (!nomineesByCategory.has(catId)) {
				nomineesByCategory.set(catId, []);
			}
			nomineesByCategory.get(catId)!.push(nominee);
		}

		// Create paid vote transactions for events with paid categories
		const paidCategories = categories.filter(
			(c) => c.voteType === VoteTypeEnum.PAID,
		);

		for (const category of paidCategories.slice(0, 10)) {
			// Limit to 10 categories with paid votes
			const categoryNominees = nomineesByCategory.get(category.id) || [];
			if (categoryNominees.length === 0) continue;

			const transactionCount = faker.number.int({
				min: 3,
				max: this.config.voteTransactionsPerEvent,
			});

			for (let i = 0; i < transactionCount; i++) {
				const nominee = faker.helpers.arrayElement(categoryNominees);
				const voteCount = faker.helpers.arrayElement([5, 10, 20, 50]);
				const unitPrice = category.pricePerVote || 100;
				const totalAmount = voteCount * unitPrice;
				const commissionRate = 0.1; // 10% commission
				const crowndCommission = Math.round(totalAmount * commissionRate);
				const netAmount = totalAmount - crowndCommission;

				const transaction = em.create(VoteTransaction, {
					event: category.event,
					nominee,
					category,
					voterEmail: faker.internet.email(),
					voterPhone: faker.datatype.boolean()
						? faker.phone.number()
						: undefined,
					voteCount,
					unitPrice,
					totalAmount,
					crowndCommission,
					netAmount,
					paymentMethod: faker.helpers.arrayElement([
						PaymentMethod.MTN,
						PaymentMethod.MOOV,
					]),
					paymentStatus: faker.helpers.arrayElement([
						PaymentStatus.CONFIRMED,
						PaymentStatus.CONFIRMED,
						PaymentStatus.CONFIRMED,
						PaymentStatus.PENDING,
					]),
					paymentRef: `PAY-${faker.string.alphanumeric(10).toUpperCase()}`,
				});

				// Create individual votes for this transaction
				for (let v = 0; v < voteCount; v++) {
					em.create(Vote, {
						nominee,
						category,
						event: category.event,
						voterEmail: transaction.voterEmail,
						voterPhone: transaction.voterPhone,
						voteCount: 1,
						isPaid: true,
						transaction,
						ipAddress: faker.internet.ip(),
						userAgent: faker.internet.userAgent(),
					});
					totalVotes++;
				}

				totalVoteTransactions++;
			}
		}

		// Create free votes for all events
		for (const event of events.slice(0, 5)) {
			// Only for first 5 events
			const eventCategories = categories.filter((c) => c.event.id === event.id);
			const freeCategories = eventCategories.filter(
				(c) => c.voteType === VoteTypeEnum.FREE,
			);

			if (freeCategories.length === 0) continue;

			for (let i = 0; i < this.config.freeVotesPerEvent; i++) {
				const category = faker.helpers.arrayElement(freeCategories);
				const categoryNominees = nomineesByCategory.get(category.id) || [];
				if (categoryNominees.length === 0) continue;

				const nominee = faker.helpers.arrayElement(categoryNominees);

				em.create(Vote, {
					nominee,
					category,
					event,
					voterEmail: faker.internet.email(),
					voterPhone: faker.datatype.boolean()
						? faker.phone.number()
						: undefined,
					voteCount: 1,
					isPaid: false,
					ipAddress: faker.internet.ip(),
					userAgent: faker.internet.userAgent(),
				});

				totalVotes++;
			}
		}

		await em.flush();
		console.log(
			`  ✅ Created ${totalVoteTransactions} vote transactions (paid)`,
		);
		console.log(`  ✅ Created ${totalVotes} votes (paid + free)`);
	}

	/**
	 * Seed audit logs
	 */
	private async seedAuditLogs(
		em: EntityManager,
		userIds: string[],
		events: Event[],
	): Promise<void> {
		console.log(`\n📋 Creating audit logs...`);

		const users = await em.find(User, { id: { $in: userIds } });
		const admin = users.find((u) => u.role === UserRoleEnum.ADMIN);
		const organizers = users.filter((u) => u.role === UserRoleEnum.ORGANIZER);

		const auditActions = [
			{ action: AuditActionEnum.CREATE, entity: AuditEntityEnum.EVENT },
			{ action: AuditActionEnum.UPDATE, entity: AuditEntityEnum.EVENT },
			{ action: AuditActionEnum.CREATE, entity: AuditEntityEnum.CATEGORY },
			{ action: AuditActionEnum.CREATE, entity: AuditEntityEnum.NOMINEE },
			{ action: AuditActionEnum.LOGIN, entity: AuditEntityEnum.USER },
			{ action: AuditActionEnum.LOGOUT, entity: AuditEntityEnum.USER },
			{
				action: AuditActionEnum.PAYMENT,
				entity: AuditEntityEnum.VOTE_TRANSACTION,
			},
			{
				action: AuditActionEnum.PAYMENT,
				entity: AuditEntityEnum.CREDIT_TRANSACTION,
			},
			{ action: AuditActionEnum.SUSPEND, entity: AuditEntityEnum.ORGANIZER },
			{ action: AuditActionEnum.ACTIVATE, entity: AuditEntityEnum.ORGANIZER },
			{ action: AuditActionEnum.APPROVE, entity: AuditEntityEnum.EVENT },
			{ action: AuditActionEnum.EXPORT, entity: AuditEntityEnum.EVENT },
		];

		const descriptions: Record<string, string[]> = {
			[AuditActionEnum.CREATE]: [
				"Événement créé",
				"Catégorie ajoutée",
				"Nommé ajouté",
				"Transaction créée",
			],
			[AuditActionEnum.UPDATE]: [
				"Événement modifié",
				"Paramètres mis à jour",
				"Statut changé",
			],
			[AuditActionEnum.LOGIN]: ["Connexion réussie", "Nouvelle session"],
			[AuditActionEnum.LOGOUT]: ["Déconnexion", "Session terminée"],
			[AuditActionEnum.PAYMENT]: [
				"Paiement confirmé",
				"Transaction approuvée",
				"Achat de crédits",
			],
			[AuditActionEnum.SUSPEND]: [
				"Organisateur suspendu",
				"Compte désactivé temporairement",
			],
			[AuditActionEnum.ACTIVATE]: ["Organisateur réactivé", "Compte restauré"],
			[AuditActionEnum.APPROVE]: [
				"Événement approuvé",
				"Publication autorisée",
			],
			[AuditActionEnum.EXPORT]: ["Rapport exporté", "Données téléchargées"],
		};

		for (let i = 0; i < this.config.auditLogsCount; i++) {
			const auditConfig = faker.helpers.arrayElement(auditActions);
			const user = faker.helpers.arrayElement(
				admin ? [admin, ...organizers] : organizers,
			);
			const event =
				events.length > 0 ? faker.helpers.arrayElement(events) : undefined;

			const description = faker.helpers.arrayElement(
				descriptions[auditConfig.action] || ["Action effectuée"],
			);

			em.create(AuditLog, {
				user,
				action: auditConfig.action,
				entityType: auditConfig.entity,
				entityId: event?.id || user.id,
				description,
				oldValues:
					auditConfig.action === AuditActionEnum.UPDATE
						? JSON.stringify({
								name: "Ancienne valeur",
								status: "draft",
							})
						: undefined,
				newValues:
					auditConfig.action === AuditActionEnum.UPDATE
						? JSON.stringify({
								name: "Nouvelle valeur",
								status: "active",
							})
						: undefined,
				ipAddress: faker.internet.ip(),
				userAgent: faker.internet.userAgent(),
			});
		}

		await em.flush();
		console.log(`  ✅ Created ${this.config.auditLogsCount} audit logs`);
	}

	/**
	 * Seed complaints (signalements)
	 */
	private async seedComplaints(
		em: EntityManager,
		events: Event[],
	): Promise<void> {
		console.log(`\n🚩 Creating ${this.config.complaintsCount} complaints...`);

		const existing = await em.count(Complaint);
		if (existing > 0) {
			console.log(`  ⚠️  ${existing} complaints already exist. Skipping.`);
			return;
		}

		const complaintDescriptions: Record<string, string[]> = {
			[ComplaintTypeEnum.FRAUD]: [
				"Des votes ont été achetés en masse de manière suspecte sur ce nommé.",
				"Je suspecte une manipulation des votes, des centaines de votes en quelques minutes.",
				"Un bot semble voter automatiquement pour ce candidat.",
				"Des doublons d'email ont été utilisés pour gonfler les votes.",
			],
			[ComplaintTypeEnum.INAPPROPRIATE]: [
				"La photo de ce nommé est inappropriée et ne respecte pas les règles.",
				"La description contient du contenu offensant et irrespectueux.",
				"Le nom de l'événement est trompeur et induit les votants en erreur.",
				"Ce contenu est discriminatoire et devrait être retiré.",
			],
			[ComplaintTypeEnum.TECHNICAL]: [
				"Je n'arrive pas à voter, le bouton ne répond pas.",
				"Le paiement a été débité mais les votes ne sont pas enregistrés.",
				"La page se bloque après avoir sélectionné un pack de votes.",
				"Je reçois une erreur 500 en essayant de confirmer mon vote.",
			],
			[ComplaintTypeEnum.OTHER]: [
				"Les règles de participation ne sont pas claires.",
				"Je n'ai pas reçu de confirmation par email après mon vote.",
				"L'événement semble être fermé avant la date annoncée.",
				"Les résultats affichés ne correspondent pas à ce que j'attendais.",
			],
		};

		const statuses = [
			ComplaintStatusEnum.PENDING,
			ComplaintStatusEnum.PENDING,
			ComplaintStatusEnum.PENDING,
			ComplaintStatusEnum.REVIEWED,
			ComplaintStatusEnum.RESOLVED,
			ComplaintStatusEnum.DISMISSED,
		];

		const entityTypes = [
			ComplaintEntityTypeEnum.EVENT,
			ComplaintEntityTypeEnum.NOMINEE,
			ComplaintEntityTypeEnum.VOTE,
			ComplaintEntityTypeEnum.OTHER,
		];

		for (let i = 0; i < this.config.complaintsCount; i++) {
			const type = faker.helpers.arrayElement(Object.values(ComplaintTypeEnum));
			const status = faker.helpers.arrayElement(statuses);
			const entityType = faker.helpers.arrayElement(entityTypes);
			const event =
				events.length > 0 ? faker.helpers.arrayElement(events) : undefined;
			const isResolved =
				status === ComplaintStatusEnum.RESOLVED ||
				status === ComplaintStatusEnum.DISMISSED;

			em.create(Complaint, {
				reporterEmail: faker.internet.email(),
				reporterName: faker.datatype.boolean(0.7)
					? faker.person.fullName()
					: undefined,
				type,
				status,
				entityType,
				entityId: event?.id,
				event:
					entityType === ComplaintEntityTypeEnum.EVENT ? event : undefined,
				description: faker.helpers.arrayElement(
					complaintDescriptions[type] || ["Signalement sans description."],
				),
				adminNote:
					isResolved
						? faker.helpers.arrayElement([
								"Vérifié et traité. Aucune irrégularité constatée.",
								"Contenu supprimé conformément à nos règles.",
								"Signalement infondé après investigation.",
								"Problème technique corrigé. Votes restaurés.",
								"L'organisateur a été contacté et a rectifié le problème.",
							])
						: undefined,
				resolvedAt: isResolved ? faker.date.recent({ days: 30 }) : undefined,
				ipAddress: faker.internet.ip(),
			});
		}

		await em.flush();
		console.log(`  ✅ Created ${this.config.complaintsCount} complaints`);
	}

	/**
	 * Seed platform settings with defaults
	 */
	private async seedPlatformSettings(em: EntityManager): Promise<void> {
		console.log(`\n⚙️  Seeding platform settings...`);

		const existing = await em.count(PlatformSetting);
		if (existing > 0) {
			console.log(`  ⚠️  ${existing} settings already exist. Skipping.`);
			return;
		}

		const defaults = [
			{ key: PlatformSettingsEnum.commission_rate, value: "10", label: "Taux de commission (%)", description: "Pourcentage prélevé sur chaque transaction de vote payant", valueType: "number" as const },
			{ key: PlatformSettingsEnum.credit_price, value: "100", label: "Prix par crédit (FCFA)", description: "Montant en FCFA pour acheter 1 crédit", valueType: "number" as const },
			{ key: PlatformSettingsEnum.min_credit_pack, value: "50", label: "Pack minimum (crédits)", description: "Nombre minimum de crédits par achat", valueType: "number" as const },
			{ key: PlatformSettingsEnum.low_credit_alert_threshold, value: "15", label: "Seuil d'alerte crédit bas", description: "Notifier l'organisateur quand son solde passe sous ce seuil", valueType: "number" as const },
			{ key: PlatformSettingsEnum.support_email, value: "support@crownd.io", label: "Email de support", description: "Email de contact affiché aux utilisateurs", valueType: "string" as const },
			{ key: PlatformSettingsEnum.platform_name, value: "Crownd", label: "Nom de la plateforme", description: "Nom officiel de la plateforme", valueType: "string" as const,isDisabled:true  },
			{ key: PlatformSettingsEnum.max_events_per_organizer, value: "0", label: "Événements max par organisateur", description: "0 = illimité (limité uniquement par les crédits)", valueType: "number" as const },
			{ key: PlatformSettingsEnum.vote_rate_limit_per_minute, value: "30", label: "Limite de votes par minute (par IP)", description: "Nombre maximum de votes acceptés par IP par minute (anti-fraude)", valueType: "number" as const },
			{ key: PlatformSettingsEnum.event_cost_base, value: "10", label: "Création d'événement (base)", description: "Crédits déduits à chaque création d'événement", valueType: "number" as const },
			{ key: PlatformSettingsEnum.event_cost_paid_votes, value: "5", label: "Votes payants activés", description: "Crédits supplémentaires si les votes payants sont activés", valueType: "number" as const },
			{ key: PlatformSettingsEnum.event_cost_jury, value: "3", label: "Système jury activé", description: "Crédits supplémentaires si le système jury est activé", valueType: "number" as const },
			{ key: PlatformSettingsEnum.event_cost_custom_page, value: "2", label: "Page personnalisée (logo/couleurs)", description: "Crédits supplémentaires pour une page personnalisée", valueType: "number" as const },
			{ key: PlatformSettingsEnum.event_cost_export, value: "2", label: "Export résultats (Excel/CSV)", description: "Crédits supplémentaires pour l'export des résultats", valueType: "number" as const },
		];

		for (const setting of defaults) {
      //@ts-ignore
			em.persist(em.create(PlatformSetting, setting));
		}

		await em.flush();
		console.log(`  ✅ Created ${defaults.length} platform settings`);
	}

	/**
	 * Seed credit packs
	 */
	private async seedCreditPacks(em: EntityManager): Promise<void> {
		console.log(`\n📦 Seeding credit packs...`);

		const existing = await em.count(CreditPack);
		if (existing > 0) {
			console.log(`  ⚠️  ${existing} credit packs already exist. Skipping.`);
			return;
		}

		const packs = [
			{ name: "Starter", creditCount: 50, price: 5000, isActive: true, order: 0 },
			{ name: "Standard", creditCount: 120, price: 10000, isActive: true, order: 1 },
			{ name: "Premium", creditCount: 300, price: 22000, isActive: true, order: 2 },
			{ name: "Enterprise", creditCount: 700, price: 45000, isActive: true, order: 3 },
		];

		for (const pack of packs) {
			em.persist(em.create(CreditPack, pack));
		}

		await em.flush();
		console.log(`  ✅ Created ${packs.length} credit packs`);
	}
}
