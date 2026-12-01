# Plano de Implementação — Feature: `sign-in` (Autenticação)

**Spec de referência:** `specs/sign-in.md.txt`  
**Escopo:** Front-End, Back-End (sessão via cookies HTTP-only + layout base com cabeçalho)

---

## 1. Objetivo
Permitir que usuários cadastrados na tabela `accounts` façam login com e-mail e senha via `POST /api/v1/sign-in`, criando uma sessão segura em cookies no Next.js, exibindo o estado de autenticação no cabeçalho da plataforma (botão de login quando deslogado; avatar DiceBear + nome completo + e-mail quando logado) e redirecionando para `/` em caso de sucesso.

---

## 2. Contrato Compartilhado (para execução em paralelo)
Este módulo exportará `getSession()` em `src/lib/auth/session.ts` para que outras features (como `feedback`) possam verificar o usuário autenticado no servidor:

```ts
export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export async function getSession(): Promise<SessionUser | null>;
export async function createSessionCookie(user: SessionUser): Promise<void>;
export async function clearSessionCookie(): Promise<void>;
```

- **Assinatura do cookie:** HMAC-SHA256 usando `node:crypto` com `process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY` (lançando erro claro se nenhum segredo estiver configurado), armazenando payload JSON base64url + assinatura em cookie `engageai_session` (`httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `secure: process.env.NODE_ENV === "production"`).

---

## 3. Arquivos a Criar / Modificar

### Back-End & Validação
1. **`src/lib/validations/sign-in.ts`** *(novo)*
   - Schema Zod `signInSchema`:
     - `email`: string, trim, non-empty (`"E-mail é obrigatório"`), formato válido (`"Informe um e-mail válido"`), lowercase.
     - `password`: string, min 1 (`"Senha é obrigatória"`).
   - Exporta tipo `SignInInput`.

2. **`src/lib/auth/session.ts`** *(novo)*
   - Implementa `createSessionToken`, `verifySessionToken`, `createSessionCookie`, `clearSessionCookie` e `getSession` usando `cookies()` de `next/headers`.

3. **`src/server/services/authenticate-account.ts`** *(novo)*
   - Classe de erro `InvalidCredentialsError` (mensagem padrão: `"Email ou senha inválidos."`).
   - Função `authenticateAccount(input: SignInInput): Promise<SessionUser>`:
     - Consulta `accounts` via `createSupabaseAdminClient()` filtrando por `email`.
     - Verifica se conta existe e `active === true`.
     - Valida senha com `bcrypt.compare(input.password, account.password)`.
     - Em qualquer falha (e-mail inexistente, conta inativa ou senha incorreta), lança `InvalidCredentialsError` com mensagem genérica.

4. **`src/app/api/v1/sign-in/route.ts`** *(novo)*
   - Handler `POST`:
     - Parseia JSON do `body` (retorna `400` se inválido).
     - Valida com `signInSchema.safeParse(body)` (retorna `400` com `fieldErrors` se inválido).
     - Chama `authenticateAccount(parsed.data)`.
     - Em sucesso: chama `createSessionCookie(user)` e retorna `200` com `{ message: "Autenticação realizada com sucesso.", user }`.
     - Em `InvalidCredentialsError`: retorna `401` com `{ error: "Email ou senha inválidos." }`.
     - Em erro inesperado: retorna `500`.

5. **`src/app/api/v1/sign-out/route.ts`** *(novo)*
   - Handler `POST` que limpa o cookie via `clearSessionCookie()` e retorna `200`.

### Front-End & Layout Base
6. **`src/components/layout/site-header.tsx`** *(novo)*
   - Client Component que recebe `user: SessionUser | null`.
   - Oculta automaticamente em rotas `/auth/*` (usando `usePathname()`) para preservar o layout split-screen das páginas de autenticação.
   - Exibe logo/marca `engageAI` com link para `/`.
   - Se `user === null`: botão `"Entrar"` apontando para `/auth/sign-in` (e link discreto para `/auth/sign-up`).
   - Se `user !== null`: avatar gerado via DiceBear (`https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(`${user.firstName} ${user.lastName}`)}`), exibindo nome + sobrenome (`${user.firstName} ${user.lastName}`), `user.email` e botão de logout (`POST /api/v1/sign-out` + `router.refresh()`).

7. **`src/app/layout.tsx`** *(modificar)*
   - Atualiza `metadata` para título/descrição geral da plataforma (`engageAI`).
   - Lê `const session = await getSession()` no `RootLayout` (marcando `export const dynamic = "force-dynamic"` ou lendo `cookies()` normalmente) e renderiza `<SiteHeader user={session} />` acima de `{children}` dentro de `<AppProviders>`.
   - **Nota de coordenação:** Não altera `src/app/page.tsx` (que pertence à feature `home`).

8. **`src/components/auth/sign-in-form.tsx`** *(novo)*
   - Client Component usando `react-hook-form` + `zodResolver(signInSchema)` (`mode: "onTouched"`).
   - Campos: E-mail e Senha (com toggle de visualização).
   - Envia `POST /api/v1/sign-in` via `useMutation` (`@tanstack/react-query`).
   - Exibe alerta em vermelho (`bg-red-50 border-red-200 text-red-700`) em caso de erro (`401` ou `400`).
   - Em sucesso: `router.push("/")` e `router.refresh()`.
   - Link para `/auth/sign-up` ("Ainda não tem conta? Criar conta").

9. **`src/app/auth/sign-in/page.tsx`** *(novo)*
   - Página `/auth/sign-in` seguindo a mesma linguagem visual de `/auth/sign-up` (reutilizando `AuthBrandPanel` + card/formulário `SignInForm`).

---

## 4. Critérios de Aceitação & Verificação
- [ ] Página `/auth/sign-in` renderiza formulário com validação client-side.
- [ ] `POST /api/v1/sign-in` retorna `400` para payload malformado, `401` com mensagem genérica para credenciais inválidas e `200` com cookie de sessão para credenciais válidas.
- [ ] Header exibe botão de login quando deslogado e avatar DiceBear + nome completo + e-mail quando logado.
- [ ] Redirecionamento para `/` após login bem-sucedido.
- [ ] `bun run typecheck`, `bun run lint` e `bun run build` passam sem erros.
