<div align="center">

# ⚡ engageAI

**Plataforma moderna em Next.js + TypeScript com autenticação segura, APIs tipadas com tRPC, persistência em Supabase e base preparada para agentes de IA e automações.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![tRPC](https://img.shields.io/badge/tRPC-11-2596BE?style=for-the-badge&logo=trpc&logoColor=white)](https://trpc.io/)
[![Biome](https://img.shields.io/badge/Biome-1.9-60A5FA?style=for-the-badge&logo=biome&logoColor=white)](https://biomejs.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-FBF0DF?style=for-the-badge&logo=bun&logoColor=black)](https://bun.sh/)

</div>

---

## 📌 Visão Geral

O **engageAI** é uma aplicação full-stack construída com foco em tipagem ponta a ponta, validação rigorosa, interface responsiva e segurança no armazenamento de credenciais.

- 📄 **Arquitetura**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 📋 **Especificações**: [specs/sign-up.md](./specs/sign-up.md)

---

## 🛠️ Stack & Tecnologias

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS v4, ShadcnUI, React Hook Form, Zod, React Query, DateFNS |
| **Backend** | Next.js Route Handlers, tRPC, `bcryptjs` (salt + hash), `nanoid`, Mastra.AI *(arquitetura de agentes)* |
| **Banco de Dados** | Supabase (PostgreSQL) |
| **Qualidade & Runtime** | Bun, Biome (lint + formatação), TypeScript strict |
| **Infra & Automação** | Vercel *(hospedagem)*, N8N *(fluxos automatizados)* |

---

## ✅ Funcionalidades Implementadas

### Sign-up (Criação de conta)
- **Interface** em `/auth/sign-up` com validação no client via **React Hook Form + Zod** (nome, sobrenome, e-mail, senha e confirmação de senha) e feedback de erro por campo.
- **Página de sucesso** em `/auth/sign-up/success` após criação da conta.
- **Endpoint REST** `POST /api/v1/sign-up` com respostas estruturadas (`201`, `400` para dados inválidos, `409` para e-mail duplicado).
- **tRPC Router** (`auth.signUp` em `/api/trpc/[trpc]`) compartilhando a mesma camada de serviço.
- **Segurança**: geração de `id` com `nanoid` e senha protegida com salt + hash via `bcryptjs`.

---

## 📁 Estrutura do Projeto

```text
0-engageAI/
├── .supabase/
│   └── migrations/
│       └── 0001_create_accounts.sql   # Tabela accounts no PostgreSQL
├── docs/
│   └── ARCHITECTURE.md                # Visão de arquitetura do projeto
├── specs/
│   ├── _template.md                   # Template de especificações
│   └── sign-up.md                     # Spec da feature de Sign-up
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── trpc/[trpc]/route.ts   # Handler tRPC
    │   │   └── v1/sign-up/route.ts    # Endpoint POST /api/v1/sign-up
    │   ├── auth/
    │   │   └── sign-up/               # Páginas de cadastro e sucesso
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                   # Redireciona / -> /auth/sign-up
    ├── components/
    │   ├── auth/sign-up-form.tsx      # Formulário de criação de conta
    │   ├── providers/app-providers.tsx
    │   └── ui/                        # Componentes ShadcnUI
    ├── lib/
    │   ├── supabase/server.ts         # Cliente admin Supabase
    │   ├── trpc/client.ts
    │   ├── utils.ts
    │   └── validations/sign-up.ts     # Schema Zod compartilhado
    └── server/
        ├── services/create-account.ts # Regra de negócio + bcryptjs
        └── trpc/                      # Setup e routers tRPC
```

---

## 🚀 Como Rodar Localmente

### 1. Instalar dependências

```bash
bun install
```

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` (ou `.env.local`) na raiz do projeto com as credenciais do seu projeto Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

### 3. Aplicar a migração do banco de dados

Execute o SQL em [`.supabase/migrations/0001_create_accounts.sql`](./.supabase/migrations/0001_create_accounts.sql) no SQL Editor do Supabase (ou via Supabase CLI) para criar a tabela `accounts`.

### 4. Iniciar o servidor de desenvolvimento

```bash
bun run dev
```

Acesse [http://localhost:3000](http://localhost:3000) (redireciona automaticamente para `/auth/sign-up`).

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
