# Etapa 7 — correções
Preserve .env, node_modules, uploads e banco existente. Não há alteração de schema, seed ou dependências. Execute npm test no backend e npm run build no frontend. Os dois testes novos usam registros temporários e limpam somente os IDs criados por eles.
- Carregamento por módulo, indicação de falhas e saída da sessão; não concede permissões adicionais ao corretor. A causa específica do erro original ainda depende de reprodução no ambiente local.
- Histórico geral sem seletor de imóvel, com as cinco colunas originais. Não foi restaurada a exclusão de histórico, para preservar rastreabilidade.
- POST de proprietário com CPF/CNPJ inativo reativa o mesmo ID e atualiza dados; duplicata ativa continua bloqueada.
- CRECI permanece no cadastro profissional.
