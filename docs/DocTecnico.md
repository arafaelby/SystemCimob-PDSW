# 5 DOCUMENTAÇÃO TÉCNICA

## 5.1 ARQUITETURA DO SISTEMA

Este capítulo descreve a macroestrutura do SystemCImob, a organização de seus componentes, as tecnologias utilizadas, os mecanismos de persistência de dados, as integrações externas e as práticas de desenvolvimento da aplicação web destinada à gestão comercial e operacional de imobiliárias.

A macroestrutura do sistema segue o modelo cliente-servidor, com separação entre apresentação, aplicação e persistência. O frontend é uma aplicação web de página única (SPA), enquanto o backend adota uma arquitetura monolítica modular, na qual os módulos de negócio são executados em um único processo de servidor Express e compartilham um banco de dados PostgreSQL.

A escolha do monólito modular reduz a complexidade de implantação e comunicação entre módulos, favorecendo a manutenção de um projeto acadêmico com operações relacionadas, como o cadastro de imóveis, visitas e negociações. A separação entre cliente e servidor permite que a interface evolua sem assumir a responsabilidade pela integridade dos dados ou pela autorização das operações.

### 5.1.1 Segmentação da Arquitetura

1. Camada de apresentação: localizada em frontend/src, reúne páginas, componentes React, estilos, contextos e hooks. As páginas recebem as ações dos usuários e os serviços HTTP encaminham os dados à API. O contexto de autenticação mantém o estado da sessão na interface, sem substituir as verificações do servidor.

2. Camada de comunicação e aplicação: backend/src/app.js configura o Express e registra os módulos de rotas. Os middlewares verificam a origem, a autenticação e as permissões antes da execução das operações protegidas. Os validadores Zod verificam os parâmetros e os dados recebidos.

3. Lógica de negócio: concentrada principalmente em backend/src/routes, com funções auxiliares em services e validators. Os módulos comercial, relacionamento e gestão executam regras de imóveis, clientes, visitas, propostas e negociações. Não existe uma camada de domínio independente; parte das regras é implementada diretamente nas rotas.

4. Camada de persistência: backend/src/database/prisma.js disponibiliza o Prisma Client, utilizado pelas rotas e serviços para consultar e alterar o PostgreSQL. O schema, as migrations e o seed ficam em backend/prisma. Transações agrupam operações relacionadas e preservam a consistência dos registros.

# 5. Integrações externas: backend/src/integrations/email.js centraliza o envio de recuperação de

senha; as rotas de imóveis e imagens integram ViaCEP e armazenamento de arquivos. O servidor processa essas operações e devolve os resultados à interface, sem expor as credenciais dos provedores.

O fluxo inicia-se em uma página React, passa pelo serviço HTTP, pelos middlewares e pela rota correspondente. A rota valida os dados, aplica as regras de negócio e utiliza o Prisma ou uma integração externa. O resultado é retornado pela API e é apresentado ao usuário.

## 5.2 TECNOLOGIAS UTILIZADAS

### 5.2.1 Frontend

- JavaScript (ES Modules): linguagem de programação utilizada na lógica dos componentes, formulários e operações assíncronas.

- HTML5 e CSS3: linguagem de marcação e linguagem de estilos utilizadas para estruturar e apresentar a interface.

- React 19 e React DOM: bibliotecas JavaScript para composição de interfaces reativas e renderização no navegador. Os componentes reutilizáveis evitam a repetição de estruturas visuais.

- React Router DOM 7: biblioteca de roteamento que organiza a navegação entre páginas públicas e protegidas.

- Vite 8: ferramenta de desenvolvimento e build, responsável pelo servidor local, atualização de módulos e geração dos arquivos estáticos.

- Lucide React: biblioteca de ícones utilizada nos menus, botões e ações da interface.

- Context API e Fetch API: recursos nativos do React e do navegador, respectivamente, empregados para compartilhar estado e realizar requisições HTTP. Funções auxiliares em utils organizam a formatação de dados.

