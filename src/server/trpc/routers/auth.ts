import { signUpSchema } from "@/lib/validations/sign-up";
import {
  AccountConflictError,
  createAccount,
} from "@/server/services/create-account";
import { createTRPCRouter, publicProcedure } from "@/server/trpc/init";
import { TRPCError } from "@trpc/server";

export const authRouter = createTRPCRouter({
  signUp: publicProcedure.input(signUpSchema).mutation(async ({ input }) => {
    try {
      return await createAccount(input);
    } catch (error) {
      if (error instanceof AccountConflictError) {
        throw new TRPCError({
          code: "CONFLICT",
          message: error.message,
        });
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Não foi possível criar a conta no momento.",
      });
    }
  }),
});
