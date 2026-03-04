import { UserRoleEnum } from "#/enums/user.enum";

export const roles = Object.values(UserRoleEnum).reduce(
  (acc, role) => {
    acc[role] = role;
    return acc;
  },
  {} as Record<UserRoleEnum, UserRoleEnum | string>,
);

type Role = (typeof roles)[keyof typeof roles];

export function hasPermission(
  userRole: Role | undefined,
  requiredRole?: UserRoleEnum,
): boolean {
  if (!userRole || !requiredRole) {
    return false;
  }

  const hierarchy = {
    [UserRoleEnum.ORGANIZER]: 0,
    [UserRoleEnum.ADMIN]: 1,
  };

  return hierarchy[userRole as UserRoleEnum] >= hierarchy[requiredRole];
}
