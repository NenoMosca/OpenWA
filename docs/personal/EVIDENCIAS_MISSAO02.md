# OpenWA Personal — Evidências da Missão 02

## Identificação

| Verificação                 | Resultado                                                  |
| --------------------------- | ---------------------------------------------------------- |
| `git branch --show-current` | `personal`                                                 |
| `git rev-parse HEAD`        | `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`                 |
| Commit exigido no histórico | Aprovado (`git merge-base --is-ancestor ... HEAD`, exit 0) |
| Plano presente              | Aprovado: `docs/personal/PLANO_DESENVOLVIMENTO.md`         |
| Estado antes dos documentos | Limpo (`git status --short` sem saída)                     |
| Dados/contas reais          | Não utilizados                                             |

## Inspeção de código e configuração

- Arquitetura NestJS: `src/app.module.ts`, `src/main.ts`, `docs/03-system-architecture.md`.
- Persistência SQLite/PostgreSQL e migrações: `src/app.module.ts`, `src/database/`, `docs/05-database-design.md`.
- Sessões e engines: `src/modules/session/`, `src/engine/`; ambos whatsapp-web.js e Baileys estão presentes.
- Revogações/edições: `src/modules/session/message-mutation-projector.ts`; limpeza intencional em `src/database/migrations/1786900000000-ScrubRevokedMessageContent.ts`; renderização em `dashboard/src/components/chats/ChatThread.tsx`.
- Mídia e retenção: `src/modules/chat-media/` (capacidade opt-in); isso não constitui arquivo de mensagens apagadas consentido por conversa.
- UI: React/TypeScript/Vite em `dashboard/`, uso de `react-i18next`; não foi certificada completude das traduções.
- Swagger/API: `src/main.ts`, `openapi.json`, `docs/06-api-specification.md`; UI Swagger não certificada como integralmente pt-BR.
- Produção: `package.json` (`build:all`, `start:prod`), Docker/Compose/Helm.
- Windows: busca no repo por `windows`, `.exe`, `Inno`, `node-windows`, `tray`, `service` não encontrou implementação dedicada para o produto Windows.
- CI: `.github/workflows/ci.yml` declara runner Ubuntu e Node 22; jobs de lint/tipos/audit/testes e build. Examinar arquivo para detalhes das etapas.
- Lockfiles: `package-lock.json`, `dashboard/package-lock.json`; requisito Node em `.nvmrc` e `package.json`.

## Comandos e resultados da Missão 02

| Comando/checagem                            | Resultado real                                                                                      | Situação                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `node --version`                            | `v24.22.3`                                                                                          | Aprovado para requisito `>=22.19`                 |
| `npm --version`                             | `11.19.1`                                                                                           | Aprovado como runtime disponível                  |
| `npm ci --no-audit --no-fund` (tentativa 1) | Vários tarballs marcados `seems to be corrupted`, com retries; interrompido sem desativar integrity | Reprovado/bloqueado pelo registry/caminho de rede |
| `npm ci --no-audit --no-fund` (tentativa 2) | Mesmo padrão em diversos tarballs; interrompido sem desativar integrity                             | Reprovado/bloqueado                               |
| `npm run build:all`                         | Não executado: instalação não completou                                                             | Não executado                                     |
| `npx tsc --noEmit -p tsconfig.json`         | Não executado: dependências indisponíveis                                                           | Não executado                                     |
| `npm run dashboard:build`                   | Não executado: dependências do dashboard indisponíveis                                              | Não executado                                     |
| `npm test` (backend)                        | Não executado: dependências indisponíveis                                                           | Não executado                                     |
| `npm run test:scripts`                      | Não executado para evitar resultados parciais enquanto instalação está inconsistente                | Não executado                                     |
| `npm run dashboard:ci`                      | Não consta como script; existe `dashboard:ci` (npm ci no dashboard), mas depende do registry        | Não executado                                     |
| `npm run start:prod` + smoke HTTP           | Não executado: build não produzido                                                                  | Não executado                                     |
| Testes de engines com WhatsApp              | Intencionalmente não executados; nenhuma conta real                                                 | Não executado                                     |

