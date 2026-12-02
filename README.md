<div align="center">

# ⚡ engageAI

**Modern Next.js + TypeScript platform featuring a product catalog, community reviews, AI-powered review summaries with Mastra + OpenRouter, secure authentication, and Supabase persistence.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![tRPC](https://img.shields.io/badge/tRPC-11-2596BE?style=for-the-badge&logo=trpc&logoColor=white)](https://trpc.io/)
[![Mastra](https://img.shields.io/badge/Mastra.AI-Agents-10B981?style=for-the-badge)](https://mastra.ai/)
[![OpenRouter](https://img.shields.io/badge/OpenRouter-LLM_Router-6467F2?style=for-the-badge&logo=openrouter&logoColor=white)](https://openrouter.ai/)
[![Biome](https://img.shields.io/badge/Biome-1.9-60A5FA?style=for-the-badge&logo=biome&logoColor=white)](https://biome.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-FBF0DF?style=for-the-badge&logo=bun&logoColor=black)](https://bun.sh/)

</div>

---

## 📌 Overview

**engageAI** is a full-stack application built with a focus on end-to-end type safety, strict validation, a responsive interface, secure credential storage, and AI-generated review summaries powered by AI agents.

- 📄 **Architecture**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 📋 **Specifications**: [specs/sign-up.md](./specs/sign-up.md)

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS v4, ShadcnUI, React Hook Form, Zod, React Query, DateFNS |
| **Backend** | Next.js Route Handlers, tRPC, `bcryptjs` (salt + hash), `nanoid`, Mastra.AI + OpenRouter (`openrouter/openrouter/free`) |
| **Database** | Supabase (PostgreSQL) |
| **Quality & Runtime** | Bun, Biome (lint + formatting), TypeScript strict |
| **Infra & Automation** | Vercel *(hosting)*, N8N *(automated workflows)* |

---

## ✅ Implemented Features

### Authentication (Sign-up, Sign-in, and Session)
- **Sign up (`/auth/sign-up`)**: client- and server-side validation via **React Hook Form + Zod**, account creation via `POST /api/v1/sign-up` and tRPC (`auth.signUp`), salted + hashed passwords via `bcryptjs`, and automatic sign-in after registration.
- **Sign in (`/auth/sign-in`)**: authentication via `POST /api/v1/sign-in` and sign out via `POST /api/v1/sign-out` with signed session cookies (`SESSION_SECRET`).

### Product Catalog (`/`)
- **Public listing** with pagination and infinite scroll (`GET /api/v1/products`).
- **Price support** in BRL (`formatPriceBRL`), displayed on product cards and on the product details page, plus product creation/upsert via `POST /api/v1/products` (deduplication by `external_link`).

### Community Reviews (`/products/[id]`)
- **Product details page** displaying image, average rating, price, description, and external link.
- **Authenticated review submission** (`POST /api/v1/products/[id]/feedbacks`) with a 1-to-5-star rating and comment, plus an ordered list with avatar and relative timestamp (`date-fns`).

### AI Review Summary (Mastra + OpenRouter)
- **Mastra agent (`product-summary-agent`)** configured in `src/mastra/agents/product-summary-agent.ts` using `openrouter/openrouter/free` to synthesize all comments and ratings for each product into an objective overall summary.
- **Dedicated endpoint** `GET /api/v1/products/[id]/summary` with Supabase persistence (`ai_summary`) and automatic updates on every new review (or on demand via `?refresh=true`).
- **AI-highlighted section** (`ProductAiSummary`) rendered between product details and community reviews, with loading state, manual refresh, and empty-reviews handling.

---

## 📁 Project Structure

```text
0-engageAI/
├── .supabase/
│   └── migrations/
│       ├── 0001_create_accounts.sql            # accounts table
│       ├── 0002_create_products.sql            # products table
│       ├── 0003_create_products_feedbacks.sql  # products_feedbacks table
│       ├── 0004_add_price_to_products.sql      # price column in products
│       └── 0005_add_ai_summary_to_products.sql # AI summary columns in products
├── docs/
│   ├── ARCHITECTURE.md                         # Project architecture overview
│   └── n8n/
│       └── products-sync-workflow.json         # Sample workflow to import into n8n
├── specs/                                      # Feature specifications
└── src/
    ├── app/
    │   ├── (platform)/
    │   │   ├── page.tsx                        # Public product catalog
    │   │   └── products/[id]/page.tsx          # Details, AI summary, and reviews
    │   ├── api/
    │   │   ├── trpc/[trpc]/route.ts            # tRPC handler
    │   │   └── v1/
    │   │       ├── products/                   # REST endpoints for products, feedbacks, and AI summary
    │   │       ├── sign-in/route.ts
    │   │       ├── sign-out/route.ts
    │   │       └── sign-up/route.ts
    │   └── auth/                               # Sign-in and sign-up pages
    ├── components/
    │   ├── auth/                               # Authentication forms
    │   ├── feedback/                           # Details, AI summary, list, and form
    │   ├── layout/                             # Platform header
    │   ├── products/                           # Product grid and cards
    │   ├── providers/app-providers.tsx
    │   └── ui/                                 # ShadcnUI components
    ├── lib/
    │   ├── auth/session.ts                     # Cookie-based session management
    │   ├── supabase/server.ts                  # Supabase admin client
    │   ├── trpc/client.ts
    │   ├── utils.ts
    │   └── validations/                        # Shared Zod schemas
    ├── mastra/
    │   ├── index.ts                            # Mastra instance
    │   └── agents/product-summary-agent.ts     # Review summary agent
    └── server/
        ├── services/                           # Business logic and AI summary service
        └── trpc/                               # tRPC setup and routers
```

---

## 🚀 Running Locally

### Prerequisites
- **Bun** `>= 1.1` (or Node.js `>= 20`)
- A **Supabase** account (PostgreSQL project created)
- An **OpenRouter** account (for AI summary generation)

### 1. Install dependencies

```bash
bun install
```

### 2. Get your OpenRouter API key (`OPENROUTER_API_KEY`)

The review summary agent (`product-summary-agent`) uses **Mastra** connected to the free `openrouter/openrouter/free` model. To generate your key:

1. Go to [openrouter.ai](https://openrouter.ai/) and sign in (or create an account).
2. Open the keys page at [openrouter.ai/keys](https://openrouter.ai/keys) (or **Settings → API Keys**).
3. Click **Create API Key**, give it a name (e.g., `engageAI`), and copy the generated key (`sk-or-v1-...`).
4. Paste the key into the `OPENROUTER_API_KEY` variable in your `.env` file.

### 3. Configure environment variables

Create a `.env` (or `.env.local`) file at the project root with your Supabase credentials, session secret, and OpenRouter API key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SESSION_SECRET=generate-a-secure-random-string-here
OPENROUTER_API_KEY=sk-or-v1-your-openrouter-key
```

> You can generate a secure `SESSION_SECRET` by running `openssl rand -base64 32`.

### 4. Apply database migrations

Run the SQL files in [`.supabase/migrations/`](./.supabase/migrations/) in order (`0001` through `0005`) in the Supabase SQL Editor (or via the Supabase CLI):

1. `0001_create_accounts.sql`
2. `0002_create_products.sql`
3. `0003_create_products_feedbacks.sql`
4. `0004_add_price_to_products.sql`
5. `0005_add_ai_summary_to_products.sql`

### 5. Start the development server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🤖 Setting Up N8N (Product Automation)

**engageAI** exposes the `POST /api/v1/products` endpoint for automatic product creation and updates (with deduplication by `external_link`). You can use **n8n** to feed the catalog automatically.

### 1. Run n8n locally (optional)

With **Docker Compose** (recommended, uses [`compose.yml`](./compose.yml) and [`docker/n8n/Dockerfile`](./docker/n8n/Dockerfile)):
```bash
docker compose up -d --build
```

With **npx**:
```bash
npx n8n
```

Access the n8n dashboard at [http://localhost:5678](http://localhost:5678).

### 2. Import the sample workflow

1. In n8n, open **Workflows → Add workflow → Import from File**.
2. Select [`docs/n8n/products-sync-workflow.json`](./docs/n8n/products-sync-workflow.json).
3. If running n8n inside Docker and `engageAI` on the host machine, change the URL in the **Enviar para engageAI** node from `http://localhost:3000/api/v1/products` to `http://host.docker.internal:3000/api/v1/products` (or your production app URL).
4. Click **Execute workflow** to test the request.

### 3. Expected payload for `POST /api/v1/products`

```json
{
  "name": "Product Name",
  "description": "Optional product description",
  "external_link": "https://example.com/product",
  "image_url": "https://example.com/image.jpg",
  "price": 199.9,
  "score": false
}
```

---

## 🧪 Available Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` | Starts the Next.js development server with Turbopack |
| `bun run build` | Builds the application for production |
| `bun run start` | Starts the production server |
| `bun run lint` | Checks formatting and linting with Biome |
| `bun run lint:fix` | Automatically fixes lint and formatting issues with Biome |
| `bun run format` | Formats files with Biome |
| `bun run typecheck` | Runs type checking with `tsc --noEmit` |
