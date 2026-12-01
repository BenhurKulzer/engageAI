# Plano de Implementação — Feature: `home` (Listagem e Cadastro de Produtos)

**Spec de referência:** `specs/home.md.txt`  
**Escopo:** Front-End, Back-End, Banco de Dados (Supabase Migration)

---

## 1. Objetivo
Criar a tabela `products` no Supabase, disponibilizar endpoints REST para listagem paginada (`GET /api/v1/products`) e inserção manual (`POST /api/v1/products`) de produtos com IDs gerados via `nanoid`, e transformar a página inicial (`/`) em uma vitrine pública de produtos com carregamento infinito (infinite scrolling).

---

## 2. Banco de Dados (Supabase Migration)
1. **`.supabase/migrations/0002_create_products.sql`** *(novo)*
   - Cria a tabela `public.products`:
     - `id text primary key`
     - `name text not null`
     - `description text` (opcional)
     - `image_url text` (opcional, para exibição da imagem do produto)
     - `created_at timestamptz not null default now()`
     - `updated_at timestamptz not null default now()`
     - `score boolean not null default false`
     - `external_link text not null`
   - Índice em `created_at desc` (`products_created_at_idx`) para paginação consistente.

---

## 3. Arquivos a Criar / Modificar

### Back-End & Validação
1. **`src/lib/validations/product.ts`** *(novo)*
   - `createProductSchema`:
     - `name`: string, trim, min 1 (`"Nome do produto é obrigatório"`), max 150.
     - `description`: string, trim, max 1000, opcional.
     - `external_link`: string, trim, URL válida (`"Informe uma URL válida"`).
     - `image`: string, trim, URL válida opcional (ou aceita `image` / `image_url` mapeado para `image_url` no banco).
     - `score`: boolean opcional (default `false`).
   - `listProductsQuerySchema`:
     - `page`: coerce number int >= 1 (default `1`).
     - `limit`: coerce number int >= 1, max 50 (default `12`).

2. **`src/server/services/products.ts`** *(novo)*
   - Interface `ProductItem` (`id`, `name`, `description`, `imageUrl`, `externalLink`, `score`, `createdAt`, `updatedAt`).
   - `listProducts({ page, limit })`:
     - Consulta `public.products` ordenado por `created_at desc, id desc` usando `.range(from, to)` com `count: "exact"`.
     - Retorna `{ items: ProductItem[], page, limit, total, hasMore, nextPage }`.
   - `createProduct(input)`:
     - Gera `id = nanoid()` na camada de API/serviço.
     - Insere na tabela `public.products` e retorna o registro criado.

3. **`src/app/api/v1/products/route.ts`** *(novo)*
   - **`GET /api/v1/products`**:
     - Lê `page` e `limit` dos query params, valida com `listProductsQuerySchema`.
     - Retorna `200` com `{ items, page, limit, total, hasMore, nextPage }` (ou `items: []` caso não haja produtos).
   - **`POST /api/v1/products`**:
     - Parseia JSON do `body`, valida com `createProductSchema`.
     - Chama `createProduct` e retorna `201` com `{ message: "Produto criado com sucesso.", product }`.
     - Retorna `400` em caso de erro de validação/JSON inválido.

### Front-End
4. **`src/components/products/product-card.tsx`** *(novo)*
   - Card moderno e limpo (estilo editorial emerald/slate consistente com o projeto).
   - Exibe imagem do produto (com fallback visual elegante caso não haja imagem ou falhe ao carregar), título clicável navegando para `/products/${product.id}`, descrição resumida (line-clamp) e link externo discreto.

5. **`src/components/products/product-grid.tsx`** *(novo)*
   - Client Component usando `useInfiniteQuery` (`@tanstack/react-query`) consumindo `GET /api/v1/products?page=...&limit=12`.
   - Sentinel com `IntersectionObserver` no rodapé da lista para disparar `fetchNextPage()` automaticamente ao rolar (infinite scrolling) + botão fallback `"Carregar mais"` quando `hasNextPage`.
   - Skeleton loading para carregamento inicial e de próximas páginas.
   - Empty state amigável caso não existam produtos cadastrados ainda.

6. **`src/app/page.tsx`** *(modificar)*
   - Substitui o `redirect("/auth/sign-up")` atual pela página pública da Home.
   - Exibe cabeçalho da seção (título, subtítulo explicativo) e renderiza `<ProductGrid />`.
   - **Nota de coordenação:** Não altera `src/app/layout.tsx` (que pertence à feature `sign-in`).

---

## 4. Critérios de Aceitação & Verificação
- [ ] Migration `.supabase/migrations/0002_create_products.sql` criada com todos os campos especificados.
- [ ] `GET /api/v1/products` retorna `200` com lista paginada (ou array vazio `items: []`).
- [ ] `POST /api/v1/products` cria produto com `id` gerado via `nanoid` e retorna `201`.
- [ ] Página `/` é pública, lista produtos com título, imagem e descrição, possui infinite scrolling e navega para `/products/[id]` ao clicar no nome do produto.
- [ ] `bun run typecheck`, `bun run lint` e `bun run build` passam sem erros.