## Atualização da Missão 02.2

### Diagnóstico de instalação

| Comando/checagem                                                                                                                    | Resultado                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node/npm                                                                                                                            | `v24.22.3` / `11.19.1`; `.nvmrc` informa `22`, package requer `>=22.19`                                                                                              |
| `npm config get registry`                                                                                                           | `https://registry.npmjs.org/`                                                                                                                                        |
| `npm config get cache`                                                                                                              | `/home/agent/.npm` (não gravável no sandbox atual)                                                                                                                   |
| Proxy vars                                                                                                                          | `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` e variantes minúsculas existem; valores omitidos para proteger credenciais/infra                                             |
| `npm config get proxy` / `https-proxy`                                                                                              | `null` nos campos npm; rota de rede é provida pelo ambiente                                                                                                          |
| `npm config get strict-ssl`                                                                                                         | `true`                                                                                                                                                               |
| `npm config get fetch-retries`                                                                                                      | `2`                                                                                                                                                                  |
| `npm cache verify` (cache padrão)                                                                                                   | Falhou antes de ler cache: `ENOENT` ao criar `/home/agent/.npm/_cacache`; não é falha de integridade                                                                 |
| `npm cache verify --cache /tmp/openwa-npm-cache` (inicial)                                                                          | Aprovado, cache vazio: 0 entries/0 bytes                                                                                                                             |
| `npm ci --cache /tmp/openwa-npm-cache --prefer-online --registry=https://registry.npmjs.org/ --no-audit --no-fund --loglevel=error` | Baixou dependências, depois falhou no `node-gyp rebuild` de `better-sqlite3`: `ENOENT` ao criar `/home/agent/.cache/node-gyp`                                        |
| Retry com `npm_config_devdir=/tmp/openwa-node-gyp`, cache acima, `--prefer-offline`, mesmo registry/flags                           | Aprovado; postinstall de OpenWA, patches locais previstos e `npm ci` aninhado do dashboard completaram. 269 backend packages e 1.028 dashboard packages adicionados. |
| `npm cache verify --cache /tmp/openwa-npm-cache` após instalação                                                                    | Aprovado: 1.067 entradas, 143.814.183 bytes verificados                                                                                                              |

#### Integridades registradas

O log anterior da Missão 02, disponível apenas como saída resumida no histórico da tarefa (os arquivos `_logs` daquela execução não estavam no checkout), mostrava “tarball data ... seems to be corrupted” e tentativas de novo download. Não exibia hash recebido calculado; portanto, não é possível registrar honestamente um hash recebido ou provar truncamento. O lockfile declara estes SRI esperados, sem modificação:

| Pacote               |  Versão | SRI SHA-512 esperado pelo lock                                                             |
| -------------------- | ------: | ------------------------------------------------------------------------------------------ |
| `zod-to-json-schema` |  3.25.2 | `O/PgfnpT1xKSDeQYSCfRI5Gy3hPf91mKVDuYLUHZJMiDFptvP41MSnWofm8dnCm0256ZNfZIM7DSzuSMAFnjHA==` |
| `@nestjs/common`     | 11.2.12 | `MEhkx87c5yx4hXo1Hm+Mt5CMdY/unJ9cYrcyWss6QyzRDcpiZ6WTTEG35nGM6Ib//YZ487Rdcp5oVYzCbz9/CQ==` |
| `better-sqlite3`     |  13.2.0 | `Z8Q/9x/uNyKxA1v4FNodyItRVRw1TeKBrmj32JhxhR0ceNcBY+wMobt/Bv7M7TzwPAXjnZRtNaEsATnUZSKWZQ==` |

