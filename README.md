# Coleta Solidária

Aplicação Web desenvolvida para a disciplina **T242 — Desenvolvimento de Plataformas Web (UNIFOR)**, conectando moradores de Fortaleza que desejam descartar materiais recicláveis a catadores e cooperativas da região.

## Arquitetura e Tecnologias

- **Frontend (SPA):** React 19 + Vite + React Router (`frontend/`)
- **Backend (API REST):** Node.js + Express 5 + JWT (`jsonwebtoken`) + hash de senha (`bcryptjs`) + `pg` (`backend/`)
- **Banco de Dados Relacional:** PostgreSQL 17 via Docker Compose (`docker-compose.yml` + scripts SQL em `banco/`)

## Estrutura do Repositório

```text
.
├── .env.example                 # Modelo de variáveis de ambiente (raiz)
├── docker-compose.yml           # Container PostgreSQL 17 com inicialização automática
├── banco/
│   ├── 01_schema.sql            # Criação das tabelas, PKs, FKs, constraints e índices
│   └── 02_seed.sql              # Dados iniciais: guia de materiais e pontos de coleta/cooperativas
├── backend/
│   └── src/
│       ├── config/              # Carregamento de variáveis (.env) e pool do PostgreSQL
│       ├── middlewares/         # autenticarJWT (401), autorizarPerfil (403) e erros
│       ├── validators/          # Validação de dados de entrada (RNF06)
│       ├── controllers/         # authController (implementado) + controllers template
│       ├── routes/              # authRoutes (implementado) + rotas protegidas template
│       ├── app.js               # Configuração do Express
│       └── server.js            # Inicialização da API
└── frontend/
    └── src/
        ├── contexts/            # AuthContext (sessão JWT no cliente)
        ├── services/            # api.js (Authorization: Bearer) e authService.js
        ├── components/          # Layout (menu por perfil + logout), ProtectedRoute, ModulePlaceholder
        └── pages/               # Login, Cadastro, Acesso Negado + dashboards e templates por perfil
```

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto a partir do modelo `.env.example`:

```bash
cp .env.example .env
```

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `POSTGRES_USER` | Usuário do PostgreSQL | `coleta` |
| `POSTGRES_PASSWORD` | Senha do PostgreSQL | `coleta_senha_segura` |
| `POSTGRES_DB` | Nome do banco de dados | `coleta_solidaria` |
| `DB_HOST` | Host do banco de dados | `localhost` |
| `DB_PORT` | Porta exposta do PostgreSQL | `5432` |
| `PORT` | Porta da API backend | `3001` |
| `FRONTEND_URL` | Origem permitida no CORS | `http://localhost:5173` |
| `JWT_SECRET` | Chave secreta para assinatura dos tokens JWT | `chave_secreta_forte` |
| `JWT_EXPIRES_IN` | Tempo de expiração do token JWT | `8h` |
| `GEMINI_API_KEY` | Chave da API do Google AI/Gemini (Módulo 5 — somente backend) | *(opcional até RF17)* |
| `VITE_API_URL` | *(Opcional, em `frontend/.env`)* URL base da API consumida pelo frontend | `http://localhost:3001/api` |

> **Segurança (RNF05):** O arquivo `.env` está listado no `.gitignore` e nunca deve ser enviado ao repositório.

## Como Configurar e Executar

### 1. Banco de Dados (PostgreSQL via Docker)

Com o Docker instalado e o arquivo `.env` criado na raiz, suba o banco de dados:

```bash
docker compose up -d
```

Na primeira inicialização, o PostgreSQL executa automaticamente os scripts em `banco/`:
- `banco/01_schema.sql`: cria as tabelas `usuarios`, `tipos_material`, `coletas`, `coleta_materiais`, `historico_pontos` e `pontos_coleta`.
- `banco/02_seed.sql`: popula os 5 materiais recicláveis (com descrição, dicas de separação e fator de CO₂) e 6 cooperativas/ecopontos de Fortaleza.

> Caso precise recriar o banco do zero para reaplicar os scripts SQL:
> ```bash
> docker compose down -v
> docker compose up -d
> ```

### 2. Backend (API REST)

```bash
cd backend
npm install
npm run dev
```

A API ficará disponível em `http://localhost:3001` (verifique a saúde em `GET http://localhost:3001/api/health`).

Os testes de integração (`backend/test/`) usam o banco configurado no `.env`. O PostgreSQL precisa estar no ar. Eles criam e apagam os próprios dados de teste:

```bash
cd backend
npm test
```

### 3. Frontend (React + Vite)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

A aplicação Web ficará disponível em `http://localhost:5173`.

## Endpoints Disponíveis

### Autenticação e Perfis (Módulo 1 — Implementado)

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Público | Verifica status da API e conexão com PostgreSQL |
| `POST` | `/api/auth/register` | Público | **RF01** — Cadastra usuário (`MORADOR` ou `CATADOR`) com senha em hash bcrypt (`201`) |
| `POST` | `/api/auth/login` | Público | **RF02** — Autentica usuário e retorna token JWT com `id`, `perfil` e expiração (`200`) |
| `POST` | `/api/auth/logout` | JWT | **RF03** — Confirma logout stateless (`200`) |
| `GET` | `/api/auth/me` | JWT | **RF04** — Retorna dados atualizados do usuário autenticado (`200`) |

