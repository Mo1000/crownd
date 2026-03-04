import { UserRole } from "#/enums/user.enum";

export const roles = Object.values(UserRole).reduce(
  (acc, role) => {
    acc[role] = role;
    return acc;
  },
  {} as Record<UserRole, UserRole | string>,
);

type Role = (typeof roles)[keyof typeof roles];

export function hasPermission(
  userRole: Role | undefined,
  requiredRole?: UserRole,
): boolean {
  if (!userRole || !requiredRole) {
    return false;
  }

  const hierarchy = {
    [UserRole.ORGANIZER]: 0,
    [UserRole.ADMIN]: 1,
  };

  return hierarchy[userRole as UserRole] >= hierarchy[requiredRole];
}
