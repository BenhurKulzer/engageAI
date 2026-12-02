<div align="center">

# ⚡ engageAI

**Plataforma moderna em Next.js + TypeScript com catálogo de produtos, avaliações da comunidade, resumo inteligente por IA com Mastra + OpenRouter, autenticação segura e persistência em Supabase.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![tRPC](https://img.shields.io/badge/tRPC-11-2596BE?style=for-the-badge&logo=trpc&logoColor=white)](https://trpc.io/)
[![Mastra](https://img.shields.io/badge/Mastra.AI-Agents-10B981?style=for-the-badge)](https://mastra.ai/)
[![Biome](https://img.shields.io/badge/Biome-1.9-60A5FA?style=for-the-badge&logo=biome&logoColor=white)](https://biomejs.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-FBF0DF?style=for-the-badge&logo=bun&logoColor=black)](https://bun.sh/)

</div>

---

## 📌 Visão Geral

O **engageAI** é uma aplicação full-stack construída com foco em tipagem ponta a ponta, validação rigorosa, interface responsiva, segurança no armazenamento de credenciais e geração de resumos de avaliações com agentes de IA.

- 📄 **Arquitetura**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 📋 **Especificações**: [specs/sign-up.md](./specs/sign-up.md)

---

## 🛠️ Stack & Tecnologias

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS v4, ShadcnUI, React Hook Form, Zod, React Query, DateFNS |
| **Backend** | Next.js Route Handlers, tRPC, `bcryptjs` (salt + hash), `nanoid`, Mastra.AI + OpenRouter (`openrouter/openrouter/free`) |
| **Banco de Dados** | Supabase (PostgreSQL) |
| **Qualidade & Runtime** | Bun, Biome (lint + formatação), TypeScript strict |
| **Infra & Automação** | Vercel *(hospedagem)*, N8N *(fluxos automatizados)* |

---

## ✅ Funcionalidades Implementadas

### Autenticação (Sign-up, Sign-in e Sessão)
- **Cadastro (`/auth/sign-up`)**: validação no client e server via **React Hook Form + Zod**, criação de conta via `POST /api/v1/sign-up` e tRPC (`auth.signUp`), senha com salt + hash via `bcryptjs` e autenticação automática após o registro.
- **Login (`/auth/sign-in`)**: autenticação via `POST /api/v1/sign-in` e logout via `POST /api/v1/sign-out` com cookies de sessão assinados (`SESSION_SECRET`).

### Catálogo de Produtos (`/`)
- **Listagem pública** com paginação e scroll infinito (`GET /api/v1/products`).
- **Suporte a preço** em BRL (`formatPriceBRL`), exibido nos cards e na página de detalhes do produto, além de criação/atualização de produtos via `POST /api/v1/products` (deduplicação por `external_link`).

### Avaliações da Comunidade (`/products/[id]`)
- **Página de detalhes do produto** exibindo imagem, média de notas, preço, descrição e link externo.
- **Envio de avaliações autenticado** (`POST /api/v1/products/[id]/feedbacks`) com nota de 1 a 5 estrelas e comentário, além de listagem ordenada com avatar e data relativa (`date-fns`).

### Resumo das Avaliações por IA (Mastra + OpenRouter)
- **Agente Mastra (`product-summary-agent`)** configurado em `src/mastra/agents/product-summary-agent.ts` usando `openrouter/openrouter/free` para sintetizar todos os comentários e notas de cada produto em um resumo geral objetivo.
- **Endpoint dedicado** `GET /api/v1/products/[id]/summary` com persistência em Supabase (`ai_summary`) e atualização automática a cada nova avaliação (ou sob demanda via `?refresh=true`).
- **Seção destacada como IA** (`ProductAiSummary`) exibida entre as informações do produto e as avaliações da comunidade, com estado de carregamento, atualização manual e tratamento de ausência de avaliações.

---

## 📁 Estrutura do Projeto

```text
0-engageAI/
├── .supabase/
│   └── migrations/
│       ├── 0001_create_accounts.sql           # Tabela accounts
│       ├── 0002_create_products.sql           # Tabela products
│       ├── 0003_create_products_feedbacks.sql # Tabela products_feedbacks
│       ├── 0004_add_price_to_products.sql     # Coluna price em products
│       └── 0005_add_ai_summary_to_products.sql # Colunas de resumo por IA em products
├── docs/
│   ├── ARCHITECTURE.md                        # Visão de arquitetura do projeto
│   └── n8n/
│       └── products-sync-workflow.json        # Workflow de exemplo para importar no n8n
├── specs/                                     # Especificações das features
└── src/
    ├── app/
    │   ├── (platform)/
    │   │   ├── page.tsx                       # Catálogo público de produtos
    │   │   └── products/[id]/page.tsx         # Detalhes, resumo IA e avaliações
    │   ├── api/
    │   │   ├── trpc/[trpc]/route.ts           # Handler tRPC
    │   │   └── v1/
    │   │       ├── products/                  # REST de produtos, feedbacks e resumo IA
    │   │       ├── sign-in/route.ts
    │   │       ├── sign-out/route.ts
    │   │       └── sign-up/route.ts
    │   └── auth/                              # Páginas de sign-in e sign-up
    ├── components/
    │   ├── auth/                              # Formulários de autenticação
    │   ├── feedback/                          # Detalhes, resumo por IA, lista e form
    │   ├── layout/                            # Cabeçalho da plataforma
    │   ├── products/                          # Grid e cards de produtos
    │   ├── providers/app-providers.tsx
    │   └── ui/                                # Componentes ShadcnUI
    ├── lib/
    │   ├── auth/session.ts                    # Gestão de sessão por cookie
    │   ├── supabase/server.ts                 # Cliente admin Supabase
    │   ├── trpc/client.ts
    │   ├── utils.ts
    │   └── validations/                       # Schemas Zod compartilhados
    ├── mastra/
    │   ├── index.ts                           # Instância Mastra
    │   └── agents/product-summary-agent.ts    # Agente de resumo de avaliações
    └── server/
        ├── services/                          # Regras de negócio e serviço de resumo IA
        └── trpc/                              # Setup e routers tRPC
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- **Bun** `>= 1.1` (ou Node.js `>= 20`)
- Conta no **Supabase** (projeto PostgreSQL criado)
- Conta no **OpenRouter** (para geração dos resumos de IA)

### 1. Instalar dependências

```bash
bun install
```

### 2. Obter a chave do OpenRouter (`OPENROUTER_API_KEY`)

O agente de resumo de avaliações (`product-summary-agent`) usa o **Mastra** conectado ao modelo gratuito `openrouter/openrouter/free`. Para gerar sua chave:

1. Acesse [openrouter.ai](https://openrouter.ai/) e faça login (ou crie uma conta).
2. Abra a página de chaves em [openrouter.ai/keys](https://openrouter.ai/keys) (ou **Settings → API Keys**).
3. Clique em **Create API Key**, dê um nome (ex.: `engageAI`) e copie a chave gerada (`sk-or-v1-...`).
4. Cole a chave na variável `OPENROUTER_API_KEY` do seu `.env`.

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` (ou `.env.local`) na raiz do projeto com as credenciais do Supabase, o segredo de sessão e a chave do OpenRouter:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
SESSION_SECRET=gere-uma-string-aleatoria-segura-aqui
OPENROUTER_API_KEY=sk-or-v1-sua-chave-openrouter
```

> Você pode gerar um `SESSION_SECRET` seguro rodando `openssl rand -base64 32`.

### 4. Aplicar as migrações do banco de dados

Execute os arquivos SQL em [`.supabase/migrations/`](./.supabase/migrations/) em ordem (`0001` até `0005`) no SQL Editor do Supabase (ou via Supabase CLI):

1. `0001_create_accounts.sql`
2. `0002_create_products.sql`
3. `0003_create_products_feedbacks.sql`
4. `0004_add_price_to_products.sql`
5. `0005_add_ai_summary_to_products.sql`

### 5. Iniciar o servidor de desenvolvimento

```bash
bun run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## 🤖 Configurando o N8N (Automação de Produtos)

O **engageAI** expõe o endpoint `POST /api/v1/products` para cadastro e atualização automática de produtos (com deduplicação por `external_link`). Você pode usar o **n8n** para alimentar o catálogo automaticamente.

### 1. Subir o n8n localmente (opcional)

Com **npx**:
```bash
npx n8n
```

Ou com **Docker**:
```bash
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n
```

Acesse o painel do n8n em [http://localhost:5678](http://localhost:5678).

### 2. Importar o workflow de exemplo

1. No n8n, abra **Workflows → Add workflow → Import from File**.
2. Selecione o arquivo [`docs/n8n/products-sync-workflow.json`](./docs/n8n/products-sync-workflow.json).
3. Se estiver rodando o n8n dentro do Docker e o `engageAI` fora dele (no host), altere a URL do nó **Enviar para engageAI** de `http://localhost:3000/api/v1/products` para `http://host.docker.internal:3000/api/v1/products` (ou para a URL da sua aplicação em produção).
4. Clique em **Execute workflow** para testar o envio.

### 3. Formato esperado pelo `POST /api/v1/products`

```json
{
  "name": "Nome do Produto",
  "description": "Descrição opcional do produto",
  "external_link": "https://exemplo.com/produto",
  "image_url": "https://exemplo.com/imagem.jpg",
  "price": 199.9,
  "score": false
}
```

---

## 🧪 Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `bun run dev` | Inicia o servidor Next.js em modo desenvolvimento com Turbopack |
| `bun run build` | Gera o build de produção |
| `bun run start` | Sobe o servidor em modo produção |
| `bun run lint` | Verifica formatação e lint com o Biome |
| `bun run lint:fix` | Corrige automaticamente lint e formatação com o Biome |
| `bun run format` | Formata os arquivos com o Biome |
| `bun run typecheck` | Executa checagem de tipos com `tsc --noEmit` |
