# OpenWA Personal — Handoff para a Missão 03

## Objetivo

Projetar e implementar arquivo de mensagens apagadas exclusivamente quando todos os participantes necessários tiverem autorizado explicitamente a conversa. Escopo por sessão e conversa exatas; desativado por padrão; nenhuma regra global ou wildcard.

## Estado da base

- Base: branch `personal`, commit inicial `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`.
- Missão 02 alterou somente documentação em `docs/personal/`.
- A instalação das dependências ficou bloqueada por tarballs que falharam a verificação integrity; ver `EVIDENCIAS_MISSAO02.md`. Revalidar `npm ci` antes de codificar/testar.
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
