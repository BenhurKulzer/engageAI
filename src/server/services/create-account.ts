import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { SignUpInput } from "@/lib/validations/sign-up";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";

export class AccountConflictError extends Error {
  constructor(message = "Já existe uma conta cadastrada com este e-mail.") {
    super(message);
    this.name = "AccountConflictError";
  }
}

export interface CreatedAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  active: boolean;
}

const BCRYPT_ROUNDS = 12;

export async function createAccount(
  input: SignUpInput,
): Promise<CreatedAccount> {
  const supabase = createSupabaseAdminClient();

  const { data: existingAccount, error: lookupError } = await supabase
    .from("accounts")
    .select("id")
    .eq("email", input.email)
    .maybeSingle();

  if (lookupError) {
    throw new Error(
      `Erro ao verificar e-mail existente: ${lookupError.message}`,
    );
  }

  if (existingAccount) {
    throw new AccountConflictError();
  }

  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  const hashedPassword = await bcrypt.hash(input.password, salt);
  const now = new Date().toISOString();
  const id = nanoid();

  const { data, error: insertError } = await supabase
    .from("accounts")
    .insert({
      id,
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
      password: hashedPassword,
      salt,
      created_at: now,
      updated_at: now,
      active: true,
    })
    .select("id, first_name, last_name, email, created_at, active")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      throw new AccountConflictError();
    }
    throw new Error(`Erro ao criar conta: ${insertError.message}`);
  }

  return {
    id: data.id,
    firstName: data.first_name,
    lastName: data.last_name,
    email: data.email,
    createdAt: data.created_at,
    active: data.active,
  };
}
