import type { SessionUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { SignInInput } from "@/lib/validations/sign-in";
import bcrypt from "bcryptjs";

export class InvalidCredentialsError extends Error {
  constructor(message = "Email ou senha inválidos.") {
    super(message);
    this.name = "InvalidCredentialsError";
  }
}

export async function authenticateAccount(
  input: SignInInput,
): Promise<SessionUser> {
  const supabase = createSupabaseAdminClient();

  const { data: account, error: lookupError } = await supabase
    .from("accounts")
    .select("id, first_name, last_name, email, password, active")
    .eq("email", input.email)
    .maybeSingle();

  if (lookupError) {
    throw new Error(`Erro ao consultar conta: ${lookupError.message}`);
  }

  if (!account || !account.active) {
    throw new InvalidCredentialsError();
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    account.password,
  );

  if (!isPasswordValid) {
    throw new InvalidCredentialsError();
  }

  return {
    id: account.id,
    firstName: account.first_name,
    lastName: account.last_name,
    email: account.email,
  };
}
