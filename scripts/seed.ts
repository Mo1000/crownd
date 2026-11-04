import { existsSync } from "node:fs";
import { config } from "dotenv";

config({
	path: existsSync(".env.local") ? ".env.local" : ".env",
	override: true,
});

// Disable outgoing mail during seed execution
process.env.MAILER_SEND = "false";

import { faker } from "@faker-js/faker";
import { count, eq } from "drizzle-orm";
import { DEFAULT_EVENT_SETTINGS } from "../src/constants/event/event";
import { CreditTransactionTypeEnum } from "../src/enums/credit.enum";
import { EventStatusEnum } from "../src/enums/event.enum";
import { PlatformSettingsEnum } from "../src/enums/settings.enum";
import {
	OrganizerStatusEnum,
	UserRoleEnum,
	VoteTypeEnum,
} from "../src/enums/user.enum";
import { PaymentMethod, PaymentStatus } from "../src/enums/vote.enum";
import { auth } from "../src/lib/auth";
import {
	categories,
	client,
	creditPacks,
	creditTransactions,
	db,
	events,
	nominees,
	platformSettings,
	users,
	votes,
	voteTransactions,
} from "../src/lib/db";

const DEFAULT_CREDIT_PACKS = [
	{ name: "Starter", creditCount: 50, price: 5000, order: 0 },
	{ name: "Standard", creditCount: 120, price: 10000, order: 1 },
	{ name: "Premium", creditCount: 300, price: 22000, order: 2 },
	{ name: "Enterprise", creditCount: 700, price: 45000, order: 3 },
];

/**
 * Helper to create a user with Better Auth or update their attributes if existing.
 */
async function getOrCreateUser(userData: {
	email: string;
	name: string;
	password?: string;
	role: UserRoleEnum;
	creditBalance: number;
}) {
	const normalizedEmail = userData.email.toLowerCase().trim();
	let existing = await db.query.users.findFirst({
		where: eq(users.email, normalizedEmail),
	});

	if (!existing) {
		console.log(
			`  ➕ Creating user: ${userData.name} (${normalizedEmail}) [${userData.role}]`,
		);
		try {
			await auth.api.signUpEmail({
				body: {
					name: userData.name,
					email: normalizedEmail,
					password: userData.password || "Password123!",
				},
			});
		} catch (err: any) {
			console.warn(`    ⚠️ SignUp notice for ${normalizedEmail}:`, err?.message);
		}

		existing = await db.query.users.findFirst({
			where: eq(users.email, normalizedEmail),
		});
	} else {
		console.log(
			`  ℹ️  User already exists: ${normalizedEmail} (updating role & credits)`,
		);
	}

	if (existing) {
		await db
			.update(users)
			.set({
				role: userData.role,
				status: OrganizerStatusEnum.ACTIVE,
				emailVerified: true,
				creditBalance: userData.creditBalance,
			})
			.where(eq(users.id, existing.id));

		return await db.query.users.findFirst({
			where: eq(users.id, existing.id),
		});
	}

	return existing;
}

