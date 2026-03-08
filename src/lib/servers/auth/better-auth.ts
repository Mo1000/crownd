import {createServerFn} from "@tanstack/react-start";
import {Account, getEm, User} from "#/lib/db";
import {z} from "zod";
import {OrganizerStatusEnum} from "#/enums/user.enum.ts";

export const afterVerificationEmail = createServerFn({method: "POST"})
  .inputValidator(z.object({
    userId: z.string(),
  }))

  .handler(async ({data}) => {
    const {userId} = data;
    const em = await getEm()

    const isSuccessUser = await em.nativeUpdate(User, {id: userId}, {
      status: OrganizerStatusEnum.ACTIVE
    })
    const isSuccessAccount = await em.nativeUpdate(Account, {
      accountId: userId
    }, {
      isActive: true
    })

    const isSuccess = isSuccessUser === 1 && isSuccessAccount === 1

    if (isSuccess) {
      return {
        success: true,
      }
    } else {
      throw {
        success: false,
      }
    }


  });