### 5.2.2 Backend

- JavaScript e Node.js 24 LTS: linguagem e ambiente de execução utilizados para processar requisições e operações assíncronas no servidor.

- Express 5: framework web que fornece roteamento HTTP, middlewares e tratamento de erros para a API REST.

- Zod: biblioteca de validação de esquemas, utilizada para verificar dados cadastrais, parâmetros e configurações de ambiente.

- jsonwebtoken e cookie-parser: bibliotecas utilizadas para emitir e verificar JWT e interpretar cookies HTTP.

- bcryptjs: biblioteca de hash de senhas, utilizada para armazenar e verificar credenciais sem conservar a senha em texto puro.

- Helmet, cors e express-rate-limit: middlewares de segurança que configuram cabeçalhos HTTP, controlam origens e limitam requisições.

- dotenv: biblioteca de carregamento de variáveis de ambiente.

- Sharp: biblioteca de processamento de imagens, responsável pela validação, redimensionamento e conversão para WebP.

- Nodemailer: biblioteca de envio de e-mails por SMTP. O ambiente online utiliza a API HTTPS do Brevo.

- Cloudinary SDK: biblioteca cliente do serviço de armazenamento de imagens, utilizada para enviar, recuperar e excluir arquivos no ambiente online.

### 5.2.3 Banco de Dados

- PostgreSQL 17: sistema gerenciador de banco de dados (SGBD) relacional utilizado para persistir os registros comerciais e administrativos. Chaves primárias, estrangeiras, restrições de unicidade e restrições CHECK complementam as validações do servidor.

- Prisma ORM 6.19.0: ferramenta de mapeamento objeto-relacional que gera o Prisma Client a partir de schema.prisma. Permite consultar registros, navegar por relacionamentos e executar transações sem escrever manualmente cada consulta SQL. As migrations registram a evolução do esquema e o seed inicializa catálogos, permissões e o administrador inicial.

- A estrutura possui 38 tabelas da aplicação e uma tabela interna de controle de migrations. O banco local e o banco online são independentes; os dados não são transferidos automaticamente entre eles.

### 5.2.4 Ferramentas de Apoio

- Visual Studio Code: edição do código.

- Git e GitHub: versionamento e armazenamento do código-fonte.

- pgAdmin 4: administração e consulta do PostgreSQL.

- npm: gerenciamento de dependências.

- ChatGPT: apoio ao desenvolvimento da documentação e instruções.

- Vitest (3.2.7) e Supertest (7.3.2): testes do servidor.

- Playwright: testes de navegação por perfil.

- Oxlint (1.97.0): análise do código frontend.

- OpenAPI: Descrição dos endpoints no arquivo backend/openapi.json.

- Vercel e Render: Implantação do frontend, backend e banco de dados no ambiente online.

### 5.2.5 Padrões Adotados

1. Singleton (instância compartilhada por módulo): em backend/src/database/prisma.js, uma única instância de PrismaClient é criada e exportada. Os módulos importam essa instância em vez de criar um cliente por requisição. O comportamento decorre do cache de módulos ES, não de uma classe Singleton formal, e evita a criação desnecessária de pools de conexão no mesmo processo.

2. Middleware / Chain of Responsibility (cadeia de responsabilidades): o Express executa uma sequência de funções antes da rota. Em backend/src/middlewares/auth.js, autenticar verifica a sessão e permitir(código) verifica a permissão. Cada função encaminha a requisição com next() ou interrompe o fluxo com erro, evitando repetir a lógica de segurança em cada operação.

3. Factory Function (função fábrica): permitir(código) recebe um código de permissão e devolve um middleware configurado para essa verificação. A função permite reutilizar a mesma lógica de autorização em diferentes rotas, sem criar implementações específicas para cada permissão. Trata-se de uma função fábrica, não do padrão Factory Method baseado em herança.

