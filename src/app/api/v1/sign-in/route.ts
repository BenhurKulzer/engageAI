import { createSessionCookie } from "@/lib/auth/session";
import { signInSchema } from "@/lib/validations/sign-in";
import {
  InvalidCredentialsError,
  authenticateAccount,
} from "@/server/services/authenticate-account";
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

  const parsed = signInSchema.safeParse(body);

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
    const user = await authenticateAccount(parsed.data);
    await createSessionCookie(user);

    return NextResponse.json(
      {
        message: "Autenticação realizada com sucesso.",
        user,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof InvalidCredentialsError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    console.error("[POST /api/v1/sign-in] Unexpected error:", error);
    return NextResponse.json(
      {
        error: "Não foi possível realizar o login no momento. Tente novamente.",
      },
      { status: 500 },
    );
  }
}
