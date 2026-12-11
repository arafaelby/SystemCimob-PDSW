# Etapa 8 — entrega parcial técnica
- Disponibilidade semanal na edição do corretor, persistida na tabela existente. Administrador e Gerente podem editar; sem horários cadastrados continua sem restrição semanal. Visitas existentes não são alteradas retroativamente.
- Testes Supertest adicionais: gerente e disponibilidade. Total esperado: 12. Não executados neste ambiente.
- Proteção de rotas administrativas também na interface. API continua sendo autoridade de autorização.
- Histórico com paginação real de 20 registros; demais listagens ainda carregam conjuntos completos no contexto.
- Recuperação SMTP já implementada na etapa anterior. Configure SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD e SMTP_FROM no .env local conforme seu provedor. Nunca compartilhe credenciais. Teste com conta de teste e caixa de e-mail própria. Token expira em 30 minutos, uso único; sessões anteriores revogadas.
- Playwright: com ambos servidores ativos, no frontend execute `npm install -D @playwright/test`, `npx playwright install chromium`, configure localmente as variáveis E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD, E2E_GERENTE_EMAIL/E2E_GERENTE_PASSWORD, E2E_CORRETOR_EMAIL/E2E_CORRETOR_PASSWORD e execute `npx playwright test e2e`. Sem credenciais os casos são ignorados. Não foram executados aqui.
- Pendentes: paginação das outras telas, históricos adicionais, validação SMTP real, execução Playwright, revisão final de segurança e documentação OpenAPI. Não há alteração de schema ou migration.