4. Injeção de dependência manual: a função serial(db, fn), em backend/src/services/seguranca.js, recebe o cliente de banco e a função de operação como argumentos. Assim, o auxiliar de transação não precisa instanciar seu próprio Prisma Client. A aplicação não utiliza um contêiner de injeção de dependências.

### 5.2.6 Boas Práticas e Convenções

- SOLID: o princípio da responsabilidade única (SRP) é aplicado na separação entre configuração do ambiente, conexão com o banco, validação e autenticação. Por exemplo, prisma.js cria o cliente de persistência e auth.js concentra verificações de acesso. A função serial(db, fn) também reduz o acoplamento ao receber suas dependências por parâmetros. Isso não representa uma aplicação integral do DIP, pois as rotas ainda importam diretamente o Prisma Client.

- Clean Code: nomes como autenticar, permitir, hashSenha e enviarRecuperacao expressam a finalidade das funções. A extração de funções auxiliares evita duplicação e favorece responsabilidades específicas. Existem, entretanto, rotas extensas e trechos compactados; não se afirma que todo o código esteja integralmente aderente ao Clean Code.

- DTOs (Data Transfer Objects): a aplicação utiliza objetos JavaScript de transferência de dados, sem classes DTO formais. Em services/seguranca.js, selecao restringe os campos consultados e publico(u) constrói a representação pública do usuário, sem incluir o hash da senha. Os esquemas Zod delimitam os dados de entrada. Esse encapsulamento é aplicado em operações específicas, não uniformemente em todas as entidades.

- Tratamento de erros e exceções: app.js registra um middleware global de erro do Express. Erros de validação Zod retornam HTTP 400 com campos inválidos; violações de unicidade e vínculos do Prisma retornam 409. Falhas internas retornam mensagem genérica, sem stack trace ao cliente. O serviço HTTP do frontend interpreta message e campos e encaminha a falha para tratamento pela interface.

- Versionamento semântico: o projeto utiliza Git e mensagens de commit com prefixos como feat e docs. A versão da API na cópia RC3 é 1.0-rc.3, enquanto package.json do backend declara 0.1.0. A existência de tags Git como v1.0.0 não foi confirmada.

- Padrão de resposta da API: as operações bem-sucedidas retornam objetos, listas ou estruturas de paginação em JSON, conforme o endpoint. Erros normalmente utilizam o campo message e, nas validações, campos. Não existe um envelope universal data/error/message. Respostas 204 não possuem corpo, e imagens utilizam conteúdo binário.

- Injeção de dependência: a resolução de dependências ocorre principalmente por imports de módulos ES e passagem manual de argumentos. O cliente Prisma é criado em um módulo compartilhado e serial recebe o cliente e a operação. Não há framework de injeção de dependência.

- Mapeamento de objetos: a conversão é manual, utilizando objetos literais e seleções do Prisma. A função publico(u) converte id_usuario em id e extrai o nome do perfil do relacionamento. Não há biblioteca de mapeamento automático nem uma camada de DTOs universal.

- Segurança básica: dotenv e .env mantêm configurações e segredos fora do código público. As senhas são protegidas por hash bcryptjs, e os tokens de recuperação são armazenados por hash SHA-256. O JWT é assinado, não criptografado. Cookies HttpOnly, SameSite e Secure em produção, verificação de origem e HTTPS no ambiente online complementam a proteção. Não há comprovação de criptografia de todos os dados pessoais armazenados no banco.

### 5.2.7 Requisitos de Infraestrutura

- Desenvolvimento: Windows 10/11, Node.js 24 LTS, npm, PostgreSQL 17, Git e navegador atualizado.

- Hardware recomendado: processador de dois núcleos, 8 GB de RAM e espaço para dependências, banco e imagens (estimativa).

- Configuração: banco de dados PostgreSQL ativo, dependências do projeto instaladas e variáveis de ambiente configuradas no arquivo .env.

- Conectividade: acesso à internet para utilização dos serviços externos integrados ao sistema.

### 5.2.8 APIs e Integrações

