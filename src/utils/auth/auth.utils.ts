import { UserRoleEnum } from "#/enums/user.enum";

export const redirectBasedOnRole = (role: UserRoleEnum) => {
  switch (role) {
    case UserRoleEnum.ORGANIZER:
      return "/organizer/dashboard";
    case UserRoleEnum.ADMIN:
      return "/admin/dashboard";
    default:
      return "/unauthorized";
  }
};
