# Process Mapper

Aplicação web para mapeamento de processos empresariais. Permite cadastrar áreas, processos hierárquicos, ferramentas, pessoas e documentos, com dashboard de métricas e exportação em PDF/Excel.

## Tecnologias

### Frontend (`/web`)
- **Next.js 16** com App Router e React 19
- **shadcn/ui** + Radix UI + Tailwind CSS 4
- **TanStack React Query** para gerenciamento de estado/servidor
- **React Hook Form** + Zod para validação de formulários
- **Sonner** para notificações toast
- **Lucide React** para ícones

### Backend (`/api`)
- **Fastify 5** como framework HTTP
- **Drizzle ORM** com **SQLite** (better-sqlite3)
- **Swagger/OpenAPI** para documentação da API
- **pdfmake** e **ExcelJS** para exportação de relatórios
- **Zod** para validação

## Estrutura do Projeto

```
├── api/                    # Backend (Fastify)
│   └── src/
│       ├── controllers/    # Handlers das requisições
│       ├── services/       # Regras de negócio
│       ├── repositories/   # Acesso ao banco de dados
│       ├── routes/         # Definição de rotas + schemas Swagger
│       ├── db/             # Schema, migrations e seed
│       ├── app.ts          # Configuração do Fastify
│       ├── server.ts       # Entry point
│       └── swagger.ts      # Configuração do Swagger
│
└── web/                    # Frontend (Next.js)
    └── src/
        ├── app/            # Páginas (App Router)
        │   ├── areas/      # Gerenciamento de áreas
        │   ├── documents/  # Documentos
        │   ├── people/     # Pessoas
        │   ├── search/     # Busca global
        │   └── tools/      # Ferramentas
        ├── components/     # Componentes React
        │   ├── forms/      # Formulários (area, process, tool, person, document)
        │   ├── layout/     # Sidebar, search bar
        │   ├── shared/     # Confirm dialog, empty state
        │   ├── tree/       # Árvore hierárquica de processos
        │   └── ui/         # Componentes shadcn/ui
        ├── lib/            # API client, providers, utils
        └── types/          # Definições TypeScript
```

## Funcionalidades

- **Áreas** - CRUD de áreas/departamentos com contagem de processos
- **Processos** - Mapeamento hierárquico (processos e subprocessos) com visualização em árvore
- **Ferramentas** - Cadastro de sistemas e ferramentas utilizados nos processos
- **Pessoas** - Diretório de colaboradores com cargo, departamento e e-mail
- **Documentos** - Gestão de documentos vinculados aos processos (procedimentos, políticas, formulários)
- **Dashboard** - Métricas e estatísticas gerais do sistema
- **Busca global** - Pesquisa unificada em todas as entidades
- **Exportação** - Relatórios em PDF e Excel com filtro por área

## Banco de Dados

SQLite com as seguintes tabelas:

| Tabela | Descrição |
|--------|-----------|
| `areas` | Áreas/departamentos da empresa |
| `processes` | Processos (hierárquicos via `parent_id`) |
| `tools` | Ferramentas e sistemas |
| `people` | Pessoas/colaboradores |
| `documents` | Documentos |
| `process_tools` | Vínculo N:N entre processos e ferramentas |
| `process_people` | Vínculo N:N entre processos e pessoas (com papel) |
| `process_documents` | Vínculo N:N entre processos e documentos |

## Como Rodar

### Pré-requisitos

- Node.js 18+
- npm

### Backend

```bash
cd api
npm install
npm run db:generate   # Gerar migrations
npm run db:migrate    # Aplicar migrations
npm run db:seed       # Popular banco com dados de exemplo
npm run dev           # Iniciar servidor em http://localhost:3001
```

### Frontend

```bash
cd web
npm install
npm run dev           # Iniciar em http://localhost:3000
```

### Documentação da API

Com o backend rodando, acesse:

- **Swagger UI**: http://localhost:3001/docs
- **OpenAPI JSON**: http://localhost:3001/docs/json

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/areas` | Listar áreas |
| POST | `/api/areas` | Criar área |
| GET | `/api/areas/:id` | Buscar área por ID |
| PUT | `/api/areas/:id` | Atualizar área |
| DELETE | `/api/areas/:id` | Excluir área |
| GET | `/api/areas/:id/tree` | Árvore de processos da área |
| GET | `/api/processes` | Listar processos |
| POST | `/api/processes` | Criar processo |
| GET | `/api/processes/:id` | Buscar processo por ID |
| PUT | `/api/processes/:id` | Atualizar processo |
| DELETE | `/api/processes/:id` | Excluir processo |
| POST | `/api/processes/:id/tools` | Vincular ferramenta |
| DELETE | `/api/processes/:id/tools/:toolId` | Desvincular ferramenta |
| POST | `/api/processes/:id/people` | Vincular pessoa |
| DELETE | `/api/processes/:id/people/:personId` | Desvincular pessoa |
| POST | `/api/processes/:id/documents` | Vincular documento |
| DELETE | `/api/processes/:id/documents/:documentId` | Desvincular documento |
| GET | `/api/tools` | Listar ferramentas |
| POST | `/api/tools` | Criar ferramenta |
| PUT | `/api/tools/:id` | Atualizar ferramenta |
| DELETE | `/api/tools/:id` | Excluir ferramenta |
| GET | `/api/people` | Listar pessoas |
| POST | `/api/people` | Criar pessoa |
| PUT | `/api/people/:id` | Atualizar pessoa |
| DELETE | `/api/people/:id` | Excluir pessoa |
| GET | `/api/documents` | Listar documentos |
| POST | `/api/documents` | Criar documento |
| PUT | `/api/documents/:id` | Atualizar documento |
| DELETE | `/api/documents/:id` | Excluir documento |
| GET | `/api/search?q=` | Busca global |
| GET | `/api/dashboard` | Métricas do dashboard |
| GET | `/api/export/pdf` | Exportar PDF |
| GET | `/api/export/excel` | Exportar Excel |
