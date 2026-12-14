# OpenWA Personal — Evidências da Missão 02

## Identificação

| Verificação | Resultado |
|---|---|
| `git branch --show-current` | `personal` |
| `git rev-parse HEAD` | `f81405642f4ecc31b85cc8028530aeb36dcfb6cc` |
| Commit exigido no histórico | Aprovado (`git merge-base --is-ancestor ... HEAD`, exit 0) |
| Plano presente | Aprovado: `docs/personal/PLANO_DESENVOLVIMENTO.md` |
| Estado antes dos documentos | Limpo (`git status --short` sem saída) |
| Dados/contas reais | Não utilizados |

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

## Comandos e resultados

| Comando/checagem | Resultado real | Situação |
|---|---|---|
| `node --version` | `v24.22.3` | Aprovado para requisito `>=22.19` |
| `npm --version` | `11.19.1` | Aprovado como runtime disponível |
| `npm ci --no-audit --no-fund` (tentativa 1) | Vários tarballs marcados `seems to be corrupted`, com retries; interrompido sem desativar integrity | Reprovado/bloqueado pelo registry/caminho de rede |
| `npm ci --no-audit --no-fund` (tentativa 2) | Mesmo padrão em diversos tarballs; interrompido sem desativar integrity | Reprovado/bloqueado |
| `npm run build:all` | Não executado: instalação não completou | Não executado |
| `npx tsc --noEmit -p tsconfig.json` | Não executado: dependências indisponíveis | Não executado |
| `npm run dashboard:build` | Não executado: dependências do dashboard indisponíveis | Não executado |
| `npm test` (backend) | Não executado: dependências indisponíveis | Não executado |
| `npm run test:scripts` | Não executado para evitar resultados parciais enquanto instalação está inconsistente | Não executado |
| `npm run dashboard:ci` | Não consta como script; existe `dashboard:ci` (npm ci no dashboard), mas depende do registry | Não executado |
| `npm run start:prod` + smoke HTTP | Não executado: build não produzido | Não executado |
| Testes de engines com WhatsApp | Intencionalmente não executados; nenhuma conta real | Não executado |

## Diagnóstico do npm

O `npm ci` usa o lockfile committed e preserva integrity checks. A saída observada reportou integrities esperadas, mas conteúdo recebido não validado como correspondente, em muitas URLs do mesmo host `registry.npmjs.org`. Sem uma captura confiável de bytes/headers, não se afirma se é registry, cache ou proxy. Não foram removidos hashes, desabilitadas verificações, nem alterados package/lockfiles. Corrigir acesso/rede e tentar novamente é pré-requisito para a matriz de builds.

## Alterações desta entrega

Somente estes documentos foram adicionados nesta missão:

- `docs/personal/RELATORIO_MISSAO02.md`
- `docs/personal/EVIDENCIAS_MISSAO02.md`
- `docs/personal/HANDOFF_MISSAO03.md`

O conteúdo funcional, testes, manifestos e lockfiles não foram editados.
