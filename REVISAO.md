# Revisão técnica incremental — 9.5

Base: etapa 9.4 e requisitos_atualizado.md, dicionário de dados, relatório técnico e instruções complementares fornecidos. Os resultados de execução anteriores foram informados pelo usuário, não reproduzidos neste ambiente.

| Requisito | Evidência / lacuna |
|---|---|
| RF-01 a RF-04 | Login, perfis, usuários e SMTP implementados; usuário confirmou testes de login e recuperação. |
| RF-05 a RF-09 | CRUD, vínculos, situação e proprietários nas rotas comerciais; testes manuais relatados. |
| RF-10 e RF-11 | Relacionamentos disponíveis; falta validar exibição completa e filtros por proprietário/corretor. |
| RF-12 a RF-16 | Clientes, atendimentos, visitas e históricos implementados; testes manuais relatados, cobertura de transições incompleta. |
| RF-17 a RF-19 | Negociações, propostas e históricos implementados; falta testar todas as transições e contrapropostas. |
| RF-20 | Painel e filtros aprovados manualmente; contexto global ainda carrega todas as páginas. |
| RF-21 | Rota de ajuda existente; conteúdo e interface ainda precisam de conferência. |
| NF-01 e NF-08 | Metas de 3 s e P95 500 ms não medidas. |
| NF-02 e NF-03 | JWT, bcrypt, cookie HttpOnly e Secure em produção; HTTPS real depende da implantação. |
| NF-04 | Helmet, validação Zod, Prisma e parâmetros SQL vinculados; auditoria OWASP e dependências ainda não executadas. |
| NF-05 | Transações e relações Prisma; testes de concorrência e rollback não completos. |
| NF-06 | Backup e retenção de 30 dias exigem configuração operacional e teste de restauração. |
| NF-07 | Controle de acesso e consentimento presentes; conformidade LGPD não certificada. |
| NF-09 e NF-10 | REST/JSON, módulos Express e Prisma; regras ainda concentradas em algumas rotas. |
| NF-11 | Chromium aprovado na 9.4; Firefox ainda não validado. |

RN-01 a RN-35: revisão individual e testes de fronteira ainda necessários. RN-04 deve ser interpretada com a autorização posterior de gerenciamento de imóveis pelo corretor. RN-35 exige mínimo de 8 caracteres, aplicado pelo validador; seed exige 12 para administrador inicial. Exclusão lógica e reativação de proprietário foram aprovadas. Não declarar conformidade integral antes de validar as lacunas.

## Segurança e manutenção
A revisão encontrou autenticação com sessão revogável, verificação de perfil ativo, limite de tentativas, hash de token e senha, checagem de origem nas escritas e validação de imagens. Não foi feita auditoria dinâmica. A paginação global permanece um risco de desempenho e exposição excessiva de dados autorizados. A documentação OpenAPI não substitui os validadores Zod. Não foram executados build, Vitest ou Playwright nesta preparação por ausência de dependências e PostgreSQL configurado.

## Complemento 9.6
Cinco listagens adicionais consultam a API por página. Permanecem as lacunas de contexto global, propostas, usuários, auditoria, OpenAPI completo e validação operacional. Não é versão final certificada. Verificação local: sintaxe Node das rotas modificadas e integridade do pacote; build e testes de integração dependem do ambiente do usuário.

## Complemento 9.7
Listagens de propostas, negociações na tela conjunta, usuários e auditoria consultam páginas da API. Busca e filtros de status/perfil são processados no servidor. Auditoria não é mais carregada no contexto global. Outros dados continuam no contexto para formulários e detalhes; não se afirma paginação integral de todas as consultas. Sintaxe das rotas verificada; build e testes de banco/navegador não executados aqui. As lacunas operacionais e de cobertura anteriores continuam abertas.

## 1.0 RC1
Etapa 9.7 aprovada pelo usuário. Configuração Vitest restringe a descoberta a tests/**/*.test.js. Backup manual de banco e uploads e medição básica de health adicionados; instruções em OPERACAO.md. Não houve alteração de schema ou regras comerciais. Permanecem: contexto global, esquemas OpenAPI exaustivos, revisão individual de regras, testes de desempenho autenticados, Firefox, auditoria de dependências, implantação HTTPS, agendamento e restauração real. Não é certificação integral nem versão final de produção. Scripts verificados por sintaxe; não executados contra PostgreSQL neste ambiente.

## 1.0 RC2 — revisão de entrega
Resultados informados pelo usuário: RC1, 14 testes backend, build, health desempenho, backup e restauração em banco separado (39 tabelas); Firefox três perfis aprovados, corretor somente após repetição. Não reproduzidos neste ambiente.

Alterações: contexto agora carrega dependências por tela, sem truncar seletores; API usa Cache-Control no-store; OpenAPI ganha identificadores, contratos de erro, paginação e cabeçalho Origin. Não houve alteração de schema. Ainda há leitura de todas as páginas das dependências de cada tela, especialmente painel e negociações. Não é paginação integral. Modelos de resposta OpenAPI individuais não são exaustivos.

Revisão estática de segurança: autenticação verifica assinatura, emissor, audiência, sessão revogável, validade e usuário ativo; autorização por permissão; origem obrigatória nas escritas; recuperação usa hash e validade; upload limita tamanho e pixels e recodifica para WebP. Não equivale a pentest. Pendências: auditoria de dependências, HTTPS real, agendamento de backup, verificação dos registros e imagens restaurados, desempenho autenticado e carregamento de telas, investigação da falha intermitente Firefox, testes de todas as transições RN-01 a RN-35. Não declarar conformidade integral.

## RC3 — fechamento incremental
RC2 aprovado pelo usuário (10/10). Adicionado teste de desempenho autenticado de leitura das listagens comerciais, com 50 amostras por rota após aquecimento; não mede concorrência nem tempo de renderização. Erros de JSON inválido não devolvem conteúdo do parser. OpenAPI ampliado nos contratos de saúde, versão, recuperação, logout e imagem. Não foram alterados schema, cadastros, permissões ou interface. Permanecem pendentes os contratos completos, consultas globais, auditoria de dependências e segurança dinâmica, HTTPS real e medição de telas. Não há certificação integral.
