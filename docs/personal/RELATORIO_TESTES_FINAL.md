# Relatório consolidado de testes — OpenWA Personal

Data de execução: 2026-12-14. Todos os testes automatizados usam fixtures e respostas sintéticas. Nenhuma conta real do WhatsApp foi conectada.

## Resultados observados nesta revisão

| Área | Comando / evidência | Resultado | Estado |
| --- | --- | --- | --- |
| API TypeScript | `npm run build` | `nest build` concluiu com código 0 após as alterações de DTO, mapeamento de mensagens, persistência e arquivo de consentimento. | Aprovado |
| Dashboard TypeScript e produção | `cd dashboard && npm run typecheck && npm run build` | TypeScript aprovado; Vite construiu 3.179 módulos. | Aprovado |
| Formatação do dashboard | `cd dashboard && npm run format:check` | Todos os arquivos `.ts`, `.tsx` e `.css` passaram após formatar o conteúdo afetado. | Aprovado |
| Cobertura i18n do dashboard | `cd dashboard && npm run i18n:check` | 1.261 chaves em cada um dos 14 catálogos, inclusive `pt-BR`. | Aprovado |
| Contrato OpenAPI | `npm run openapi:check` | Snapshot 0.37.0 sincronizado; 167 paths. | Aprovado |
| Persistência SQLite após reabertura | Fixture descartável em `/tmp/openwa-mission-final-persistence.sqlite`; duas sessões, consentimento e snapshot sintéticos gravados, conexão fechada e reaberta | IDs e registros reapareceram após reabertura; nenhum mecanismo WhatsApp foi instanciado. | Aprovado |
| Isolamento e reinício de sessões | `npm test -- --runInBand src/modules/session/session-row-park.spec.ts src/modules/session/session-lid-resolver.service.spec.ts` | 104 testes aprovados; inclui reabertura/auto-start após reinicialização e resolução independente em duas sessões sintéticas. | Aprovado |
| Contratos entre API e SDKs | `node scripts/check-contract-shapes.mjs` | 579 pares conformes; 162 schemas cobertos. | Aprovado |
| Cobertura de paths nos SDKs | `node scripts/check-sdk-coverage.mjs` | 125 paths alcançáveis nos cinco SDKs. | Aprovado |
| Scripts do repositório | `npm run test:scripts` | 511 testes aprovados; 0 falhas; 0 ignorados. | Aprovado |
| SDK JavaScript | `cd sdk/javascript && npm ci && npm test` | TypeScript aprovado; 6 arquivos/182 testes aprovados. | Aprovado |
| SDK Go | `/tmp/openwa-toolchain/go/bin/go test ./...` com cache isolado | Suíte completa aprovada após cobrir as três novas rotas de consentimento em `TestRouting`; `gofmt` sem diferenças. | Aprovado localmente |
| SDK Python | venv isolado em `/tmp`, `pytest -q` e `mypy` | 189 testes aprovados; mypy sem erros em 26 arquivos. Quatro avisos esperados alertam uso de HTTP nos testes sintéticos. | Aprovado |
| Dependências Python do SDK | `pip-audit --cache-dir /tmp/openwa-pip-audit-cache` no venv atualizado | Nenhuma vulnerabilidade conhecida. O primeiro scan encontrou advisories do `pip` pré-instalado (25.0.1) do ambiente temporário; após atualizar essa ferramenta, o scan final ficou limpo. | Aprovado após atualização do ambiente temporário |
| Jest E2E | `npm run test:e2e` | Reexecução completa local: 34/41 suites executadas aprovadas; 410 testes aprovados, 0 falhas; 7 suites/50 testes condicionais a Redis foram ignorados porque não há Redis local. A busca passou isolada (11/11) no hook original. O CI configura Redis e falha se ele estiver indisponível, portanto a aprovação dos 50 testes depende do runner hospedado. | 410 aprovados; E2E completo com Redis pendente; 50 ignorados não aprovados |
| Jest backend completo | `umask 022 && npm test -- --runInBand` | A tentativa local foi interrompida após 43 min sem sumário; iniciou com a árvore anterior de Jest/glob e registrou falhas em fixtures corrigidas depois do início. CI no commit 302 não coletou as suítes por incompatibilidade `test-exclude`/`glob`; agora a árvore usa `test-exclude@7.0.1`, e a execução dirigida com cobertura confirmou o carregamento do Jest, mas a regressão integral ainda precisa passar no próximo CI. | Não aprovado; regressão completa pendente |
| Jest dashboard completo | `cd dashboard && npm test` (run final) | 3.098 testes aprovados; 0 falhas; 0 ignorados. A primeira execução identificou expectativas de URL antigas para `includeAuthorizedHistory=true` e foco visível ausente; os quatro casos corrigidos e o conjunto integral passaram. | Aprovado |
| Testes personalizados de consentimento, retenção, mídias e restauração | Jest dirigido, SDK contract checks e automação da embalagem | 11 suites/1.218 testes passaram no grupo de persistência, roles, DTO, exportação/restauração e documentação; `message-projector.outbox-atomicity.spec.ts` passou 162/162, `scope-binding-import-secret-retraction.spec.ts` 6/6 e o grupo local atual de autorização, Swagger e arquivo de mídia 96/96. | Aprovado em testes dirigidos; backend integral pendente |
| Testes de dependências | `npm audit --json` (raiz) | 0 advisories reportados nas severidades info, baixa, moderada, alta e crítica. | Aprovado no lockfile raiz |
| Testes de dependências | `npm audit --json` (dashboard) | Inicial: 9 entradas baixas do GHSA-3924-r96c-gp9w pelo `minimatch` 11.0.9; override 11.0.13; repetição final: 0 em todas as severidades. `npm run check:audit` também passou. | Aprovado |
| Testes de dependências | `npm audit --json` (SDK JavaScript) | 0 advisories em todas as severidades. | Aprovado |
| Windows | `.github/workflows/personal-windows-package.yml` | Run 49298862390 (commit 302d338) instalou o pacote, iniciou o serviço e respondeu para API/dashboard/Swagger em pt-BR e inglês; falhou porque o smoke test procurou atalhos no menu individual embora o instalador elevado use o menu comum. O teste agora verifica `CommonPrograms`; aguarda runner no commit final. | Reprovação do teste de caminho corrigida; runner final pendente |
| Migrações PostgreSQL | `npm run test:pg-smoke` no CI 49297454298 | As 58 migrações rodaram; o smoke test detectou ausência de `DEFAULT gen_random_uuid()::varchar` nas PKs novas. A migration forward-only `1792700000000-AddAuthorizedArchiveUuidDefaults` agora aplica os defaults no PostgreSQL. | Correção implementada; repetição pendente |