- ViaCEP: Consulta de endereços a partir de CEP informado no cadastro de imóveis. O backend intermedeia a consulta e retorna os dados disponíveis para preenchimento do formulário.

- Cloudinary: Armazenamento persistente das imagens online, independente do sistema de arquivos temporário do Render. O backend processa imagens JPEG, PNG ou WebP de até 3 MB, redimensiona para até 2.000 pixels por dimensão e converte para WebP. A referência do arquivo permanece no banco de dados.

- Brevo: Envio de e-mails transacionais por API HTTPS no ambiente online. O link direciona à página de redefinição de senha e contém token de uso único com validade de 30 minutos.

- Nodemailer e SMTP: Alternativa de envio no ambiente local, mediante configuração de servidor SMTP e credenciais válidas.

- A recuperação de senha utiliza um token de uso único, com validade de 30 minutos. O armazenamento externo de imagens evita a dependência do sistema de arquivos temporário da hospedagem.

### 5.2.9 Caracterização da API

A plataforma disponibiliza uma API HTTP baseada no estilo arquitetural REST, com prefixo de versão /api/v1. Os recursos são identificados por caminhos de URL e manipulados por métodos HTTP: GET para consultas, POST para criação e ações específicas, PATCH para alterações e DELETE para remoção ou desativação, conforme a entidade.

- Formato de troca de dados: JSON (application/json) para dados estruturados. O upload de imagens utiliza o conteúdo binário do arquivo com o tipo de mídia correspondente; a leitura retorna image/webp.

- Autenticação: cookie de sessão HttpOnly enviado nas requisições com credenciais. O servidor valida o JWT, a sessão persistida e as permissões necessárias.

- Respostas: códigos 200, 201 e 204 indicam sucesso conforme a operação. Códigos 400, 401, 403, 404, 409, 500 e 503 representam falhas de validação, autenticação, autorização, localização, conflito ou disponibilidade. Erros normalmente contêm message e podem conter campos. Não há envelope JSON único para todas as respostas.

## 5.3 REPOSITÓRIO E CÓDIGO-FONTE

O código-fonte é mantido em um único repositório Git, com diretórios independentes para frontend e backend. Cada aplicação possui seu próprio package.json e gerenciamento de dependências. Ver repositório no GitHub

### 5.3.2 Estrutura de pastas

```text
SystemCImob/
├── backend/
│ ├── prisma/ — schema, migrations e seed
│ ├── scripts/ — backup e desempenho
│ ├── src/
│ │ ├── config/ — configuração de ambiente
│ │ ├── database/ — conexão Prisma
│ │ ├── integrations/ — integrações de e-mail
│ │ ├── middlewares/ — autenticação e autorização
│ │ ├── routes/ — endpoints e regras de negócio
│ │ ├── services/ — serviços auxiliares
│ │ ├── validators/ — validação de dados
│ │ ├── app.js
│ │ └── server.js
│ ├── tests/ — testes automatizados
│ ├── .env.example
│ ├── openapi.json
│ └── package.json
├── frontend/
│ ├── e2e/ — testes de ponta a ponta
│ ├── public/ — recursos estáticos
│ ├── src/ — assets, components, context, hooks,
│ │        pages, routes, services, styles e utils
│ ├── package.json
│ ├── vite.config.js
│ └── vercel.json
├── .gitignore
└── README.md
```

### 5.3.3 Conteúdo das pastas principais

O diretório backend/src/routes concentra a maior parte da lógica de negócio e os endpoints; services e validators reúnem funções auxiliares e regras de validação. Middlewares e config contém as verificações de acesso e as configurações do servidor. A persistência está em database e prisma, enquanto tests contém os testes automatizados do backend.

No frontend, src/pages e src/components contêm as telas e componentes reutilizáveis; context e hooks organizam o estado compartilhado, services centraliza a comunicação HTTP e styles e utils contêm estilos e funções auxiliares. Os testes de navegador estão em front-end/e2e. Os arquivos package.json, vite.config.js, vercel.json e .env.example documentam ou controlam a configuração de execução.
