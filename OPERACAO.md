# Operação — 1.0 RC1

## Atualização
Pare os servidores. Copie as pastas backend e frontend para a raiz do projeto, como irmãs, preservando .env, uploads e node_modules. Não há migração nem novas dependências. Execute npm test no backend e npm run build no frontend. Inicie ambos com npm run dev. /api/v1/versao retorna 1.0-rc.1.

## Backup (NF-06)
Com o servidor parado para manter banco e imagens consistentes, execute `npm run backup` no backend. O script usa DATABASE_URL do .env, pg_dump em formato customizado e copia uploads. Se pg_dump não estiver no PATH, configure PG_DUMP no .env com o caminho completo do executável instalado pelo PostgreSQL. O destino padrão é backups na raiz do projeto; BACKUP_DIR permite destino externo. Restrinja permissões do diretório no Windows e mantenha cópia externa protegida. Não publique backups. Configure execução diária em janela de manutenção pelo Agendador de Tarefas do Windows, com diretório inicial backend; mantenha pelo menos 30 dias. O script não apaga backups automaticamente; monitore espaço e remova somente cópias que excedam a retenção definida. Agendamento não está instalado automaticamente.

## Restauração
Use pgAdmin para criar um banco vazio separado, por exemplo systemcimob_restore. Selecione Restore no banco novo e o arquivo database.dump (formato Custom). Nunca restaure sobre o banco ativo durante um teste. Copie a pasta uploads do mesmo backup para um diretório separado. Configure uma cópia do backend com DATABASE_URL apontando ao banco restaurado e UPLOAD_DIR apontando às imagens restauradas, porta distinta e SMTP desabilitado. Confira login, registros e imagens. Não exponha esse ambiente. A restauração ainda precisa ser executada pelo operador.

## Desempenho e navegador
Com backend ativo, execute `npm run test:desempenho`. Mede apenas /health, 50 amostras sequenciais após aquecimento; não comprova NF-08 para todas as consultas. Meça também consultas autenticadas representativas e carregamento das telas com dados realistas. Para Firefox, no frontend execute `npx playwright install firefox` e `npx playwright test --browser=firefox --workers=1` com as seis variáveis E2E e ambos servidores ativos. Confirme que não há testes ignorados.

## Segurança
Execute npm audit em cada pasta e avalie os resultados antes de aplicar atualizações. Não use npm audit fix --force indiscriminadamente. Em produção, HTTPS, cookies Secure, origem pública autorizada, acesso restrito ao banco, backups protegidos, gestão de segredos e política de retenção de dados são necessários. Não execute testes de integração sobre dados reais. A revisão não equivale a auditoria OWASP nem certificação LGPD.

## Desempenho comercial autenticado (RC3)
Com a API em execução, configure E2E_ADMIN_EMAIL e E2E_ADMIN_PASSWORD no terminal local, sem compartilhar os valores, e execute `npm run test:desempenho:comercial` em backend. O script usa uma sessão temporária, consulta somente listagens e painel, e encerra a sessão. Login e logout geram os registros normais de auditoria. Cada rota é medida sequencialmente com 50 amostras após 5 aquecimentos. A meta P95 é 500 ms. Não representa teste de carga concorrente ou tempo de tela. Execute `npm audit` no backend e frontend para identificar dependências vulneráveis; não aplique correções forçadas sem revisar compatibilidade.
