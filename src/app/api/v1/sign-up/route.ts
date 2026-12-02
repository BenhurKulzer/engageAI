import { createSessionCookie } from "@/lib/auth/session";
import { signUpSchema } from "@/lib/validations/sign-up";
import {
  AccountConflictError,
  createAccount,
} from "@/server/services/create-account";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Corpo da requisição inválido. Envie um JSON válido.",
      },
      { status: 400 },
    );
  }

  const parsed = signUpSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        error: "Dados inválidos. Verifique os campos informados.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const account = await createAccount(parsed.data);
    let authenticated = false;

    try {
      await createSessionCookie({
        id: account.id,
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
      });
      authenticated = true;
    } catch (sessionError) {
      console.error("[POST /api/v1/sign-up] Auto-login failed:", sessionError);
    }

    return NextResponse.json(
      {
        message: "Conta criada com sucesso.",
        account,
        authenticated,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AccountConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error("[POST /api/v1/sign-up] Unexpected error:", error);
    return NextResponse.json(
      {
        error: "Não foi possível criar a conta no momento. Tente novamente.",
      },
      { status: 500 },
    );
  }
}
