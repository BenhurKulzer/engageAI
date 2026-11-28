# Sign-up (Criação de conta)

TODO

# Escopo

Frontend, backend, banco de dados

# Contexto

Precisamos implementar o fluxo para criação de contas na plataforma, as pessoas precisarão fornecer: Primeiro nome, Sobrenome, Email, Senha, Confirmação de senha.

# Requisitos Funcionais

1. Precisamos adicionar validação no formulário na camada de client
   1.1. Caso o formulário esteja válido, podemos enviar a requisição para a API
2. Campos de nome e sobrenome devem ser separados
3. Precisamos criar uma nova conta no banco de dados na table accounts
   3.1 id: nanoid
   3.2 first_name
   3.3 last_name
   3.4 email
   3.5 password (hashed)
   3.6 salt (hashed)
   3.7 created_at: timestamp
   3.8 updated_at: timestamp
   3.9 active: boolean
4. A requisição deve ser um post para "/api/v1/sign-up" e receber os dados como json no body.
5. Caso tudo de certo, retornar 201. Erros de acordo com validação. (Ex. 400: Ma formatação de dados)

# Requisitos Não Funcionais

- Segurança: precisamos salvar as senhas de forma segura (usando salt e hash)
  - Precisamos receber os dados do cliente de forma secure (usando https - para previnir network sniffing)
- UX/UI: Boa experiencia de uso atraves de uma interface intuitiva, bonita, elegante, moderna e responsiva.
- Performance: O processo de criação de conta deve ser rápido.

# Você deve

- Criar a base do projeto com um endpoint iniciar para criação de conta
- Cria a base do projeto com uma página inicial para a interface de criação de conta
- Configurar as bibliotecas base

# Você não deve

Implementar qualquer outra funcionalidade que nao esteja relacionada com signup e criacao de conta.
Não vamos realizar nenhum tipo de envio de email no momento. Apenas processar a requisição, salvar no banco de dados e retornar sucesso.

# Tecnologias

React, NextJS, React hook form, Zod, Shadcn, Tailwind, Supabase, tRPC, Bun, bcryptjs.

# Criterios de aceite

- Temos uma pagina para criar uma nova conta em '/auth/sign-up'.
- A pagina contem um form com validacao
- A plataforma consegue se comunicar com a API para enviar os dados e receber uma response.
- Estamos informando possiveis erros
  - Mostrar error no input não validado do form
- Estamos informando o sucesso da criacao da conta
  - Navegar para /auth/sign-up/success

# Resultado

Pessoas conseguem criar uma nova conta na plataforma
