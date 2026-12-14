# OpenWA Personal — Relatório da Missão 02

## Escopo e resultado

Auditoria somente leitura da base `personal` para orientar as missões seguintes. Nenhum arquivo de código funcional foi alterado. Foram usados apenas dados fictícios; nenhuma sessão ou conta real do WhatsApp foi conectada.

- Branch: `personal`
- Commit auditado: `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`
- Plano: `docs/personal/PLANO_DESENVOLVIMENTO.md`
- Plataforma desta validação: Linux, Node `v24.22.3`, npm `11.19.1`; `.nvmrc` fixa major 22 e `package.json` requer Node `>=22.19`.

## Arquitetura

O backend é NestJS organizado em módulos, com bootstrap em `src/main.ts` e composição em `src/app.module.ts`. Há API REST, WebSocket, workers/fila opcionais, integrações e endpoints Swagger. A referência arquitetural mais ampla é `docs/03-system-architecture.md`. A UI administrativa é uma aplicação React/TypeScript independente em `dashboard/`, com Vite e cliente HTTP em `dashboard/src/services/api.ts`; no desenvolvimento API e dashboard usam processos/portas distintos (`README.md`, seção Quick Start).

O sistema suporta os mecanismos whatsapp-web.js e Baileys por adaptadores de engine (`src/engine/` e `src/modules/session/`). O ciclo de vida e a persistência de credenciais de sessões são responsabilidades do backend. A documentação alerta para diferenças de custo e risco entre engines (`README.md`, “Before you connect a number”). Esta auditoria não validou login, QR, envio ou sincronização com WhatsApp.

## Persistência, sessões e mutações de mensagens

SQLite é o padrão sem serviços externos, com PostgreSQL opcional. `src/app.module.ts` configura conexões separadas para dados da aplicação e dados principais, executa migrações e aplica controles de inicialização. Entidades e migrações ficam em `src/database/`; o desenho está em `docs/05-database-design.md`. Redis é opcional para fila, rate limit e fan-out. As mensagens são associadas à sessão, e vários serviços consultam com escopo de `sessionId`; o isolamento deve continuar explícito em qualquer evolução.

As mutações passam por `src/modules/session/message-mutation-projector.ts`. A base já representa revogação como tombstone/linha `revoked`, suprime reações/edições posteriores e emite eventos de edição quando elegíveis. A migração `src/database/migrations/1786900000000-ScrubRevokedMessageContent.ts` elimina conteúdo revogado intencionalmente. A UI (`dashboard/src/components/chats/ChatThread.tsx`) trata marcação/supressão de revogação. Portanto, arquivo histórico autorizado de conteúdo apagado não existe como capacidade afirmada pela auditoria; implementar exige armazenamento separado, consentimento estrito, autorização por sessão/conversa, revogação e retenção, sem reverter a limpeza normal.

Há suporte opt-in de arquivo de mídia de chat em `src/modules/chat-media/`, com retenção e varredura de órfãos. O README e a configuração descrevem armazenamento local ou S3 para mídia. Isso não prova captura universal nem permite recuperar mídia não baixada; conteúdo de visualização única não deve ser capturado. Políticas por conversa e consentimento dos participantes, conforme o plano, não foram comprovados como recursos já existentes.

## Interface, idiomas e Swagger

O painel já usa `react-i18next` em componentes e tem recursos de tradução em `dashboard/src/i18n/` (verificar cobertura por tela antes de declarar tradução completa). Não foi comprovada equivalência integral pt-BR/inglês, especialmente para estados, mensagens de erro e acessibilidade.

O Swagger é construído em `src/main.ts` usando `@nestjs/swagger`; o documento contratual versionado é `openapi.json`. A documentação humana de API está em `docs/06-api-specification.md`. O contrato é primariamente técnico e não há uma segunda especificação localizada integralmente em pt-BR. A tradução solicitada precisa preservar endpoints, operationIds, parâmetros, schemas, enums e códigos HTTP; a verificação de paridade OpenAPI deverá ser automatizada.

## Produção, Windows e distribuição

`package.json` declara `build:all` (Nest build e dashboard build) e `start:prod` (`node dist/main`). Docker/Compose e Helm estão documentados (`Dockerfile`, `docker-compose*.yml`, `charts/` e `docs/10-devops-infrastructure.md`). Não foi encontrado no checkout auditado um serviço Windows dedicado, integração de bandeja, atalho Windows, instalador/desinstalador EXE, projeto Inno Setup/MSIX ou pipeline de empacotamento Windows. A CI principal (`.github/workflows/ci.yml`) usa Linux, valida dependências, lint, tipos, testes e imagens; workflows adicionais cobrem SDK e segurança. Isso não atende ainda os requisitos específicos de produto Windows do plano.

## Segurança e dependências

Dependências são fixadas por `package-lock.json` e `dashboard/package-lock.json`; Node mínimo `>=22.19`. O `npm ci` executa postinstall, que instala dependências do dashboard e aplica patches condicionais (`scripts/postinstall.js`). Segredos e configuração real devem permanecer fora do Git; `.env.example` contém somente configuração de exemplo. A base tem controles de autenticação, autorização, validação, retenção e verificações de segurança na CI, mas é necessária revisão contínua antes de empacotar um serviço local Windows. Nenhuma credencial foi solicitada ou utilizada.

## Validação e limitações

O `npm ci --no-audit --no-fund` foi tentado duas vezes. Em ambas, npm reportou tarballs do `registry.npmjs.org` como corrompidos, incompatíveis com os integrity hashes do lockfile, e repetiu tentativas. O processo foi interrompido mantendo a verificação de integridade habilitada. Não foi possível distinguir, só pelo cliente, cache/artefato do registry de transformação do proxy. Como os módulos não foram instalados com sucesso, build, TypeScript, suites backend/frontend e inicialização de produção não foram executados. Nenhum desses resultados deve ser interpretado como aprovado.

Ver a matriz completa de comandos e resultados em `docs/personal/EVIDENCIAS_MISSAO02.md`. A próxima ação de validação é restaurar uma rota confiável ao registry npm que entregue os bytes compatíveis com os integrity hashes publicados, repetir `npm ci`, e então executar build, tipos e suites isoladas. Não desabilitar verificação nem alterar locks para contornar o problema.

## Recomendações

1. Antes de implementar histórico, especificar consentimento explícito por participante, escopo exato sessão/conversa, padrão desativado, retenção finita e apagamento ao revogar autorização.
2. Manter a semântica de tombstone e limpeza do upstream nos fluxos comuns; separar fisicamente o arquivo autorizado e impedir acesso cruzado entre sessões.
3. Inventariar strings de UI e Swagger com testes de cobertura e paridade de contrato.
4. Projetar serviço Windows, identidade/privilégios mínimos, dados persistentes, logs redigidos, recovery, tray e instalador como entregas independentes e testáveis em VM descartável.
5. Fixar ações GitHub por SHA, permissões mínimas e publicar apenas artefatos com checksum; sem release automática.
6. Só executar homologação WhatsApp com contas próprias/participantes autorizados em missão futura dedicada.
