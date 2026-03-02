import { redirect } from "@tanstack/react-router";
import type { Session, User } from "better-auth/types";
import { auth } from "./auth";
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
 * Get the current session from the request headers
 */
export async function getSession(
  headers: Headers,
): Promise<AuthSession | null> {
  const session = await auth.api.getSession({ headers });
  return session as AuthSession | null;
}

/**
 * Require authentication - throws redirect if not authenticated
 */
export async function requireAuth(headers: Headers): Promise<AuthSession> {
  const session = await getSession(headers);

  if (!session) {
    throw redirect({
      to: "/auth/login",
      search: {
        redirect: headers.get("referer") || "/",
      },
    });
  }

  return session;
}

/**
 * Require organizer role - throws redirect if not authenticated or not an organizer
 */
export async function requireOrganizer(headers: Headers): Promise<AuthSession> {
  const session = await requireAuth(headers);

  if (session.user.role !== UserRole.ORGANIZER) {
    throw redirect({ to: "/" });
  }

  // if (!session.user.isActive) {
  // 	throw redirect({
  // 		to: "/auth/account-suspended",
  // 	});
  // }

  return session;
}

/**
 * Require admin role - throws redirect if not authenticated or not an admin
 */
export async function requireAdmin(headers: Headers): Promise<AuthSession> {
  const session = await requireAuth(headers);

  if (session.user.role !== UserRole.ADMIN) {
    throw redirect({ to: "/" });
  }

  return session;
}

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
