/**
 * Entity Types
 *
 * This file provides clean TypeScript types extracted from MikroORM entities.
 * Use the *Plain interfaces in React components (safe, no MikroORM internals).
 * Use the EntityData<T> aliases for server-side ORM operations.
 */

import type {
  User,
  Event,
  Category,
  Nominee,
  Vote,
  VoteTransaction,
  CreditTransaction,
  JuryMember,
  AuditLog,
  Complaint,
  PlatformSetting,
  CreditPack,
  Account,
  Session,
  Jwks,
} from "#/lib/db/entities";
import type {
  OrganizerStatusEnum,
  UserRoleEnum,
} from "#/enums/user.enum";
import type {
  EventStatusEnum,
} from "#/enums/event.enum";
import type {
  CreditTransactionTypeEnum,
} from "#/enums/credit.enum";
import type {
  AuditActionEnum,
  AuditEntityEnum,
} from "#/enums/audit.enum";
import type {
  ComplaintTypeEnum,
  ComplaintStatusEnum,
  ComplaintEntityTypeEnum,
} from "#/enums/complaint.enum";
import type { PlatformSettingsEnum } from "#/enums/settings.enum";

/**
 * Utility type to extract plain object type from MikroORM entity
 * Excludes methods and keeps only data properties
 */
export type EntityData<T> = {
  [K in keyof T as T[K] extends (...args: any[]) => any
    ? never
    : K]: T[K] extends infer R ? (R extends { $: any } ? R["$"] : R) : T[K];
};

/**
 * Utility type for creating new entities (without id, timestamps, etc.)
 */
export type CreateEntityData<T> = Omit<
  EntityData<T>,
  "id" | "createdAt" | "updatedAt" | "version"
>;

/**
 * Utility type for updating entities (partial data)
 */
export type UpdateEntityData<T> = Partial<
  Omit<EntityData<T>, "id" | "createdAt" | "version">
>;

// ===========================
// User
// ===========================

export type UserData = EntityData<User>;
export type CreateUserData = CreateEntityData<User>;
export type UpdateUserData = UpdateEntityData<User>;

export interface UserPlain {
  id: string;
  email: string;
  name: string;
  role: UserRoleEnum;
  creditBalance: number;
  status: OrganizerStatusEnum;
  emailVerified: boolean;
  banned: boolean;
  banReason?: string;
  banExpires?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// Event
// ===========================

export type EventData = EntityData<Event>;
export type CreateEventData = CreateEntityData<Event>;
export type UpdateEventData = UpdateEntityData<Event>;

export interface EventPlain {
  id: string;
  name: string;
  description?: string;
  slug: string;
  logoUrl?: string;
  bannerUrl?: string;
  customColors?: Record<string, string>;
  votingOpenAt: Date;
  votingCloseAt: Date;
  ceremonyAt?: Date;
  status: EventStatusEnum;
  allowPublicResults: boolean;
  requireAccount: boolean;
  juryEnabled: boolean;
  juryWeight: number;
  creditsCost: number;
  /** Populated only when explicitly loaded */
  organizer?: UserPlain;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// Category
// ===========================

export type CategoryData = EntityData<Category>;
export type CreateCategoryData = CreateEntityData<Category>;
export type UpdateCategoryData = UpdateEntityData<Category>;

export interface CategoryPlain {
  id: string;
  name: string;
  description?: string;
  emoji?: string;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// Nominee
// ===========================

export type NomineeData = EntityData<Nominee>;
export type CreateNomineeData = CreateEntityData<Nominee>;
export type UpdateNomineeData = UpdateEntityData<Nominee>;

export interface NomineePlain {
  id: string;
  name: string;
  bio?: string;
  photoUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// Vote
// ===========================

export type VoteData = EntityData<Vote>;
export type CreateVoteData = CreateEntityData<Vote>;
export type UpdateVoteData = UpdateEntityData<Vote>;

export interface VotePlain {
  id: string;
  voterEmail?: string;
  voterPhone?: string;
  voteCount: number;
  isPaid: boolean;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

// ===========================
// VoteTransaction
// ===========================

export type VoteTransactionData = EntityData<VoteTransaction>;
export type CreateVoteTransactionData = CreateEntityData<VoteTransaction>;
export type UpdateVoteTransactionData = UpdateEntityData<VoteTransaction>;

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
  paymentRef?: string;
  createdAt: Date;
}

// ===========================
// CreditTransaction
// ===========================

export type CreditTransactionData = EntityData<CreditTransaction>;
export type CreateCreditTransactionData = CreateEntityData<CreditTransaction>;
export type UpdateCreditTransactionData = UpdateEntityData<CreditTransaction>;

export interface CreditTransactionPlain {
  id: string;
  amount: number;
  creditCount: number;
  type: CreditTransactionTypeEnum;
  description?: string;
  paymentRef?: string;
  /** Populated only when explicitly loaded */
  organizer?: Pick<UserPlain, "id" | "name" | "email">;
  createdAt: Date;
}

// ===========================
// JuryMember
// ===========================

export type JuryMemberData = EntityData<JuryMember>;
export type CreateJuryMemberData = CreateEntityData<JuryMember>;
export type UpdateJuryMemberData = UpdateEntityData<JuryMember>;

export interface JuryMemberPlain {
  id: string;
  email: string;
  hasVoted: boolean;
  createdAt: Date;
}

// ===========================
// AuditLog
// ===========================

export type AuditLogData = EntityData<AuditLog>;
export type CreateAuditLogData = CreateEntityData<AuditLog>;

export interface AuditLogPlain {
  id: string;
  action: AuditActionEnum;
  entityType: AuditEntityEnum;
  entityId?: string;
  description: string;
  oldValues?: string;
  newValues?: string;
  ipAddress?: string;
  userAgent?: string;
  /** Populated only when explicitly loaded */
  user?: Pick<UserPlain, "id" | "name" | "email">;
  createdAt: Date;
}

// ===========================
// Complaint
// ===========================

export type ComplaintData = EntityData<Complaint>;
export type CreateComplaintData = CreateEntityData<Complaint>;
export type UpdateComplaintData = UpdateEntityData<Complaint>;

export interface ComplaintPlain {
  id: string;
  reporterEmail: string;
  reporterName?: string;
  type: ComplaintTypeEnum;
  status: ComplaintStatusEnum;
  entityType: ComplaintEntityTypeEnum;
  entityId?: string;
  description: string;
  adminNote?: string;
  resolvedAt?: Date;
  ipAddress?: string;
  /** Populated only when explicitly loaded */
  event?: Pick<EventPlain, "id" | "name" | "slug">;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// PlatformSetting
// ===========================

export type PlatformSettingData = EntityData<PlatformSetting>;
export type UpdatePlatformSettingData = UpdateEntityData<PlatformSetting>;


// ===========================
// CreditPack
// ===========================

export type CreditPackData = EntityData<CreditPack>;
export type CreateCreditPackData = CreateEntityData<CreditPack>;
export type UpdateCreditPackData = UpdateEntityData<CreditPack>;

export interface CreditPackPlain {
  id: string;
  name: string;
  creditCount: number;
  price: number;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt?: Date;
}

// ===========================
// Account / Session / Jwks (Better Auth internals)
// ===========================

export type AccountData = EntityData<Account>;
export type SessionData = EntityData<Session>;
export type JwksData = EntityData<Jwks>;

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
