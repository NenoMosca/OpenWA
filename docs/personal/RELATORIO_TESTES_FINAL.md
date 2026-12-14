# Relatório consolidado de testes — OpenWA Personal

Data de execução: 2026-12-14. Todos os testes automatizados usam fixtures e respostas sintéticas. Nenhuma conta real do WhatsApp foi conectada.

## Resultados observados nesta revisão

| Área | Comando / evidência | Resultado | Estado |
| --- | --- | --- | --- |
| API TypeScript | `npm run build` | `nest build` concluiu com código 0 após as alterações de DTO, mapeamento de mensagens, persistência e arquivo de consentimento. | Aprovado |
| Dashboard TypeScript e produção | `cd dashboard && npm run typecheck && npm run build` | TypeScript aprovado; Vite construiu 3.179 módulos. | Aprovado |
| Cobertura i18n do dashboard | `cd dashboard && npm run i18n:check` | 1.261 chaves em cada um dos 14 catálogos, inclusive `pt-BR`. | Aprovado |
| Contrato OpenAPI | `npm run openapi:check` | Snapshot 0.37.0 sincronizado; 167 paths. | Aprovado |
| Contratos entre API e SDKs | `node scripts/check-contract-shapes.mjs` | 579 pares conformes; 162 schemas cobertos. | Aprovado |
| Cobertura de paths nos SDKs | `node scripts/check-sdk-coverage.mjs` | 125 paths alcançáveis nos cinco SDKs. | Aprovado |
| Scripts do repositório | `npm run test:scripts` | 511 testes aprovados; 0 falhas; 0 ignorados. | Aprovado |
| SDK JavaScript | `cd sdk/javascript && npm ci && npm test` | TypeScript aprovado; 6 arquivos/182 testes aprovados. | Aprovado |
| SDK Python | venv isolado em `/tmp`, `pytest -q` e `mypy` | 189 testes aprovados; mypy sem erros em 26 arquivos. Quatro avisos esperados alertam uso de HTTP nos testes sintéticos. | Aprovado |
| Dependências Python do SDK | `pip-audit --cache-dir /tmp/openwa-pip-audit-cache` no venv atualizado | Nenhuma vulnerabilidade conhecida. O primeiro scan encontrou advisories do `pip` pré-instalado (25.0.1) do ambiente temporário; após atualizar essa ferramenta, o scan final ficou limpo. | Aprovado após atualização do ambiente temporário |
| Jest E2E | `npm run test:e2e` | 33 suites aprovadas, 1 falha, 7 ignoradas; 404 testes aprovados, 6 falhas e 50 ignorados. A suíte `search.e2e-spec.ts` excedeu o hook de 5 s em `beforeAll` ao inicializar `AppModule`; requer reprodução isolada com mais tempo. | Parcial; falha aberta |
| Jest backend completo | `umask 022 && npm test -- --runInBand` | Em execução nesta revisão; resultado final será registrado após a conclusão. | Em execução |
| Jest dashboard completo | `cd dashboard && npm test` | Primeira execução: 3.094 aprovados, 4 falhas. As quatro foram reproduzidas e corrigidas (expectativas de URL incompatíveis com `includeAuthorizedHistory=true` e foco visível do novo campo). Casos dirigidos passaram; suíte completa será repetida. | Parcial; repetição pendente |
| Testes personalizados de consentimento, retenção, mídias e restauração | Jest dirigido, SDK contract checks e automação da embalagem | 11 suites/1.218 testes passaram no grupo de persistência, roles, DTO, exportação/restauração e documentação; 5 suites/491 testes do arquivo passaram antes do último teste de tipos de mídia, que foi incluído no conjunto dirigido. A validação final consolidada ainda depende do backend completo. | Parcial |
| Testes de dependências | `npm audit --json` (raiz) | 0 advisories reportados nas severidades info, baixa, moderada, alta e crítica. | Aprovado no lockfile raiz |
| Testes de dependências | `npm audit --json` (dashboard) | Inicial: 9 entradas baixas do GHSA-3924-r96c-gp9w pelo `minimatch` 11.0.9; override 11.0.13; repetição final: 0 em todas as severidades. `npm run check:audit` também passou. | Aprovado |
| Testes de dependências | `npm audit --json` (SDK JavaScript) | 0 advisories em todas as severidades. | Aprovado |
| Windows | `.github/workflows/personal-windows-package.yml` | A execução final deve ser vinculada ao SHA do commit definitivo; não homologar até a conclusão do runner e inspeção do artefato. | Pendente |

## Pendências e critérios de classificação

Testes ignorados são contabilizados como ignorados, nunca como aprovados. A primeira execução do dashboard confirmou 4 falhas reais de expectativa e acessibilidade; após correção, os 4 casos direcionados passaram. A falha E2E está localizada no hook de construção/inicialização do módulo e não demonstrou uma falha de endpoint; até que a execução isolada determine a causa, ela continua sendo falha, não limitação aprovada.

O `npm audit` da árvore raiz não substitui auditorias de outras árvores de dependências. A árvore do dashboard será reportada separadamente. Testes que requerem PostgreSQL real, browsers ou interação visual da bandeja só serão marcados como executados quando o runner correspondente fornecer evidência.

PHPUnit/Composer, Maven/Javac e Go não estão instalados/disponíveis neste ambiente; Python e JavaScript SDKs tiveram seus próprios testes executados. `pytest` foi instalado em venv descartável fora do repositório. O comando `go` disponível não é um compilador Go funcional (retornou `Go: Unknown option: version`/`test`); a compilação Go precisa ocorrer em runner apropriado.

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
