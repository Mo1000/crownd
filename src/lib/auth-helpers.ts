import type { Session, User } from "better-auth/types";
import { UserRole } from "#/enums/user.enum";

export type AuthUser = User & {
  role: UserRole;
  creditBalance: number;
  isActive: boolean;
};

export type AuthSession = Session & {
  user: AuthUser;
};

/**
 * Check if user has sufficient credits
 */
export function hasCredits(user: AuthUser, requiredCredits: number): boolean {
  return user.creditBalance >= requiredCredits;
}

/**
 * Check if user is active
 */
export function isUserActive(user: AuthUser): boolean {
  return user.isActive;
}