`npm ci` posterior passou sem integrity warnings com essas mesmas lockfiles e SRI; cache isolado passa `npm cache verify`. Evidência aponta para cache/path e HOME/cache de build inacessíveis na máquina anterior, não para lockfile divergente. O primeiro erro nativo foi especificamente diretório de cache de headers não gravável, corrigido com `npm_config_devdir` em `/tmp`. TLS, strict-ssl e integrity checks permaneceram ativos. `package.json`, os três lockfiles e seus hashes Git permaneceram inalterados.

### Homologação da base original

| Comando                                                                                                                                                                      | Resultado                                                                                              | Classificação                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `npm test -- --runInBand` com `umask 0077`                                                                                                                                   | `sqlite-file-permissions.spec.ts` esperava 0644, recebeu 0600                                          | Execução interrompida após diagnóstico ambiental (`umask` atual 0077) |
| `umask 022; npm test -- --runInBand`                                                                                                                                         | 958 suítes totais: 942 aprovadas, 2 falhas, 14 skipped; 26.284 testes aprovados, 3 falhos, 181 skipped | Falhou (resumo integral coletado)                                     |
| Repetição isolada `npx jest --runInBand src/modules/media/ffmpeg-run.spec.ts`                                                                                                | 16 passed, 2 failed: processos netos continuam observáveis após kill de grupo                          | Falhou reproduzivelmente no contêiner                                 |
| Repetição isolada `npx jest --runInBand src/modules/status/status-post-media-url-refusal.spec.ts`                                                                            | 9 passed, 1 failed por timeout de 5 s no caso redirect                                                 | Falhou reproduzivelmente com rede do ambiente                         |
| `docker run --rm --init ... npx jest --runInBand src/modules/media/ffmpeg-run.spec.ts` (Node 24, bridge, imagem `node:24-bookworm-slim`)                                     | 18/18 passaram com PID 1 reaper (`docker-init`)                                                        | Aprovado; confirma que falha anterior é do PID 1 do sandbox           |
| Duas specs direcionadas juntas em Docker, sem variáveis proxy                                                                                                                | `ffmpeg-run` passou; status redirect permaneceu 2 falhas de timeout                                    | Resultado composto                                                    |
| Redirect spec em Docker bridge, sem proxy                                                                                                                                    | 8/10 passaram; 2 dos redirects falharam no limite Jest de 5 s                                          | Runner/DNS; sem falha SSRF observada                                  |
| `dns.lookup('example.invalid')` no container Docker bridge                                                                                                                   | ENOTFOUND em 26 ms                                                                                     | Lookup comum, aprovado                                                |
| `dns.lookup('example.invalid', {all:true})` no mesmo container                                                                                                               | ENOTFOUND em 5.018 s                                                                                   | Evidência da latência que excede o timeout Jest                       |
| `cd dashboard && npm test`                                                                                                                                                   | 3.096 testes, 3.096 aprovados, 0 falhas/skips                                                          | Aprovado                                                              |
| `npm run test:scripts`                                                                                                                                                       | 511 testes, 511 aprovados                                                                              | Aprovado                                                              |
| `npx tsc --noEmit -p tsconfig.json`                                                                                                                                          | Exit 0                                                                                                 | Aprovado                                                              |
| `cd dashboard && npm run typecheck`                                                                                                                                          | Exit 0                                                                                                 | Aprovado                                                              |
| `npm run build:all`                                                                                                                                                          | Nest build + dashboard `tsc -b` + Vite; 3.179 módulos transformados; exit 0                            | Aprovado                                                              |
| `npm run openapi:check`                                                                                                                                                      | Geração de `/tmp/openapi.generated.json`, 166 paths; diff sem saída; exit 0                            | Aprovado                                                              |
| `NODE_ENV=production PORT=28785 MAIN_DATABASE_NAME=/tmp/openwa-mission02-main.sqlite DATABASE_NAME=/tmp/openwa-mission02-data.sqlite ENABLE_SWAGGER=true npm run start:prod` | Startup confirmado, SQLite sem Redis; sem sessão conectada                                             | Aprovado                                                              |
| `curl` em `/api/health`, `/api/docs-json`, `/`                                                                                                                               | Todos HTTP 200; JSON OpenAPI 697.544 bytes, dashboard HTML 634 bytes                                   | Aprovado                                                              |
| Encerramento + novo curl do health                                                                                                                                           | Processo encerrado; conexão recusada                                                                   | Aprovado                                                              |
| Primeira `umask 022; npm run test:e2e -- --runInBand`                                                                                                                        | Sessão perdeu transporte por reconexão; resultado daquela execução não recuperável                     | Inconclusivo                                                          |
| Repetição `umask 022; npm run test:e2e -- --runInBand` com log em `/tmp/openwa-e2e-mission02.log`                                                                            | 41 suítes: 34 pass, 7 skipped; 460 testes: 410 pass, 50 skipped, 0 falhas; exit 0                      | Aprovado (a suíte e2e desabilita 7 lanes condicionais)                |
| Integração com WhatsApp/contas reais                                                                                                                                         | Não realizada                                                                                          | Intencionalmente não executada                                        |

