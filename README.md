# SystemCImob — 1.0 RC1 (candidata à entrega)
Sistema de gestão imobiliária React/Vite, Express 5, Prisma e PostgreSQL.

## Atualização da versão 9.2
Encerre os servidores. Faça backup do banco e do projeto. Copie backend e frontend sobre as pastas existentes, preservando `.env`, `uploads` e `node_modules`. Não há mudança de schema ou dependências nesta versão. No backend execute `npm test` e `npm run dev`. No frontend execute `npm run build` e `npm run dev`. Acesse http://localhost:5173. A rota `/api/v1/versao` identifica a versão 9.3.

## Instalação inicial
Use Node.js 24 LTS e PostgreSQL 17. Crie um banco vazio. No backend copie `.env.example` para `.env`, configure DATABASE_URL, FRONTEND_URL, ADMIN_EMAIL, ADMIN_PASSWORD (mínimo 12 caracteres) e JWT_SECRET (gere com `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`). Execute `npm ci`, `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`. No frontend execute `npm ci`, `npm run build`, `npm run dev`. Não compartilhe credenciais. Use dados fictícios nos testes.

## Perfis
Administrador: administração de usuários e gestão comercial. Gerente: gestão comercial, painel, auditoria e histórico, sem administração de usuários. Corretor: gestão comercial conforme permissões; clientes e atendimentos próprios. Cadastre primeiro o usuário corretor e depois vincule seu registro profissional ativo com CRECI; antes disso o login é bloqueado.

## SMTP
Preserve a configuração já validada. Gmail: SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, SMTP_SECURE=false, SMTP_USER e SMTP_FROM com o endereço autorizado, SMTP_PASSWORD com a senha de aplicativo. Nunca inclua a senha no ZIP. O link é de uso único, expira em 30 minutos e invalida sessões anteriores após redefinição. Verifique spam. Em produção use URL pública HTTPS, não localhost.

## API
Inventário OpenAPI em `backend/openapi.json`. Os endpoints comerciais ainda possuem esquemas genéricos; consulte os validadores Zod e rotas para contratos completos. Cookie HttpOnly, origem autorizada nas escritas e permissões no servidor. Em produção use HTTPS, backups, proteção de credenciais e armazenamento persistente de uploads.

## Testes
Execute `npm test` no backend, preferencialmente com banco de testes separado e seed aplicado. Na versão 9.2 o usuário confirmou 14 testes aprovados. Para Playwright, com ambos servidores ativos, no frontend execute `npm install -D @playwright/test` e `npx playwright install chromium`. Configure localmente E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD, E2E_GERENTE_EMAIL, E2E_GERENTE_PASSWORD, E2E_CORRETOR_EMAIL, E2E_CORRETOR_PASSWORD com contas de teste. Execute `npx playwright test e2e/perfis.spec.js`. Não compartilhe as credenciais. Testes ignorados não equivalem a aprovação.

## Limitações desta entrega
Paginação visual compartilhada das tabelas (10/25/50), com histórico mantendo paginação própria no servidor. As outras telas ainda carregam todas as páginas da API para preservar relacionamentos e formulários; não é paginação integral no servidor. OpenAPI é inventário inicial, não contrato completo. Build, testes PostgreSQL e Playwright desta versão não executados neste ambiente por falta de dependências locais e banco de teste. A revisão de segurança e conformidade não constitui auditoria completa.

## Etapa 9.4 — validação
O histórico de atendimentos fica em Clientes > Editar cliente > Histórico de atendimentos (RF-13). A paginação local oferece 10, 25 e 50 registros. A rota de versão retorna 9.4. Não houve mudança de schema. Os testes Playwright exigem dependências, servidores ativos e três contas de teste; não foram executados no ambiente de preparação. A paginação integral no servidor e o detalhamento dos contratos OpenAPI continuam pendentes.

## Etapa 9.5 — atualização incremental
A rota de versão retorna 9.5. A tela de proprietários consulta a página selecionada diretamente na API. O contexto global ainda carrega registros para vínculos, formulários e painel; portanto a otimização integral não está concluída. O OpenAPI agora descreve os principais corpos de entrada e parâmetros de paginação; esquemas completos de saída e códigos específicos ainda precisam de revisão. Os três testes Playwright passam a verificar também logout e redirecionamento de rota protegida. Preserve a instalação do Playwright e execute novamente os três testes. Nenhuma alteração de banco ou SMTP.

### Operação e segurança
Em produção, use proxy HTTPS, FRONTEND_URL pública e NODE_ENV=production. Restrinja acesso ao PostgreSQL e ao diretório de uploads. Configure backups diários do banco e uploads, retenção mínima de 30 dias e teste de restauração em ambiente separado. Não inclua .env, senhas ou dados pessoais no repositório. Não execute testes com dados de produção. Consulte REVISAO.md para lacunas de conformidade.

## Etapa 9.6
Atualização sem migração ou novas dependências. Listagens de imóveis, clientes, corretores, visitas e negociações consultam páginas da API, além de proprietários. Busca e filtros dessas listagens são processados no servidor. O contexto global continua carregando registros para formulários, contagens e vínculos; não houve otimização integral. Propostas, usuários e auditoria ainda usam paginação visual. Execute os testes e build antes de usar.

### Atualização 9.7
Preserve `.env`, uploads e banco. Sem nova migração. Execute `npm test` no backend e `npm run build` no frontend. Valide filtros e páginas de propostas, negociações, usuários e auditoria; repita os testes Playwright. Consulte REVISAO.md para limitações.

## Versão atual 1.0 RC1
Consulte OPERACAO.md para atualização, backup, restauração e validação. As seções anteriores são histórico de versões. As principais listagens consultam a API por página, mas o contexto global ainda carrega registros para formulários. Consulte REVISAO.md para pendências.

## Entrega RC2
Atualização incremental sobre RC1 validada pelo usuário. Preserve `.env`, `uploads`, banco e dependências instaladas. Não requer migration ou seed. Consulte REVISAO.md e OPERACAO.md para limites de validação e operação. Execute `npm test` no backend, `npm run build` no frontend e valide navegação entre módulos e edição de registros. Versão API: `1.0-rc.2`.
