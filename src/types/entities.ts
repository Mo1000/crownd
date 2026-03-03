/**
 * Entity Types
 *
 * This file provides clean TypeScript types extracted from MikroORM entities.
 * Instead of duplicating interfaces, we use TypeScript utility types to extract
 * the shape of our entities automatically.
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
  Account,
  Session,
  Jwks,
} from "#/lib/db/entities";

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
// User Types
// ===========================

export type UserData = EntityData<User>;
export type CreateUserData = CreateEntityData<User>;
export type UpdateUserData = UpdateEntityData<User>;

// ===========================
// Event Types
// ===========================

export type EventData = EntityData<Event>;
export type CreateEventData = CreateEntityData<Event>;
export type UpdateEventData = UpdateEntityData<Event>;

// ===========================
// Category Types
// ===========================

export type CategoryData = EntityData<Category>;
export type CreateCategoryData = CreateEntityData<Category>;
export type UpdateCategoryData = UpdateEntityData<Category>;

// ===========================
// Nominee Types
// ===========================

export type NomineeData = EntityData<Nominee>;
export type CreateNomineeData = CreateEntityData<Nominee>;
export type UpdateNomineeData = UpdateEntityData<Nominee>;

// ===========================
// Vote Types
// ===========================

export type VoteData = EntityData<Vote>;
export type CreateVoteData = CreateEntityData<Vote>;
export type UpdateVoteData = UpdateEntityData<Vote>;

// ===========================
// VoteTransaction Types
// ===========================

export type VoteTransactionData = EntityData<VoteTransaction>;
export type CreateVoteTransactionData = CreateEntityData<VoteTransaction>;
export type UpdateVoteTransactionData = UpdateEntityData<VoteTransaction>;

// ===========================
// CreditTransaction Types
// ===========================

export type CreditTransactionData = EntityData<CreditTransaction>;
export type CreateCreditTransactionData = CreateEntityData<CreditTransaction>;
export type UpdateCreditTransactionData = UpdateEntityData<CreditTransaction>;

// ===========================
// JuryMember Types
// ===========================

export type JuryMemberData = EntityData<JuryMember>;
export type CreateJuryMemberData = CreateEntityData<JuryMember>;
export type UpdateJuryMemberData = UpdateEntityData<JuryMember>;

// ===========================
// Account Types (Better Auth)
// ===========================

export type AccountData = EntityData<Account>;
export type CreateAccountData = CreateEntityData<Account>;
export type UpdateAccountData = UpdateEntityData<Account>;

// ===========================
// Session Types (Better Auth)
// ===========================

export type SessionData = EntityData<Session>;
export type CreateSessionData = CreateEntityData<Session>;
export type UpdateSessionData = UpdateEntityData<Session>;

// ===========================
// Jwks Types (Better Auth)
// ===========================

export type JwksData = EntityData<Jwks>;
export type CreateJwksData = CreateEntityData<Jwks>;
export type UpdateJwksData = UpdateEntityData<Jwks>;

// ===========================
// API Response Types
// ===========================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * API Error response
 */
export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  details?: Record<string, any>;
}
