# Plano de Implementação — Feature: `feedback` (Detalhes do Produto e Avaliações)

**Spec de referência:** `specs/feedback.md.txt`  
**Escopo:** Front-End, Back-End, Banco de Dados (Supabase Migration)

---

## 1. Objetivo
Criar a tabela `products_feedbacks` no Supabase, disponibilizar os endpoints de consulta de detalhes do produto (`GET /api/v1/products/[id]`) e criação de avaliação autenticada (`POST /api/v1/products/[id]/feedbacks`), e implementar a página pública `/products/[id]` que lista o produto, todos os seus comentários/avaliações e exibe o formulário de nova avaliação (apenas para usuários autenticados) ou um bloco solicitando login.

---

## 2. Banco de Dados (Supabase Migration)
1. **`.supabase/migrations/0003_create_products_feedbacks.sql`** *(novo)*
   - Cria a tabela `public.products_feedbacks`:
     - `id text primary key` (`nanoid`)
     - `score integer not null check (score >= 1 and score <= 5)`
     - `comment text not null`
     - `created_at timestamptz not null default now()`
     - `created_by text not null references public.accounts(id) on delete cascade`
     - `product_id text not null references public.products(id) on delete cascade`
   - Índice `products_feedbacks_product_id_idx` em `(product_id, created_at desc)`.

---

## 3. Dependência / Contrato com `sign-in` e `home`
- Consome `getSession()` de `@/lib/auth/session` (implementado na feature `sign-in`) para identificar `SessionUser` no servidor e no endpoint `POST /api/v1/products/[id]/feedbacks`.
- Consome a tabela `public.products` (criada na migration `0002_create_products.sql` da feature `home`).

---

## 4. Arquivos a Criar / Modificar

### Back-End & Validação
1. **`src/lib/validations/feedback.ts`** *(novo)*
   - `createFeedbackSchema`:
     - `score`: number int, min `1`, max `5` (`"Escolha uma nota de 1 a 5"`).
     - `comment`: string, trim, min `3` (`"Escreva um comentário com pelo menos 3 caracteres"`), max `2000`.
   - Exporta tipo `CreateFeedbackInput`.

2. **`src/server/services/feedbacks.ts`** *(novo)*
   - `ProductNotFoundError` para produto inexistente.
   - `getProductDetailsWithFeedbacks(productId: string)`:
     - Busca produto em `public.products` por `id`. Se não existir, retorna `null`.
     - Busca feedbacks em `public.products_feedbacks` filtrando por `product_id`, ordenados por `created_at desc`, incluindo dados do autor (`accounts`: `id`, `first_name`, `last_name`, `email`) para exibição.
     - Calcula média de `score` e total de avaliações.
   - `createProductFeedback({ productId, accountId, score, comment })`:
     - Verifica se o produto existe em `public.products` (lança `ProductNotFoundError` caso contrário).
     - Gera `id = nanoid()`.
     - Insere em `public.products_feedbacks` e retorna a avaliação criada com os dados do autor.

3. **`src/app/api/v1/products/[id]/route.ts`** *(novo)*
   - **`GET /api/v1/products/[id]`**:
     - Chama `getProductDetailsWithFeedbacks(id)`.
     - Retorna `404` se produto não encontrado, ou `200` com `{ product, feedbacks, stats }`.

4. **`src/app/api/v1/products/[id]/feedbacks/route.ts`** *(novo)*
   - **`POST /api/v1/products/[id]/feedbacks`**:
     - Verifica sessão via `getSession()`. Se `null`, retorna `401` (`"Você precisa estar autenticado para enviar uma avaliação."`).
     - Valida JSON e `createFeedbackSchema.safeParse(body)` (retorna `400` com `fieldErrors` se inválido).
     - Chama `createProductFeedback`. Retorna `404` se `ProductNotFoundError`, ou `201` com `{ message: "Avaliação adicionada com sucesso.", feedback }`.

### Front-End
5. **`src/components/feedback/feedback-list.tsx`** *(novo)*
   - Renderiza todos os comentários existentes do produto:
     - Nota de 1 a 5 com estrelas visuais.
     - Nome do autor + avatar DiceBear + data formatada (`date-fns`).
     - Texto do comentário.
     - Empty state elegante quando ainda não há avaliações.

6. **`src/components/feedback/feedback-form.tsx`** *(novo)*
   - Recebe `productId: string` e `isAuthenticated: boolean` (ou `user: SessionUser | null`).
   - **Se não estiver logado:** exibe bloco claro exigindo autenticação com botão/link para `/auth/sign-in` (e `/auth/sign-up`).
   - **Se estiver logado:** exibe formulário com `react-hook-form` + `zodResolver(createFeedbackSchema)`:
     - Seletor interativo de nota `1` a `5` (estrelas acessíveis).
     - Textarea para comentário.
     - Envia `POST /api/v1/products/${productId}/feedbacks` via `useMutation` (`@tanstack/react-query`).
     - Em caso de erro, exibe alerta em vermelho; em sucesso, reseta o formulário e chama callback / `router.refresh()` para atualizar a lista imediatamente.

7. **`src/components/feedback/product-detail-view.tsx`** *(novo)*
   - Exibe informações completas do produto (imagem, título, descrição, link externo), resumo das avaliações (média e contagem), `<FeedbackList />` e logo abaixo `<FeedbackForm />` conforme especificado.

8. **`src/app/products/[id]/page.tsx`** *(novo)*
   - Server Component público: lê `id` dos params, obtém `session = await getSession()` e chama `getProductDetailsWithFeedbacks(id)`.
   - Se produto não existir, chama `notFound()`.
   - Renderiza `<ProductDetailView />` com breadcrumb de volta para `/`.

---

## 5. Critérios de Aceitação & Verificação
- [ ] Migration `.supabase/migrations/0003_create_products_feedbacks.sql` criada com todas as colunas especificadas.
- [ ] Página `/products/[id]` é pública e exibe informações do produto + lista de avaliações existentes + seção de nova avaliação abaixo.
- [ ] Usuários não autenticados veem o bloco exigindo login no lugar do formulário e recebem `401` ao tentar chamar `POST /api/v1/products/[id]/feedbacks`.
- [ ] Usuários autenticados conseguem enviar nota (1–5) + comentário e visualizar a nova avaliação listada.
- [ ] `bun run typecheck`, `bun run lint` e `bun run build` passam sem erros.
