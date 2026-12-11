# Etapa 2 — atualização
Pare o servidor (Ctrl+C). Copie os arquivos da pasta backend sobre a pasta existente, preservando .env, node_modules e package-lock.json. O ZIP não contém .env. Não há alteração de schema ou migration. Execute npm run db:seed e npm test dentro de backend; depois npm run dev. O seed sincroniza as permissões dos três perfis e não altera a senha do administrador existente.

## API /api/v1
Requisições mutáveis exigem Origin igual à origem de FRONTEND_URL; o navegador envia esse cabeçalho automaticamente. Use credentials: 'include' no React. Sessão de 8 horas, cookie HttpOnly, SameSite Strict, Secure em produção (HTTPS e frontend/API no mesmo site). Não armazene JWT no localStorage.

- POST /auth/login: {email, senha}; retorna usuario e cookie.
- GET /auth/me: usuario e permissoes.
- POST /auth/logout: 204.
- POST /auth/recuperar-senha: {email}; 202 genérico, 503 se SMTP ausente.
- POST /auth/redefinir-senha: {token, senha}; 204.
- GET /usuarios?pagina=1&limite=20&busca=&ativo=true&id_perfil=1: dados, total, pagina, limite.
- GET /usuarios/perfis: catálogo.
- GET /usuarios/:id: usuário.
- POST /usuarios: {nome,email,senha,id_perfil,ativo} (ativo opcional).
- PATCH /usuarios/:id: campos anteriores opcionais.
- DELETE /usuarios/:id: desativação lógica.

SMTP: acrescente SMTP_HOST, SMTP_PORT=587, SMTP_SECURE=false, SMTP_USER, SMTP_PASSWORD, SMTP_FROM ao .env. Use credenciais de um provedor autorizado, TLS obrigatório. Nunca publique segredos. O link aponta para /redefinir-senha?token=... no frontend; a integração dessa tela ainda está pendente. Sem SMTP não há envio. Os testes de reset inserem token temporário diretamente no banco e não verificam entrega de e-mail.

Testes usam registros temporários no banco configurado e removem apenas esses registros e seus logs ao final. Execute apenas em banco local de desenvolvimento. Testes de integração ainda não executados no ambiente de geração. Limitação: rate limit por IP em memória, adequado a uma instância local; produção distribuída precisa de armazenamento compartilhado. Permissões comerciais são cadastradas, mas endpoints comerciais ainda não existem. A gestão de vínculo corretor/usuário será implementada no módulo de corretores; usuários com vínculo ativo não podem ser desativados ou mudar de perfil até regularização.