### Gestão de Coletas — Catador (Módulo 3 — Implementado)

Todas exigem JWT com perfil `CATADOR` (`401` sem token, `403` para outro perfil).

| Método | Rota | Requisito | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/coletas/disponiveis?bairro=` | RF08 | Coletas `PENDENTE` com materiais e nome do morador. O filtro `bairro` é opcional e ignora maiúsculas/minúsculas. Também devolve `bairrosDisponiveis` (bairro e quantidade) para montar o filtro |
| `PATCH` | `/api/coletas/:id/aceitar` | RF09 | Aceita uma coleta `PENDENTE` (`200`). Retorna `404` se a coleta não existir e `409` se já foi aceita, concluída ou cancelada. O aceite é atômico: em aceites simultâneos só um catador consegue |
| `GET` | `/api/coletas/em-andamento` | RF10 (apoio) | Coletas `ACEITA` pelo catador logado, aguardando conclusão |
| `PATCH` | `/api/coletas/:id/concluir` | RF10 / RF13 | Corpo: `{ "materiais": [{ "tipo_material_id": 1, "peso_kg": 2.5 }] }`. É obrigatório informar o peso (0 a 1000 kg) de **todos** os materiais declarados na coleta, e o total precisa ser maior que zero. Numa única transação: grava os pesos, marca a coleta como `CONCLUIDA` e credita os pontos ao morador (`usuarios.pontos` + `historico_pontos`). Retorna `403` se a coleta não for do catador e `409` se não estiver `ACEITA` |
| `GET` | `/api/coletas/historico` | RF11 | Coletas concluídas pelo catador (com peso por material e `total_kg`) e `resumo` (`totalColetas`, `totalKg`, `porMaterial`) |

> **Pontuação (RF13):** a regra fica em `backend/src/services/pontuacaoService.js` (hoje são **10 pontos por kg**, com arredondamento). Ela pertence ao Módulo 4 e pode ser ajustada ali sem mexer no Módulo 3.

### Rotas Template dos Demais Módulos (Protegidas por RF04 — Retornam `501` até implementação)

| Método | Rota | Perfil Permitido | Requisito |
| --- | --- | --- | --- |
| `POST` | `/api/coletas` | `MORADOR` | RF05 |
| `GET` | `/api/coletas/minhas` | `MORADOR` | RF06 |
| `PATCH` | `/api/coletas/:id/cancelar` | `MORADOR` | RF07 |
| `GET` | `/api/impacto/meu` | `MORADOR` | RF12 / RF13 |
| `GET` | `/api/impacto/ranking` | `MORADOR` | RF14 |
| `GET` | `/api/educacao/guia` | `MORADOR`, `CATADOR` | RF15 |
| `GET` | `/api/educacao/pontos-coleta` | `MORADOR`, `CATADOR` | RF16 |
| `POST` | `/api/educacao/assistente-ia` | `MORADOR`, `CATADOR` | RF17 |

## Divisão de Tarefas

| Integrante | Módulo | Requisitos | Status / Arquivos Principais |
| --- | --- | --- | --- |
| **Integrante 1 (Alzir Lima)** | Autenticação, Perfis e Banco de Dados | RF01, RF02, RF03, RF04, RNF03–RNF06 | **Implementado:** `banco/`, `backend/src/middlewares/authMiddleware.js`, `backend/src/controllers/authController.js`, `backend/src/routes/authRoutes.js`, `frontend/src/contexts/AuthContext.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `Layout.jsx` |
| **Integrante 2** | Agendamento de Coleta (Morador) | RF05, RF06, RF07 | **Template pronto:** `backend/src/controllers/coletasController.js` (funções de morador) e `frontend/src/pages/morador/AgendarColetaPage.jsx`, `MinhasColetasPage.jsx` |
| **Integrante 3** | Gestão de Coletas (Catador) | RF08, RF09, RF10, RF11 | **Implementado:** `backend/src/controllers/coletasController.js` (funções de catador), `backend/src/validators/coletasCatadorValidator.js`, `backend/src/services/pontuacaoService.js`, `backend/test/coletasCatador.test.js`, `frontend/src/services/coletasCatadorService.js` e `frontend/src/pages/catador/` (`ColetasDisponiveisPage.jsx`, `HistoricoColetasPage.jsx`, `ConcluirColetaForm.jsx`, `ColetaInfo.jsx`) |
| **Integrante 4** | Impacto Ambiental e Gamificação | RF12, RF13, RF14 | **Template pronto:** `backend/src/controllers/impactoController.js` e `frontend/src/pages/morador/ImpactoGamificacaoPage.jsx` |
| **Integrante 5** | Informações, Educação e IA | RF15, RF16, RF17 | **Template pronto:** `backend/src/controllers/educacaoController.js` e `frontend/src/pages/morador/EducacaoPontosPage.jsx` |
