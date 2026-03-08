import {createServerFn} from "@tanstack/react-start";
import {Account, getEm} from "#/lib/db";
import {z} from "zod";

export  const afterVerificationEmail = createServerFn({method: "POST"})
  .inputValidator(z.object({
    userId: z.string(),
  }))

  .handler(async ({data}) => {
    const {userId} = data;
    const em = await getEm()
    const isSuccess = await em.nativeUpdate(Account, {
      accountId: userId
    }, {
      isActive: true
    })

    if (isSuccess === 1) {
      return {
        success: true,
      }
    } else {
      throw {
        success: false,
      }
    }


  });