## Pendências e critérios de classificação

Testes ignorados são contabilizados como ignorados, nunca como aprovados. A primeira execução do dashboard confirmou 4 falhas reais de expectativa e acessibilidade; após correção, os 4 casos direcionados passaram. A falha E2E está localizada no hook de construção/inicialização do módulo e não demonstrou uma falha de endpoint; até que a execução isolada determine a causa, ela continua sendo falha, não limitação aprovada.

O `npm audit` da árvore raiz não substitui auditorias de outras árvores de dependências. A árvore do dashboard será reportada separadamente. Testes que requerem PostgreSQL real, browsers ou interação visual da bandeja só serão marcados como executados quando o runner correspondente fornecer evidência.

PHPUnit/Composer e Maven/Javac não estão disponíveis neste ambiente. O `go` no PATH é um wrapper não funcional; um toolchain oficial descartável foi instalado em `/tmp` e `go test ./...` passou. `pytest` foi instalado em venv descartável fora do repositório.

## Matriz de funcionalidades autorizadas

As suites abaixo exercitam caminhos de dados sintéticos no código. Nenhum cenário envolve engine de produção nem login real.

| Requisito | Cobertura automatizada observada no código/testes |
| --- | --- |
| Várias sessões e isolamento | `dashboard/src/pages/Chats.test.ts` alterna sessões com ids repetidos de conversa; chaves de leitura/cache são escopadas por sessão. `src/modules/auth/role-coverage.spec.ts` e testes de escopo exercitam autorização por sessão. |
| Persistência após reinicialização | Entidades/migrações armazenam consentimento e snapshots; serviços leem repositórios persistentes. O round-trip de backup/importação preserva as duas tabelas. |
| Anti-Delete/Anti-Edit e histórico na conversa original | `src/modules/session/message-projector.service.spec.ts`, `src/modules/session/message-edit-persisted.spec.ts` e testes de mapper exercitam tombstones/edições; o dashboard requisita `includeAuthorizedHistory=true` e mescla o histórico na mensagem correspondente. |
| Tipos de mídia autorizados | `src/modules/chat-media/chat-media-archive.service.spec.ts` cobre imagens, vídeos, áudios e documentos; `chat-archive.service.spec.ts` cobre texto e escopo autorizado. |
| Retenção, revogação e conversa não autorizada | Specs de `ChatArchiveService` e do arquivo de mídia cobrem TTL/expurgo, revogação e limpeza sem autorização; tombstones sem consentimento seguem o caminho original. |
| Visualização única | Mappers Baileys/wwebjs propagam o marcador; testes de mapeamento e arquivo confirmam a exclusão do mecanismo de arquivamento. |
| Backup e restauração das novas estruturas | `src/modules/infra/infra-data.controller.spec.ts` exporta e reimporta consentimento/snapshot sintéticos e verifica campos/contagens. O auto-teste Windows faz round-trip criptografado de arquivos sintéticos. |

## Execução Windows

O workflow de embalagem gera `OpenWA-Personal-Setup.exe` e `SHA256SUMS.txt` como artefato com retenção de 30 dias. Os passos cobrem instalação, serviço automático, recuperação após encerramento inesperado, acesso local ao painel e Swagger em português/inglês, atalhos, processo da bandeja, atualização preservando dados, desinstalação preservando dados e remoção explícita de dados. O empacotamento chama o auto-teste sintético criptografado de backup/restauração antes de publicar o instalador. A execução final e o SHA do artefato devem constar no relatório antes de considerar homologada esta etapa.