async function seed() {
	console.log("🌱 [Crownd Seeder] Starting database seeding...\n");

	// ─── 1. Platform Settings ──────────────────────────────────────────────────
	console.log("⚙️  1. Seeding Platform Settings...");
	for (const setting of DEFAULT_EVENT_SETTINGS) {
		const existing = await db.query.platformSettings.findFirst({
			where: eq(platformSettings.key, setting.key as PlatformSettingsEnum),
		});
		if (!existing) {
			await db.insert(platformSettings).values({
				key: setting.key as PlatformSettingsEnum,
				value: setting.value,
				label: setting.label,
				description: setting.description,
				valueType: setting.valueType ?? "string",
				isDisabled: setting.isDisabled ?? false,
			});
			console.log(`  ✓ Setting created: ${setting.key} = ${setting.value}`);
		}
	}

	// ─── 2. Credit Packs ───────────────────────────────────────────────────────
	console.log("\n💳 2. Seeding Credit Packs...");
	const existingPacks = await db.select({ count: count() }).from(creditPacks);
	if ((existingPacks[0]?.count ?? 0) === 0) {
		for (const pack of DEFAULT_CREDIT_PACKS) {
			await db.insert(creditPacks).values({
				name: pack.name,
				creditCount: pack.creditCount,
				price: pack.price,
				order: pack.order,
				isActive: true,
			});
			console.log(
				`  ✓ Credit pack created: ${pack.name} (${pack.creditCount} credits - ${pack.price} FCFA)`,
			);
		}
	} else {
		console.log("  ℹ️  Credit packs already present.");
	}

	// ─── 3. Users: Admin & Organizers ──────────────────────────────────────────
	console.log("\n👥 3. Seeding Users (Admin & Organizers)...");

	// Super Admin
	const admin = await getOrCreateUser({
		name: "Amos Ahounou",
		email: "admin@crownd.io",
		password: "Admin123!@#",
		role: UserRoleEnum.ADMIN,
		creditBalance: 10000,
	});

	// Default main organizers
	const organizer1 = await getOrCreateUser({
		name: "Marc Dossou",
		email: "organizer@crownd.io",
		password: "Password123!",
		role: UserRoleEnum.ORGANIZER,
		creditBalance: 500,
	});

	const organizer2 = await getOrCreateUser({
		name: "Fatou Diop",
		email: "fatou.diop@crownd.io",
		password: "Password123!",
		role: UserRoleEnum.ORGANIZER,
		creditBalance: 350,
	});

	const organizer3 = await getOrCreateUser({
		name: "Kofi Mensah",
		email: "kofi.mensah@crownd.io",
		password: "Password123!",
		role: UserRoleEnum.ORGANIZER,
		creditBalance: 250,
	});

	const allOrganizers = [organizer1, organizer2, organizer3].filter(
		Boolean,
	) as NonNullable<typeof organizer1>[];

	if (allOrganizers.length === 0) {
		throw new Error("❌ Failed to create organizers. Aborting.");
	}

	// ─── 4. Initial Credit Transactions for Organizers ─────────────────────────
	console.log("\n💰 4. Seeding Organizer Credit Transactions...");
	for (const org of allOrganizers) {
		const existingTx = await db.query.creditTransactions.findFirst({
			where: eq(creditTransactions.organizerId, org.id),
		});
		if (!existingTx) {
			await db.insert(creditTransactions).values({
				organizerId: org.id,
				amount: 10000,
				creditCount: 120,
				type: CreditTransactionTypeEnum.PURCHASE,
				description: "Achat initial Pack Standard (120 crédits)",
				paymentRef: `PAY-${faker.string.alphanumeric(10).toUpperCase()}`,
			});
			console.log(`  ✓ Initial purchase transaction recorded for ${org.name}`);
		}
	}

	// ─── 5. Events, Categories, and Nominees ───────────────────────────────────
	console.log("\n🎉 5. Seeding Events, Categories, and Nominees...");

	const seedEventsData = [
		{
			organizer: allOrganizers[0],
			name: "Bénin Music Awards 2026",
			slug: "benin-music-awards-2026",
			description:
				"La plus grande célébration de la musique et des talents béninois. Récompenses des meilleurs artistes, clips et révélations de l'année.",
			emoji: "🎵",
			location: "Palais des Congrès, Cotonou",
			status: EventStatusEnum.ACTIVE,
			daysOpenAgo: 5,
			daysCloseIn: 25,
			customColors: { primary: "#1A6BFF", accent: "#4FB8B2" },
			allowPublicResults: true,
			requireAccount: false,
			juryEnabled: true,
			juryWeight: 40,
			creditsCost: 10,
			categories: [
				{
					name: "Meilleur Artiste Masculin",
					emoji: "🎤",
					voteType: VoteTypeEnum.FREE,
					pricePerVote: 0,
					nominees: [
						{
							name: "Axel Merryl",
							bio: "Artiste chanteur, humoriste et créateur de contenu aux millions de vues.",
						},
						{
							name: "Vano Baby",
							bio: "Le Sorcier Vivant du rap béninois, auteur de multiples classiques.",
						},
						{
							name: "Fanicko",
							bio: "Pionnier de l'afropop béninoise au rayonnement international.",
						},
						{
							name: "Togbè Yéton",
							bio: "Rappeur masqué au flow authentique et percutant de la rue.",
						},
					],
				},
				{
					name: "Meilleure Artiste Féminine",
					emoji: "👑",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 100,
					nominees: [
						{
							name: "Sessimè",
							bio: "La diva flamboyante de la musique afro-pop et traditionnelle.",
						},
						{
							name: "Zeynab Habib",
							bio: "Voix emblématique et ambassadrice de la culture musicale béninoise.",
						},
						{
							name: "Queen Fumi",
							bio: "Nouvelle étoile montante de la soul urbaine et du RnB africain.",
						},
						{
							name: "Faty",
							bio: "Chanteuse et compositrice aux mélodies afro-folk vibrantes.",
						},
					],
				},
				{
					name: "Révélation de l'Année",
					emoji: "⭐",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 150,
					nominees: [
						{
							name: "Crisba",
							bio: "Jeune prodige de la trap et de l'afro-street béninois.",
						},
						{
							name: "Karmelytha",
							bio: "Révélation pop urbaine aux refrains dansants et viraux.",
						},
						{
							name: "First King",
							bio: "Auteur et freestyler talentueux plébiscité par la jeunesse.",
						},
						{
							name: "Nikanor Junior",
							bio: "Prometteur chanteur d'afro-rumba et mélodies d'amour.",
						},
					],
				},
			],
		},
		{
			organizer: allOrganizers[0],
			name: "Miss West Africa Bénin 2026",
			slug: "miss-west-africa-benin-2026",
			description:
				"Concours officiel d'élégance, de leadership et de valorisation du patrimoine culturel béninois pour l'élection de la représentante nationale.",
			emoji: "👑",
			location: "Golden Tulip Le Diplomate, Cotonou",
			status: EventStatusEnum.ACTIVE,
			daysOpenAgo: 10,
			daysCloseIn: 12,
			customColors: { primary: "#E11D48", accent: "#F59E0B" },
			allowPublicResults: false,
			requireAccount: false,
			juryEnabled: true,
			juryWeight: 50,
			creditsCost: 10,
			categories: [
				{
					name: "Miss Élégance & Leadership",
					emoji: "💃",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 200,
					nominees: [
						{
							name: "Amina Kpoton",
							bio: "Candidate 01 — Étudiante en relations internationales, promotrice de l'artisanat.",
						},
						{
							name: "Gloria Tossou",
							bio: "Candidate 02 — Mannequin professionnel et fondatrice d'une ONG pour l'enfance.",
						},
						{
							name: "Bernice Houndété",
							bio: "Candidate 03 — Ingénieure agro-alimentaire et militante écologique.",
						},
						{
							name: "Priscille Alapini",
							bio: "Candidate 04 — Juriste en droit des affaires et oratrice passionnée.",
						},
					],
				},
				{
					name: "Prix Spécial du Public",
					emoji: "💖",
					voteType: VoteTypeEnum.FREE,
					pricePerVote: 0,
					nominees: [
						{ name: "Amina Kpoton", bio: "Candidate No 01" },
						{ name: "Gloria Tossou", bio: "Candidate No 02" },
						{ name: "Bernice Houndété", bio: "Candidate No 03" },
						{ name: "Priscille Alapini", bio: "Candidate No 04" },
					],
				},
			],
		},
		{
			organizer: allOrganizers[1],
			name: "Cotonou Comedy Festival 2026",
			slug: "cotonou-comedy-festival-2026",
			description:
				"Le rendez-vous incontournable du rire en Afrique de l'Ouest. Votez pour vos humoristes et créateurs de sketchs préférés.",
			emoji: "🎭",
			location: "Canal Olympia Wologuèdè, Cotonou",
			status: EventStatusEnum.ACTIVE,
			daysOpenAgo: 3,
			daysCloseIn: 18,
			customColors: { primary: "#F97316", accent: "#3B82F6" },
			allowPublicResults: true,
			requireAccount: false,
			juryEnabled: false,
			juryWeight: 0,
			creditsCost: 10,
			categories: [
				{
					name: "Meilleur Humoriste Stand-up",
					emoji: "🎤",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 100,
					nominees: [
						{
							name: "Elifaz",
							bio: "Satiriste de génie, observations truculentes de la vie urbaine.",
						},
						{
							name: "Pélébé",
							bio: "Le phénomène d'imitation et de sketchs viraux sur TikTok.",
						},
						{
							name: "Kromozom",
							bio: "One-man show explosif et improvisations mémorables.",
						},
						{
							name: "Fidèle Gbégnon",
							bio: "Maître du conte contemporain et du rire populaire.",
						},
					],
				},
				{
					name: "Créateur de Contenu Humour Web",
					emoji: "📱",
					voteType: VoteTypeEnum.FREE,
					pricePerVote: 0,
					nominees: [
						{
							name: "Koffi Comédie",
							bio: "Vidéos comiques courtes et situations de couple hilarantes.",
						},
						{
							name: "Les Frères Z",
							bio: "Duo de comédie absurde et parodies de l'actualité.",
						},
						{
							name: "Mamy Show",
							bio: "Personnage de grand-mère moderne adorée des internautes.",
						},
					],
				},
			],
		},
		{
			organizer: allOrganizers[2],
			name: "Togo Hip Hop & Urban Awards",
			slug: "togo-hip-hop-urban-awards",
			description:
				"Les récompenses ultimes récompensant l'excellence de la culture urbaine, du rap et du hip-hop togolais.",
			emoji: "🏆",
			location: "Hôtel 2 Février, Lomé",
			status: EventStatusEnum.ACTIVE,
			daysOpenAgo: 8,
			daysCloseIn: 22,
			customColors: { primary: "#10B981", accent: "#6366F1" },
			allowPublicResults: true,
			requireAccount: false,
			juryEnabled: true,
			juryWeight: 30,
			creditsCost: 10,
			categories: [
				{
					name: "Meilleur Artiste Hip Hop Togo",
					emoji: "🎧",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 150,
					nominees: [
						{
							name: "Mic Flammez",
							bio: "Légende du rap togolais et flow impitoyable.",
						},
						{
							name: "Ghettovi",
							bio: "Artiste phénomène de Lomé, hymnes de rue et punchlines cultes.",
						},
						{
							name: "Santrinos Raphaël",
							bio: "Chanteur de charme, voix mélodieuse et succès continentaux.",
						},
						{
							name: "Conii Gangster",
							bio: "Rappeur hardcore et icône de la nouvelle vague underground.",
						},
					],
				},
				{
					name: "Meilleur Beatmaker & Producteur",
					emoji: "🎹",
					voteType: VoteTypeEnum.FREE,
					pricePerVote: 0,
					nominees: [
						{
							name: "Iva Beat",
							bio: "Architecte sonore derrière plus de 30 hits urbains.",
						},
						{
							name: "Master Just",
							bio: "Pionnier de l'afro-électro et arrangements de prestige.",
						},
						{
							name: "DJ Moh",
							bio: "Producteur innovant mêlant sonorités traditionnelles et drill.",
						},
					],
				},
			],
		},
		{
			organizer: allOrganizers[1],
			name: "African Tech & Startup Trophy 2026",
			slug: "african-tech-startup-trophy-2026",
			description:
				"Célébrer les startups les plus innovantes et impactantes d'Afrique de l'Ouest dans la fintech, l'edtech et l'agritech.",
			emoji: "🚀",
			location: "Sèmè City, Ouidah",
			status: EventStatusEnum.DRAFT,
			daysOpenAgo: -10, // opens in 10 days
			daysCloseIn: 40,
			customColors: { primary: "#0EA5E9", accent: "#8B5CF6" },
			allowPublicResults: false,
			requireAccount: true,
			juryEnabled: true,
			juryWeight: 60,
			creditsCost: 10,
			categories: [
				{
					name: "Startup Fintech de l'Année",
					emoji: "💳",
					voteType: VoteTypeEnum.FREE,
					pricePerVote: 0,
					nominees: [
						{
							name: "FedaPay",
							bio: "Plateforme pionnière d'agrégation de paiement en ligne en Afrique de l'Ouest.",
						},
						{
							name: "KKiaPay",
							bio: "Solution sécurisée d'encaissement digital pour commerçants et développeurs.",
						},
						{
							name: "FeexPay",
							bio: "Passerelle de paiement mobile money rapide et universelle.",
						},
					],
				},
			],
		},
		{
			organizer: allOrganizers[2],
			name: "Lomé Fashion Week Awards 2025",
			slug: "lome-fashion-week-awards-2025",
			description:
				"Édition clôturée récompensant les meilleurs designers, mannequins et créateurs de mode ouest-africaine.",
			emoji: "👗",
			location: "Centre des Congrès, Lomé",
			status: EventStatusEnum.CLOSED,
			daysOpenAgo: 45,
			daysCloseIn: -5, // closed 5 days ago
			customColors: { primary: "#8B5CF6", accent: "#EC4899" },
			allowPublicResults: true,
			requireAccount: false,
			juryEnabled: true,
			juryWeight: 50,
			creditsCost: 10,
			categories: [
				{
					name: "Meilleur Créateur Haute Couture",
					emoji: "✨",
					voteType: VoteTypeEnum.PAID,
					pricePerVote: 200,
					nominees: [
						{
							name: "Jacques Logoh",
							bio: "Promoteur et styliste togolais de prestige international.",
						},
						{
							name: "Desmo Design",
							bio: "L'élégance contemporaine associant pagne tissé et soieries.",
						},
						{
							name: "Katy Créations",
							bio: "Haute couture féminine alliant tradition et coupes modernes.",
						},
					],
				},
			],
		},
	];

	for (const eventData of seedEventsData) {
		const existingEvent = await db.query.events.findFirst({
			where: eq(events.slug, eventData.slug),
		});

		const now = Date.now();
		const votingOpenAt = new Date(
			now - eventData.daysOpenAgo * 24 * 60 * 60 * 1000,
		);
		const votingCloseAt = new Date(
			now + eventData.daysCloseIn * 24 * 60 * 60 * 1000,
		);
		const ceremonyAt = new Date(
			votingCloseAt.getTime() + 7 * 24 * 60 * 60 * 1000,
		);

		// Use https://picsum.photos for realistic image URLs
		const logoUrl = `https://picsum.photos/seed/${eventData.slug}-logo/400/400`;
		const bannerUrl = `https://picsum.photos/seed/${eventData.slug}-banner/1200/600`;

		let eventId: string;

		if (!existingEvent) {
			console.log(
				`\n  🎪 Creating event: "${eventData.name}" (by ${eventData.organizer.name})`,
			);
			const [inserted] = await db
				.insert(events)
				.values({
					organizerId: eventData.organizer.id,
					name: eventData.name,
					slug: eventData.slug,
					description: eventData.description,
					emoji: eventData.emoji,
					location: eventData.location,
					logoUrl,
					bannerUrl,
					customColors: eventData.customColors,
					votingOpenAt,
					votingCloseAt,
					ceremonyAt,
					status: eventData.status,
					allowPublicResults: eventData.allowPublicResults,
					requireAccount: eventData.requireAccount,
					juryEnabled: eventData.juryEnabled,
					juryWeight: eventData.juryWeight,
					creditsCost: eventData.creditsCost,
				})
				.returning({ id: events.id });

			eventId = inserted!.id;
		} else {
			console.log(`\n  ℹ️  Event already exists: "${eventData.name}"`);
			eventId = existingEvent.id;
		}

		// Categories & Nominees
		for (let catIdx = 0; catIdx < eventData.categories.length; catIdx++) {
			const catData = eventData.categories[catIdx]!;

			let cat = await db.query.categories.findFirst({
				where: (c, { and, eq: opEq }) =>
					and(opEq(c.eventId, eventId), opEq(c.name, catData.name)),
			});

			if (!cat) {
				const [insertedCat] = await db
					.insert(categories)
					.values({
						eventId,
						name: catData.name,
						emoji: catData.emoji,
						description: `Catégorie ${catData.name} pour l'événement ${eventData.name}`,
						order: catIdx,
						isActive: true,
						voteType: catData.voteType,
						pricePerVote: catData.pricePerVote,
					})
					.returning();
				cat = insertedCat;
				console.log(`    📁 Category created: ${catData.emoji} ${catData.name}`);
			}

			// Nominees
			for (const nomData of catData.nominees) {
				let nom = await db.query.nominees.findFirst({
					where: (n, { and, eq: opEq }) =>
						and(opEq(n.categoryId, cat!.id), opEq(n.name, nomData.name)),
				});

				if (!nom) {
					const photoUrl = `https://picsum.photos/seed/${faker.string.alphanumeric(8)}/500/500`;
					const [insertedNom] = await db
						.insert(nominees)
						.values({
							eventId,
							categoryId: cat!.id,
							name: nomData.name,
							bio: nomData.bio,
							photoUrl,
							isActive: true,
						})
						.returning();
					nom = insertedNom;
					console.log(`      👤 Nominee created: ${nomData.name}`);
				}

				// If event is active, generate some votes & transactions for realistic dashboards
				if (
					eventData.status === EventStatusEnum.ACTIVE &&
					cat!.voteType === VoteTypeEnum.PAID
				) {
					const voteCount = faker.number.int({ min: 5, max: 25 });
					const unitPrice = cat!.pricePerVote || 100;
					const totalAmount = voteCount * unitPrice;
					const commission = Math.round(totalAmount * 0.1);
					const netAmount = totalAmount - commission;
					const voterEmail = faker.internet.email().toLowerCase();
					const voterPhone = `+229 9${faker.string.numeric(7)}`;

					const [tx] = await db
						.insert(voteTransactions)
						.values({
							eventId,
							categoryId: cat!.id,
							nomineeId: nom!.id,
							voterEmail,
							voterPhone,
							voteCount,
							unitPrice,
							totalAmount,
							crowndCommission: commission,
							netAmount,
							paymentMethod: faker.helpers.arrayElement([
								PaymentMethod.MTN,
								PaymentMethod.MOOV,
							]),
							paymentStatus: PaymentStatus.CONFIRMED,
							paymentRef: `VOTE-${faker.string.alphanumeric(10).toUpperCase()}`,
						})
						.returning();

					await db.insert(votes).values({
						eventId,
						categoryId: cat!.id,
						nomineeId: nom!.id,
						voterEmail,
						voterPhone,
						voteCount,
						isPaid: true,
						transactionId: tx!.id,
						ipAddress: faker.internet.ip(),
						userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
					});
				} else if (
					eventData.status === EventStatusEnum.ACTIVE &&
					cat!.voteType === VoteTypeEnum.FREE
				) {
					// Free votes
					const freeVotesCount = faker.number.int({ min: 10, max: 40 });
					for (let v = 0; v < Math.min(freeVotesCount, 5); v++) {
						await db.insert(votes).values({
							eventId,
							categoryId: cat!.id,
							nomineeId: nom!.id,
							voterEmail: faker.internet.email().toLowerCase(),
							voterPhone: `+229 6${faker.string.numeric(7)}`,
							voteCount: 1,
							isPaid: false,
							ipAddress: faker.internet.ip(),
							userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
						});
					}
				}
			}
		}
	}

	console.log("\n✅ [Crownd Seeder] Database seeding completed successfully!");
	console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
	console.log("Credentials available for testing:");
	console.log("  👑 Admin:     admin@crownd.io      / Admin123!@#");
	console.log("  🎪 Organizer: organizer@crownd.io  / Password123!");
	console.log("  🎪 Organizer: fatou.diop@crownd.io / Password123!");
	console.log("  🎪 Organizer: kofi.mensah@crownd.io/ Password123!");
	console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

seed()
	.catch((err) => {
		console.error("❌ Seeding failed:", err);
		process.exit(1);
	})
	.finally(async () => {
		await client.end();
		process.exit(0);
	});