As execuções produziram avisos React `act(...)`, logs simulados de erros, mensagem tardia do logger Jest, e `MaxListenersExceededWarning`; não são contabilizados como falhas adicionais salvo as três contadas pelo Jest. A primeira falha ambiental de permissões não ocorreu na repetição com `umask 022`.

## Diagnóstico original do npm

O `npm ci` usa o lockfile committed e preserva integrity checks. Na execução antiga, mensagens de retry chamaram tarballs de corrompidos, mas não registraram hashes recebidos e não há logs originais para análise posterior. A instalação repetida com registry oficial e cache novo passou usando os mesmos lockfiles e SRI; o bloqueio que restava nessa instalação era o cache node-gyp apontado a um diretório sem escrita. Nenhum pacote/lockfile foi alterado e nenhuma verificação foi desativada.

### Diagnóstico direcionado da Missão 02.3

- O PR #1 para `personal` não tinha status checks. O Actions API não estava disponível à integração (403 `Resource not accessible by integration`); os workflows locais só escutam push/pull_request em `main`, sem `workflow_dispatch`. Não foi criado workflow novo nem direcionado teste para `main`.
- `HTTP_PROXY`/`HTTPS_PROXY` existem no host, mas `NO_PROXY` inclui exceção loopback; os valores não foram expostos. A spec continua falhando num container sem proxy, portanto proxy para loopback não é a causa confirmada.
- `docker run --rm --init` com `node:24-bookworm-slim` (digest `sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8`) passou `ffmpeg-run` em 18/18. O sandbox usa PID 1 `tail`, sem reaping de processos adotados, e seus zombies tornam `kill(pid, 0)` verdadeiro mesmo após SIGKILL.
- A spec redirect usa `example.invalid`; `lookup(..., {all:true})` leva 5.018 s no Docker bridge e a spec tem timeout Jest padrão 5 s. `NO_PROXY` não muda isso; não se aumentou timeout nem se enfraqueceu SSRF. O bloqueio ocorreu na validação DNS antes de qualquer conexão ao host redirecionado.
- Classificação final: nenhuma das três falhas prova defeito original de código. Duas eram consequência do init/reaper do sandbox e a terceira é sensibilidade da spec à latência DNS do runner. A spec SSRF deve continuar exercitando o comportamento de fail-closed.

## Alterações desta entrega

Somente estes documentos foram adicionados nesta missão:

- `docs/personal/RELATORIO_MISSAO02.md`
- `docs/personal/EVIDENCIAS_MISSAO02.md`
- `docs/personal/HANDOFF_MISSAO03.md`

O conteúdo funcional, testes, manifestos e lockfiles não foram editados.
