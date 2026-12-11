# SystemCImob

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 7" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Lucide_React-Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide React" />
</p>

## 1. VISÃO GERAL

O SystemCImob é uma aplicação web proposta para centralizar e facilitar o gerenciamento das atividades de uma imobiliária. A solução foi planejada para apoiar o trabalho de administradores, gerentes e corretores, permitindo organizar cadastros, acompanhar atendimentos, agendar visitas e monitorar propostas e negociações.

## 2. IDENTIFICAÇÃO DO PROJETO

| Informação | Descrição |
|---|---|
| Nome do projeto | SystemCImob |
| Autor | Alex Rafael Lopes Avelino |
| Tipo de sistema | Customer Relationship Management (CRM) / Enterprise Resource Planning (ERP) |
| Área | Gestão comercial e operacional |
| Público-alvo | Imobiliárias, administradores de imóveis, corretores e gestores |
| Instituição | AESA-CESA |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Projeto de Desenvolvimento de Sistemas Web |
| Orientador | Prof. Dennys Cavalcanti Carvalho |

## 3. PERFIS DE ACESSO

O projeto prevê três perfis de acesso:

| Perfil | Responsabilidade geral |
|---|---|
| Administrador | Gerenciamento dos usuários e administração geral do sistema. |
| Gerente | Acompanhamento da operação imobiliária e das atividades dos corretores. |
| Corretor | Atendimento aos clientes, acompanhamento de imóveis, visitas e negociações sob sua responsabilidade. |

## 4. ARQUITETURA E FLUXO DE DADOS

```mermaid
flowchart TB
    subgraph Cliente["Cliente"]
        UI["React 19 + Vite 8 + React Router"]
        CTX["Context API - autenticação e dados"]
        HTTP["Fetch API - serviços HTTP"]
    end

    subgraph Backend["Back-End"]
        API["Node.js 24 + Express 5 - REST API /api/v1"]
        AUTH["JWT + cookies HttpOnly + controle de permissões"]
        RN["Rotas + regras de negócio + validação Zod"]
        IMG["Sharp - processamento de imagens"]
        EMAIL["Nodemailer - recuperação de senha"]
    end

    subgraph Dados["Dados"]
        ORM["Prisma ORM"]
        PG["PostgreSQL 17 - dados e auditoria"]
        FS["Uploads - arquivos WebP"]
    end

    subgraph Externos["Serviços externos"]
        CEP["ViaCEP - consulta de endereços"]
        SMTP["Gmail SMTP - envio de e-mails"]
    end

    UI <--> CTX
    CTX <--> HTTP
    HTTP <-->|HTTP / JSON| API
    API --> AUTH
    AUTH <--> ORM
    AUTH --> RN
    RN <--> ORM
    ORM <--> PG
    RN <--> IMG
    IMG <--> FS
    RN <--> CEP
    RN --> EMAIL
    EMAIL --> SMTP
```

## 5. TECNOLOGIAS UTILIZADAS

| Tecnologia/Ferramenta | Utilização |
|---|---|
| HTML5 | Estrutura do documento da aplicação. |
| CSS3 | Estilização e organização visual da interface. |
| JavaScript (ES Modules) | Lógica e interatividade da aplicação. |
| React 19 | Construção da interface por componentes. |
| React DOM | Renderização da aplicação no navegador. |
| React Router DOM 7 | Gerenciamento das rotas e navegação entre páginas. |
| Vite 8 | Ambiente de desenvolvimento e ferramenta de build. |
| Lucide React | Biblioteca de ícones utilizada na interface. |
| Oxlint | Verificação estática e lint do código. |
| npm | Gerenciamento das dependências e execução dos scripts. |
| Node.js 24 LTS | Ambiente de execução do Back-End. |
| Express 5 | Construção da API REST e gerenciamento das rotas e middlewares. |
| PostgreSQL 17 | Banco de dados relacional e persistência das informações. |
| Prisma ORM 6 | Acesso ao banco de dados, modelagem e migrations. |
| Zod | Validação dos dados recebidos pela API. |
| JSON Web Token (JWT) e cookie-parser | Autenticação e gerenciamento de cookies de sessão. |
| bcryptjs | Geração e verificação de hashes de senhas. |
| Helmet, CORS e express-rate-limit | Cabeçalhos de segurança, controle de origem e limitação de requisições. |
| dotenv | Carregamento das variáveis de ambiente. |
| Nodemailer e Gmail SMTP | Envio de e-mails de recuperação de senha. |
| ViaCEP | Consulta de endereços por CEP. |
| Sharp | Processamento e conversão de imagens para WebP. |
| Fetch API e React Context API | Comunicação com o Back-End e gerenciamento de autenticação e dados. |
| Vitest e Supertest | Testes automatizados do Back-End e da API. |
| Playwright | Testes de ponta a ponta no navegador. |
| OpenAPI | Documentação dos endpoints da API REST. |
| Git e GitHub | Versionamento e hospedagem do código-fonte. |
| pgAdmin | Administração do banco PostgreSQL. |

## 6. ESTRUTURA DO REPOSITÓRIO

```text
SystemCImob/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── 202612100001_init/
│   │   │   │   └── migration.sql
│   │   │   └── migration_lock.toml
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── scripts/
│   │   ├── backup.mjs
│   │   └── desempenho.mjs
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   ├── database/
│   │   │   └── prisma.js
│   │   ├── integrations/
│   │   │   └── email.js
│   │   ├── middlewares/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── comercial.js
│   │   │   ├── disponibilidade.js
│   │   │   ├── gestao.js
│   │   │   ├── imagens.js
│   │   │   ├── relacionamento.js
│   │   │   └── usuarios.js
│   │   ├── services/
│   │   │   ├── permissoes.js
│   │   │   └── seguranca.js
│   │   ├── validators/
│   │   │   └── comercial.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── comercial.test.js
│   │   ├── etapa7.test.js
│   │   ├── gestao.test.js
│   │   └── health.test.js
│   ├── .env.example
│   ├── .gitignore
│   ├── ETAPA2.md
│   ├── ETAPA5.md
│   ├── openapi.json
│   ├── package-lock.json
│   ├── package.json
│   └── vitest.config.js
├── frontend/
│   ├── e2e/
│   │   └── perfis.spec.js
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── logo-systemcimob.png
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   ├── Disponibilidade.jsx
│   │   │   ├── Interface.jsx
│   │   │   └── Layout.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── DadosContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useDados.js
│   │   │   └── usePaginaApi.js
│   │   ├── pages/
│   │   │   ├── ClienteForm.jsx
│   │   │   ├── Clientes.jsx
│   │   │   ├── Corretores.jsx
│   │   │   ├── CorretorForm.jsx
│   │   │   ├── Imoveis.jsx
│   │   │   ├── ImovelForm.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Modulos.jsx
│   │   │   ├── NegociacaoForm.jsx
│   │   │   ├── Negociacoes.jsx
│   │   │   ├── Painel.jsx
│   │   │   ├── PropostaForm.jsx
│   │   │   ├── ProprietarioForm.jsx
│   │   │   ├── Proprietarios.jsx
│   │   │   ├── RecuperarSenha.jsx
│   │   │   ├── RedefinirSenha.jsx
│   │   │   ├── VisitaForm.jsx
│   │   │   └── Visitas.jsx
│   │   ├── routes/
│   │   │   └── Rotas.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── formatar.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── ETAPA7.md
├── ETAPA8-2.md
├── ETAPA8.md
├── OPERACAO.md
├── README.md
└── REVISAO.md
```

## 7. COMO EXECUTAR O PROJETO

## 8. GUIA DE DOCUMENTOS
