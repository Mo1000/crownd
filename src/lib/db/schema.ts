import { relations, sql } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";
import { account, session, users } from "./auth.schema";
import { EventStatusEnum } from "#/enums/event.enum";
import { VoteTypeEnum } from "#/enums/user.enum";
import { PaymentMethod, PaymentStatus } from "@/enums/vote.enum";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import {
	ComplaintEntityTypeEnum,
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";
import { PlatformSettingsEnum } from "#/enums/settings.enum";

// ─── Events ──────────────────────────────────────────────────────────────────
export const events = pgTable(
	"events",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		organizerId: text("organizer_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		description: text("description"),
		slug: text("slug").notNull().unique(),
		emoji: text("emoji").default("🎉").notNull(),
		location: text("location"),
		logoUrl: text("logo_url"),
		bannerUrl: text("banner_url"),
		customColors: jsonb("custom_colors").$type<Record<string, string>>(),
		votingOpenAt: timestamp("voting_open_at", { withTimezone: true }).notNull(),
		votingCloseAt: timestamp("voting_close_at", {
			withTimezone: true,
		}).notNull(),
		ceremonyAt: timestamp("ceremony_at", { withTimezone: true }),
		status: text("status")
			.default(EventStatusEnum.DRAFT)
			.$type<EventStatusEnum>()
			.notNull(),
		allowPublicResults: boolean("allow_public_results")
			.default(false)
			.notNull(),
		requireAccount: boolean("require_account").default(false).notNull(),
		juryEnabled: boolean("jury_enabled").default(false).notNull(),
		juryWeight: integer("jury_weight").default(50).notNull(),
		creditsCost: integer("credits_cost").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [
		uniqueIndex("events_slug_uidx").on(table.slug),
		index("events_organizer_id_idx").on(table.organizerId),
	],
);

// ─── Categories ──────────────────────────────────────────────────────────────
export const categories = pgTable(
	"categories",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		eventId: text("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		description: text("description"),
		emoji: text("emoji"),
		isActive: boolean("is_active").default(true).notNull(),
		order: integer("order").default(0).notNull(),
		voteType: text("vote_type")
			.default(VoteTypeEnum.FREE)
			.$type<VoteTypeEnum>()
			.notNull(),
		pricePerVote: integer("price_per_vote"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [index("categories_event_id_idx").on(table.eventId)],
);

// ─── Nominees ────────────────────────────────────────────────────────────────
export const nominees = pgTable(
	"nominees",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		categoryId: text("category_id")
			.notNull()
			.references(() => categories.id, { onDelete: "cascade" }),
		eventId: text("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		bio: text("bio"),
		photoUrl: text("photo_url"),
		isActive: boolean("is_active").default(true).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [
		index("nominees_category_id_idx").on(table.categoryId),
		index("nominees_event_id_idx").on(table.eventId),
	],
);

// ─── Vote Transactions ───────────────────────────────────────────────────────
export const voteTransactions = pgTable(
	"vote_transactions",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		eventId: text("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		nomineeId: text("nominee_id")
			.notNull()
			.references(() => nominees.id, { onDelete: "cascade" }),
		categoryId: text("category_id")
			.notNull()
			.references(() => categories.id, { onDelete: "cascade" }),
		voterEmail: text("voter_email").notNull(),
		voterPhone: text("voter_phone"),
		voteCount: integer("vote_count").notNull(),
		unitPrice: integer("unit_price").notNull(),
		totalAmount: integer("total_amount").notNull(),
		crowndCommission: integer("crownd_commission").notNull(),
		netAmount: integer("net_amount").notNull(),
		paymentMethod: text("payment_method")
			.$type<PaymentMethod>()
			.notNull(),
		paymentStatus: text("payment_status")
			.default(PaymentStatus.PENDING)
			.$type<PaymentStatus>()
			.notNull(),
		paymentRef: text("payment_ref"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [
		index("vote_transactions_event_id_idx").on(table.eventId),
		index("vote_transactions_nominee_id_idx").on(table.nomineeId),
		index("vote_transactions_category_id_idx").on(table.categoryId),
	],
);

// ─── Votes ───────────────────────────────────────────────────────────────────
export const votes = pgTable(
	"votes",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		nomineeId: text("nominee_id")
			.notNull()
			.references(() => nominees.id, { onDelete: "cascade" }),
		categoryId: text("category_id")
			.notNull()
			.references(() => categories.id, { onDelete: "cascade" }),
		eventId: text("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		voterEmail: text("voter_email"),
		voterPhone: text("voter_phone"),
		voteCount: integer("vote_count").default(1).notNull(),
		isPaid: boolean("is_paid").default(false).notNull(),
		transactionId: text("transaction_id").references(
			() => voteTransactions.id,
			{ onDelete: "set null" },
		),
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [
		index("votes_nominee_id_idx").on(table.nomineeId),
		index("votes_category_id_idx").on(table.categoryId),
		index("votes_event_id_idx").on(table.eventId),
		index("votes_transaction_id_idx").on(table.transactionId),
	],
);

// ─── Credit Packs ────────────────────────────────────────────────────────────
export const creditPacks = pgTable("credit_packs", {
	id: text("id")
		.primaryKey()
		.default(sql`gen_random_uuid()`),
	version: integer("version").default(1),
	name: text("name").notNull(),
	creditCount: integer("credit_count").notNull(),
	price: integer("price").notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	order: integer("order").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date()),
});

// ─── Credit Transactions ─────────────────────────────────────────────────────
export const creditTransactions = pgTable(
	"credit_transactions",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		organizerId: text("organizer_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		amount: integer("amount").notNull(),
		creditCount: integer("credit_count").notNull(),
		type: text("type")
			.$type<CreditTransactionTypeEnum>()
			.notNull(),
		description: text("description"),
		paymentRef: text("payment_ref"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [
		index("credit_transactions_organizer_id_idx").on(table.organizerId),
	],
);

// ─── Jury Members ────────────────────────────────────────────────────────────
export const juryMembers = pgTable(
	"jury_members",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		eventId: text("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		email: text("email").notNull(),
		token: text("token").notNull(),
		hasVoted: boolean("has_voted").default(false).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [index("jury_members_event_id_idx").on(table.eventId)],
);

// ─── Audit Logs ──────────────────────────────────────────────────────────────
export const auditLogs = pgTable(
	"audit_logs",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		userId: text("user_id").references(() => users.id, {
			onDelete: "set null",
		}),
		action: text("action")
			.default(AuditActionEnum.OTHER)
			.$type<AuditActionEnum>()
			.notNull(),
		entityType: text("entity_type")
			.default(AuditEntityEnum.SYSTEM)
			.$type<AuditEntityEnum>()
			.notNull(),
		entityId: text("entity_id"),
		description: text("description").notNull(),
		oldValues: text("old_values"),
		newValues: text("new_values"),
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [index("audit_logs_user_id_idx").on(table.userId)],
);

// ─── Complaints ──────────────────────────────────────────────────────────────
export const complaints = pgTable(
	"complaints",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		reporterEmail: text("reporter_email").notNull(),
		reporterName: text("reporter_name"),
		type: text("type")
			.default(ComplaintTypeEnum.OTHER)
			.$type<ComplaintTypeEnum>()
			.notNull(),
		status: text("status")
			.default(ComplaintStatusEnum.PENDING)
			.$type<ComplaintStatusEnum>()
			.notNull(),
		entityType: text("entity_type")
			.default(ComplaintEntityTypeEnum.OTHER)
			.$type<ComplaintEntityTypeEnum>()
			.notNull(),
		entityId: text("entity_id"),
		eventId: text("event_id").references(() => events.id, {
			onDelete: "set null",
		}),
		description: text("description").notNull(),
		adminNote: text("admin_note"),
		resolvedAt: timestamp("resolved_at", { withTimezone: true }),
		ipAddress: text("ip_address"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [index("complaints_event_id_idx").on(table.eventId)],
);

// ─── Platform Settings ───────────────────────────────────────────────────────
export const platformSettings = pgTable(
	"platform_settings",
	{
		id: text("id")
			.primaryKey()
			.default(sql`gen_random_uuid()`),
		version: integer("version").default(1),
		key: text("key")
			.$type<PlatformSettingsEnum>()
			.notNull()
			.unique(),
		value: text("value").notNull(),
		label: text("label"),
		description: text("description"),
		valueType: text("value_type").default("string").notNull(),
		isDisabled: boolean("is_disabled").default(false),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(table) => [uniqueIndex("platform_settings_key_uidx").on(table.key)],
);

// ─── Relations ───────────────────────────────────────────────────────────────
export const eventsRelations = relations(events, ({ one, many }) => ({
	organizer: one(users, {
		fields: [events.organizerId],
		references: [users.id],
	}),
	categories: many(categories),
	nominees: many(nominees),
	votes: many(votes),
	voteTransactions: many(voteTransactions),
	juryMembers: many(juryMembers),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
	event: one(events, {
		fields: [categories.eventId],
		references: [events.id],
	}),
	nominees: many(nominees),
	votes: many(votes),
	voteTransactions: many(voteTransactions),
}));

export const nomineesRelations = relations(nominees, ({ one, many }) => ({
	category: one(categories, {
		fields: [nominees.categoryId],
		references: [categories.id],
	}),
	event: one(events, {
		fields: [nominees.eventId],
		references: [events.id],
	}),
	votes: many(votes),
	voteTransactions: many(voteTransactions),
}));

export const votesRelations = relations(votes, ({ one }) => ({
	nominee: one(nominees, {
		fields: [votes.nomineeId],
		references: [nominees.id],
	}),
	category: one(categories, {
		fields: [votes.categoryId],
		references: [categories.id],
	}),
	event: one(events, {
		fields: [votes.eventId],
		references: [events.id],
	}),
	transaction: one(voteTransactions, {
		fields: [votes.transactionId],
		references: [voteTransactions.id],
	}),
}));

export const voteTransactionsRelations = relations(
	voteTransactions,
	({ one, many }) => ({
		event: one(events, {
			fields: [voteTransactions.eventId],
			references: [events.id],
		}),
		nominee: one(nominees, {
			fields: [voteTransactions.nomineeId],
			references: [nominees.id],
		}),
		category: one(categories, {
			fields: [voteTransactions.categoryId],
			references: [categories.id],
		}),
		votes: many(votes),
	}),
);

export const creditTransactionsRelations = relations(
	creditTransactions,
	({ one }) => ({
		organizer: one(users, {
			fields: [creditTransactions.organizerId],
			references: [users.id],
		}),
	}),
);

export const juryMembersRelations = relations(juryMembers, ({ one }) => ({
	event: one(events, {
		fields: [juryMembers.eventId],
		references: [events.id],
	}),
}));

export const complaintsRelations = relations(complaints, ({ one }) => ({
	event: one(events, {
		fields: [complaints.eventId],
		references: [events.id],
	}),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
	user: one(users, {
		fields: [auditLogs.userId],
		references: [users.id],
	}),
}));

export const usersRelations = relations(users, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	events: many(events),
	creditTransactions: many(creditTransactions),
	auditLogs: many(auditLogs),
}));
