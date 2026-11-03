/**
 * Entity Types
 *
 * This file provides clean TypeScript types extracted from Drizzle tables.
 * Use the *Plain interfaces in React components.
 */

import type {
	account,
	auditLogs,
	categories,
	complaints,
	creditPacks,
	creditTransactions,
	events,
	jwks,
	juryMembers,
	nominees,
	platformSettings,
	session,
	users,
	votes,
	voteTransactions,
} from "#/lib/db";
import type {
	OrganizerStatusEnum,
	UserRoleEnum,
} from "#/enums/user.enum";
import type { EventStatusEnum } from "#/enums/event.enum";
import type { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import type { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import type {
	ComplaintEntityTypeEnum,
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";

// ===========================
// Inferred Types
// ===========================
export type User = typeof users.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Nominee = typeof nominees.$inferSelect;
export type Vote = typeof votes.$inferSelect;
export type VoteTransaction = typeof voteTransactions.$inferSelect;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type JuryMember = typeof juryMembers.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Complaint = typeof complaints.$inferSelect;
export type PlatformSetting = typeof platformSettings.$inferSelect;
export type CreditPack = typeof creditPacks.$inferSelect;
export type Account = typeof account.$inferSelect;
export type Session = typeof session.$inferSelect;
export type Jwks = typeof jwks.$inferSelect;

// ===========================
// User
// ===========================
export type UserData = User;
export type CreateUserData = typeof users.$inferInsert;
export type UpdateUserData = Partial<CreateUserData>;

export interface UserPlain {
	id: string;
	email: string;
	name: string;
	role: UserRoleEnum;
	creditBalance: number;
	status: OrganizerStatusEnum;
	emailVerified: boolean;
	banned: boolean;
	banReason?: string | null;
	banExpires?: Date | null;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// Event
// ===========================
export type EventData = Event;
export type CreateEventData = typeof events.$inferInsert;
export type UpdateEventData = Partial<CreateEventData>;

export interface EventPlain {
	id: string;
	name: string;
	description?: string | null;
	slug: string;
	logoUrl?: string | null;
	bannerUrl?: string | null;
	customColors?: Record<string, string> | null;
	votingOpenAt: Date;
	votingCloseAt: Date;
	ceremonyAt?: Date | null;
	status: EventStatusEnum;
	allowPublicResults: boolean;
	requireAccount: boolean;
	juryEnabled: boolean;
	juryWeight: number;
	creditsCost: number;
	organizer?: UserPlain;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// Category
// ===========================
export type CategoryData = Category;
export type CreateCategoryData = typeof categories.$inferInsert;
export type UpdateCategoryData = Partial<CreateCategoryData>;

export interface CategoryPlain {
	id: string;
	name: string;
	description?: string | null;
	emoji?: string | null;
	isActive: boolean;
	order: number;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// Nominee
// ===========================
export type NomineeData = Nominee;
export type CreateNomineeData = typeof nominees.$inferInsert;
export type UpdateNomineeData = Partial<CreateNomineeData>;

export interface NomineePlain {
	id: string;
	name: string;
	bio?: string | null;
	photoUrl?: string | null;
	isActive: boolean;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// Vote
// ===========================
export type VoteData = Vote;
export type CreateVoteData = typeof votes.$inferInsert;
export type UpdateVoteData = Partial<CreateVoteData>;

export interface VotePlain {
	id: string;
	voterEmail?: string | null;
	voterPhone?: string | null;
	voteCount: number;
	isPaid: boolean;
	ipAddress?: string | null;
	userAgent?: string | null;
	createdAt: Date;
}

// ===========================
// VoteTransaction
// ===========================
export type VoteTransactionData = VoteTransaction;
export type CreateVoteTransactionData = typeof voteTransactions.$inferInsert;
export type UpdateVoteTransactionData = Partial<CreateVoteTransactionData>;

export interface VoteTransactionPlain {
	id: string;
	voterEmail: string;
	voteCount: number;
	unitPrice: number;
	totalAmount: number;
	crowndCommission: number;
	netAmount: number;
	paymentMethod: "mtn" | "moov";
	paymentStatus: "pending" | "confirmed" | "failed";
	paymentRef?: string | null;
	createdAt: Date;
}

// ===========================
// CreditTransaction
// ===========================
export type CreditTransactionData = CreditTransaction;
export type CreateCreditTransactionData = typeof creditTransactions.$inferInsert;
export type UpdateCreditTransactionData = Partial<CreateCreditTransactionData>;

export interface CreditTransactionPlain {
	id: string;
	amount: number;
	creditCount: number;
	type: CreditTransactionTypeEnum;
	description?: string | null;
	paymentRef?: string | null;
	organizer?: Pick<UserPlain, "id" | "name" | "email">;
	createdAt: Date;
}

// ===========================
// JuryMember
// ===========================
export type JuryMemberData = JuryMember;
export type CreateJuryMemberData = typeof juryMembers.$inferInsert;
export type UpdateJuryMemberData = Partial<CreateJuryMemberData>;

export interface JuryMemberPlain {
	id: string;
	email: string;
	hasVoted: boolean;
	createdAt: Date;
}

// ===========================
// AuditLog
// ===========================
export type AuditLogData = AuditLog;
export type CreateAuditLogData = typeof auditLogs.$inferInsert;

export interface AuditLogPlain {
	id: string;
	action: AuditActionEnum;
	entityType: AuditEntityEnum;
	entityId?: string | null;
	description: string;
	oldValues?: string | null;
	newValues?: string | null;
	ipAddress?: string | null;
	userAgent?: string | null;
	user?: Pick<UserPlain, "id" | "name" | "email">;
	createdAt: Date;
}

// ===========================
// Complaint
// ===========================
export type ComplaintData = Complaint;
export type CreateComplaintData = typeof complaints.$inferInsert;
export type UpdateComplaintData = Partial<CreateComplaintData>;

export interface ComplaintPlain {
	id: string;
	reporterEmail: string;
	reporterName?: string | null;
	type: ComplaintTypeEnum;
	status: ComplaintStatusEnum;
	entityType: ComplaintEntityTypeEnum;
	entityId?: string | null;
	description: string;
	adminNote?: string | null;
	resolvedAt?: Date | null;
	ipAddress?: string | null;
	event?: Pick<EventPlain, "id" | "name" | "slug">;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// PlatformSetting
// ===========================
export type PlatformSettingData = PlatformSetting;
export type UpdatePlatformSettingData = Partial<typeof platformSettings.$inferInsert>;

// ===========================
// CreditPack
// ===========================
export type CreditPackData = CreditPack;
export type CreateCreditPackData = typeof creditPacks.$inferInsert;
export type UpdateCreditPackData = Partial<CreateCreditPackData>;

export interface CreditPackPlain {
	id: string;
	name: string;
	creditCount: number;
	price: number;
	isActive: boolean;
	order: number;
	createdAt: Date;
	updatedAt?: Date | null;
}

// ===========================
// Account / Session / Jwks
// ===========================
export type AccountData = Account;
export type SessionData = Session;
export type JwksData = Jwks;

// ===========================
// API Response Types
// ===========================
export interface ApiResponse<T> {
	data: T;
	message?: string;
	success: boolean;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

export interface ApiError {
	error: string;
	message: string;
	statusCode: number;
	details?: Record<string, unknown>;
}
