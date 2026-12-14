# OpenWA Personal — registro de transição da auditoria

> **Nota de continuidade (Missão Final):** este documento e as evidências das Missões 02.2/02.3 foram preservados e incorporados à entrega final. A Missão 02.3 não continua como tarefa independente. Use `STATUS_MISSAO_FINAL.md` como checklist ativo; não iniciar a implementação a partir deste handoff antigo sem considerar o escopo consolidado da Missão Final.

## Objetivo

Projetar e implementar arquivo de mensagens apagadas exclusivamente quando todos os participantes necessários tiverem autorizado explicitamente a conversa. Escopo por sessão e conversa exatas; desativado por padrão; nenhuma regra global ou wildcard.

## Estado da base

- Desenvolvimento atual: branch `task/mission-02-2`, baseada em `personal`; PR #1 está aberto para `personal`.
- Commits locais preservados: `2361e898cc91f25cdf3be8cc1091957ac8b1b559`, `be0b3885c` e `e4a9c94a1`.
- A instalação foi recuperada com `npm ci`, cache isolado e `npm_config_devdir=/tmp/openwa-node-gyp`; integridade/TLS foram mantidas. Não é necessário repetir instalação antes de iniciar código.
- Missões 02, 02.2 e 02.3 foram consolidadas em documentos e validações. Build, tipos, OpenAPI, dashboard, scripts, E2E e smoke de produção passaram; veja `RELATORIO_MISSAO02_2.md` e `RELATORIO_MISSAO02_3.md`.
- As únicas falhas restantes no baseline são limitações reproduzidas do runner: `ffmpeg-run.spec.ts` passa com Docker-init, que reaper subprocessos; o PID 1 do sandbox é `tail` e deixa processos mortos como zombies. O caso SSRF de redirect falha quando DNS `lookup(..., {all:true})` demora 5.018 s, acima do timeout Jest de 5 s; remover proxies não elimina a demora. Nenhum defeito de aplicação foi confirmado.
- Não houve conexão com WhatsApp real.

## Pontos de implementação a estudar antes de codificar

1. Eventos de revogação e deduplicação em `src/modules/session/message-mutation-projector.ts` e adaptadores em `src/engine/adapters/`.
2. Semântica atual: tombstone `type: revoked`, supressão de edições tardias e limpeza de conteúdo feita por `src/database/migrations/1786900000000-ScrubRevokedMessageContent.ts`. Não reescrever migração histórica nem enfraquecer limpeza normal.
3. Persistência/escopo de dados em entidades e migrações de `src/database/`, sempre usando combinação de `sessionId` + `chatId` + identificador de mensagem quando aplicável.
4. Apresentação na thread original em `dashboard/src/components/chats/ChatThread.tsx`, indicando inequivocamente “apagada” e mostrando apenas o arquivo autorizado.

## Invariantes obrigatórios

- Captura desativada por padrão e autorização explícita/documentada, associada à conversa e à sessão exatas.
- Sem conteúdo arquivado em caso de consentimento ausente, ambíguo ou revogado. Revogação apaga o registro arquivado e conteúdo derivado.
- Preservar o comportamento upstream nas conversas não autorizadas: ocultar/apagar conforme a semântica atual.
- Sem acesso cruzado entre sessões, APIs, buscas, exports, WebSocket, logs ou backups.
- Projetar retenção finita e limites de tamanho, proteção em repouso e acesso auditável; não persistir segredos em logs.
- Mensagens fictícias em testes unitários/de integração; sem QR ou conta real.

## Validação exigida

- Testes com consentimento ausente, autorizado, revogado e mudança de autorização.
- Isolamento entre sessões e conversas, eventos duplicados/fora de ordem, replay, reinício e falhas de persistência.
- Confirmar que o tombstone e a limpeza normal continuam válidos.
- Testar endpoints/UI e assegurar ausência de vazamento em logs/telemetria.
- Executar backend, dashboard, tipos e build após resolver dependências; registrar aprovados, reprovados e não executados.

Não considerar a missão concluída apenas por implementação: exigir evidências de todos os invariantes acima. Nenhum deploy/release ou teste com participante real nesta missão.

## Regras de execução contínua

- Incorporar as evidências das missões de auditoria; não reabrir a auditoria nem repetir a suíte backend completa sem necessidade.
- Manter desenvolvimento neste branch/PR até que o usuário aprove o merge. Não alterar `main`, não fazer merge automático e não publicar release.
- Usar testes direcionados por mudança; preservar esses resultados de baseline como não defeitos de código sob as condições documentadas.
