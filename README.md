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

**[Acessar o SystemCImob online](https://systemcimob.vercel.app/)**

Ambiente acadêmico com autenticação. O acesso às funcionalidades exige uma conta autorizada. As credenciais de avaliação online são fornecidas separadamente pelo responsável pelo projeto. Para testar todos os perfis localmente, siga as seções 8 e 9.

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
    subgraph Cliente["Front-End — Vercel (online)"]
        UI["React 19 + Vite 8 + React Router"]
        CTX["Context API - autenticação e dados"]
        HTTP["Fetch API - serviços HTTP"]
    end

    subgraph Backend["Back-End — Render (online)"]
        API["Node.js 24 + Express 5 - REST API /api/v1"]
        AUTH["JWT + cookies HttpOnly + controle de permissões"]
        RN["Rotas + regras de negócio + validação Zod"]
        IMG["Sharp - processamento de imagens"]
        EMAIL["Serviço de recuperação de senha"]
    end

    subgraph Dados["Dados"]
        ORM["Prisma ORM"]
        PG["PostgreSQL 17 - local ou Render"]
        FS["Uploads locais - arquivos WebP"]
    end

    subgraph Externos["Serviços externos"]
        CEP["ViaCEP - consulta de endereços"]
        SMTP["Gmail SMTP - ambiente local"]
        BREVO["Brevo API HTTPS - ambiente online"]
        CLOUD["Cloudinary - imagens autenticadas"]
    end

    UI <--> CTX
    CTX <--> HTTP
    HTTP <-->|HTTP local ou HTTPS via proxy Vercel| API
    API --> AUTH
    AUTH <--> ORM
    AUTH --> RN
    RN <--> ORM
    ORM <--> PG
    RN <--> IMG
    IMG <--> FS
    IMG <--> CLOUD
    RN <--> CEP
    RN --> EMAIL
    EMAIL --> SMTP
    EMAIL --> BREVO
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
| Vercel | Hospedagem do Front-End e proxy das requisições da API. |
| Render | Hospedagem do Back-End e PostgreSQL online. |
| Cloudinary | Armazenamento persistente de imagens online. |
| Brevo | Envio de e-mails transacionais por API HTTPS. |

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
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
├── ETAPA7.md
├── ETAPA8-2.md
├── ETAPA8.md
├── OPERACAO.md
├── README.md
└── REVISAO.md
```

## 7. REQUISITOS

| Requisito | Versão / finalidade |
|---|---|
| [Node.js](https://nodejs.org/) | 24 LTS, com npm |
| [PostgreSQL](https://www.postgresql.org/download/) | 17, com servidor local ativo |
| [pgAdmin](https://www.pgadmin.org/download/) | Administração do banco de dados |
| [Visual Studio Code](https://code.visualstudio.com/) | Editor recomendado |
| [Git](https://git-scm.com/downloads) | Opcional para download ZIP; necessário para clonagem |

No PowerShell, confira `node --version` e `npm --version`. As portas 3000 e 5173 devem estar livres. O PostgreSQL utiliza normalmente a porta 5432. Não é necessário criar contas nos serviços de hospedagem para executar o projeto localmente.

## 8. COMO EXECUTAR O PROJETO

### 8.1. Obter o código-fonte

**Opção 1 — Download manual**

1. Acesse o [repositório](https://github.com/arafaelby/SystemCimob-PDSW).
2. Clique em **Code → Download ZIP**.
3. Extraia o ZIP em uma pasta de sua preferência.
4. Abra o VS Code e selecione **File → Open Folder** (Arquivo → Abrir Pasta).
5. Selecione a pasta extraída que contém `backend` e `frontend`.

**Opção 2 — Clonagem**

Abra o PowerShell do Windows na pasta em que deseja salvar o projeto e execute:

```powershell
git clone https://github.com/arafaelby/SystemCimob-PDSW.git
cd SystemCImob-PDSW
code .
```

Se `code .` não funcionar, abra a pasta clonada manualmente no VS Code.

A partir daqui, utilize o **terminal integrado do VS Code**, em **Terminal → New Terminal**, com PowerShell. Execute os comandos um de cada vez e prossiga somente se não houver erros.

### 8.2. Criar o banco de dados

1. Abra o pgAdmin e conecte-se ao PostgreSQL local usando a senha definida durante a instalação.
2. Expanda **Servers → PostgreSQL → Databases**.
3. Clique com o botão direito em **Databases → Create → Database**.
4. Informe `systemcimob` no campo Database e clique em Save.

Não é necessário criar tabelas manualmente.

### 8.3. Configurar e iniciar o Back-End

No primeiro terminal do VS Code, a partir da raiz do projeto, execute:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

O comando de cópia deve ser usado apenas na primeira configuração, para não sobrescrever um `.env` existente. Gere um segredo JWT:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copie o resultado. No explorador de arquivos do VS Code, abra `backend/.env` (não `.env.example`) e ajuste os seguintes campos:

```dotenv
DATABASE_URL="postgresql://postgres:SUA_SENHA_POSTGRES@localhost:5432/systemcimob?schema=public"
PORT=3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
JWT_SECRET=COLE_O_SEGREDO_GERADO
ADMIN_EMAIL=admin@example.invalid
ADMIN_PASSWORD="DEFINA_UMA_SENHA_LOCAL"
```

- Substitua `SUA_SENHA_POSTGRES` pela senha do PostgreSQL local. Se contiver caracteres especiais, codifique-os na URL (por exemplo, `@` vira `%40`). Se o usuário ou a porta forem diferentes, ajuste-os também.
- Substitua `COLE_O_SEGREDO_GERADO` pelo resultado do comando anterior.
- Defina uma senha própria para `ADMIN_PASSWORD`, com pelo menos 12 caracteres e no máximo 72 bytes. Esse campo é a senha de entrada no sistema, não a senha do PostgreSQL. O e-mail ilustrativo pode ser substituído por outro e-mail válido.
- Deixe as configurações opcionais de SMTP, Brevo e Cloudinary sem credenciais se não for utilizá-las. Nesse caso, as imagens ficam no armazenamento local e a recuperação por e-mail não estará disponível.

Salve com Ctrl+S. Nunca envie o `.env` ao GitHub.

Ainda no terminal `backend`, execute:

```powershell
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

A validação confere o schema, a geração prepara o Prisma Client, a migration cria as tabelas e o seed cria os catálogos, permissões e administrador inicial. O seed não redefine a senha de um administrador já existente.

Mantenha esse terminal aberto. Acesse [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health) no navegador para verificar a resposta da API. Se ocorrer erro P1000, confira as credenciais do PostgreSQL.

### 8.4. Configurar e iniciar o Front-End

Abra um segundo terminal no VS Code. Confira com `Get-Location` se está na raiz do projeto; se estiver em `backend`, execute `cd ..`. Em seguida:

```powershell
cd frontend
npm ci
```

No explorador do VS Code, crie o arquivo `.env.local` dentro de `frontend` com o conteúdo:

```dotenv
VITE_API_URL=http://localhost:3000/api/v1
```

Salve e execute no segundo terminal:

```powershell
npm run dev -- --host localhost --port 5173 --strictPort
```

Mantenha os dois terminais abertos. Se uma porta estiver ocupada, encerre o servidor anterior que você iniciou antes de tentar novamente.

### 8.5. Acessar o sistema e preparar os perfis de teste

Acesse [http://localhost:5173](http://localhost:5173) e entre com o e-mail e a senha definidos em `ADMIN_EMAIL` e `ADMIN_PASSWORD` do Back-End.

O banco novo não contém automaticamente os três usuários de demonstração do ambiente online. Para testar os demais perfis:

1. Entre como administrador e abra o módulo Usuários.
2. Cadastre um usuário Gerente e um usuário Corretor, com e-mails fictícios distintos e senhas locais próprias.
3. No módulo Corretores, cadastre o profissional, informe os campos obrigatórios (incluindo CRECI) e vincule-o ao usuário Corretor. O cadastro deve estar ativo para permitir o login.
4. Saia do sistema e teste o login de cada perfil com as credenciais que você criou.

Para avaliação do ambiente [online](https://systemcimob.vercel.app/), solicite as credenciais ao responsável pelo projeto. As contas online são independentes do banco local.

## 9. TESTES

### 9.1. Testes automatizados do Back-End

Crie no pgAdmin um segundo banco chamado `systemcimob_teste`, seguindo a seção 8.2. Abra um terceiro terminal PowerShell na raiz do projeto (use `Get-Location` para conferir) e execute:

```powershell
cd backend
$env:DATABASE_URL = "postgresql://postgres:SUA_SENHA_POSTGRES@localhost:5432/systemcimob_teste?schema=public"
$env:NODE_ENV = "test"
npm run db:migrate
npm run db:seed
npm test
```

Substitua a senha ilustrativa pela senha local codificada para URL. Os testes utilizam Vitest e Supertest e criam registros de teste. Nunca aponte esse comando para o banco online. Ao concluir, feche esse terceiro terminal para descartar as variáveis temporárias.

### 9.2. Testes de interface (Playwright)

Mantenha os servidores locais ativos e prepare os três perfis conforme a seção 8.5. Abra outro terminal na raiz do projeto e execute:

```powershell
cd frontend
npx playwright install chromium
```

No mesmo terminal, configure as credenciais das contas locais. Copie os comandos como estão e digite os valores reais de cada conta local quando solicitados:

```powershell
$env:E2E_ADMIN_EMAIL=Read-Host "Email do administrador local"
$env:E2E_ADMIN_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host "Senha do administrador local" -AsSecureString)).Password
$env:E2E_GERENTE_EMAIL=Read-Host "Email do gerente local"
$env:E2E_GERENTE_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host "Senha do gerente local" -AsSecureString)).Password
$env:E2E_CORRETOR_EMAIL=Read-Host "Email do corretor local"
$env:E2E_CORRETOR_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host "Senha do corretor local" -AsSecureString)).Password
npx playwright test --headed --workers=1
```

São três testes de login, persistência de sessão, controle de rotas e logout. Sem credenciais, o teste do perfil correspondente é ignorado. Confira se os três passaram. Feche o terminal ao terminar.

### 9.3. Testes de desempenho

Com o Back-End local ativo, abra outro terminal na raiz do projeto:

```powershell
cd backend
$env:API_URL="http://localhost:3000/api/v1"
$env:FRONTEND_URL="http://localhost:5173"
npm run test:desempenho
$env:E2E_ADMIN_EMAIL=Read-Host "Email do administrador local"
$env:E2E_ADMIN_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host "Senha do administrador local" -AsSecureString)).Password
npm run test:desempenho:comercial
```

O script mede o P95 de 50 amostras por endpoint após cinco requisições de aquecimento. A meta interna é 500 ms; o requisito do projeto é de até 3 segundos. O P95 não comprova o tempo máximo nem o carregamento integral das páginas. Feche o terminal após concluir.

Para verificar a compilação do Front-End, execute `npm run build` em um terminal na pasta `frontend`.
