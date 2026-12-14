# OpenWA Personal — estado da Missão Final

## Estado atual

O trabalho está na branch `task/mission-final-features`, criada a partir de `task/mission-02-2`. A branch `main` não foi alterada. Os relatórios e evidências das Missões 02, 02.2 e 02.3 continuam preservados; a Missão 02.3 foi incorporada como evidência, sem uma tarefa ou implementação independente.

Commits desta continuação: `5d97839e6` reduz o custo de compressão do instalador Inno Setup, `4371988a9`/`4edb7f879` implementam o arquivo autorizado, a apresentação no dashboard e as rotas Swagger localizadas, `65a220e08` adiciona diagnóstico do registro do serviço, `d115b603b` ajusta a sintaxe dos argumentos, `bc8ca5979` passa a linha de comando explicitamente e copia diretórios do payload com `robocopy`, e `260b0c042` cita o valor completo de `binPath`, incluindo o argumento `--service`, e `a10748e1e` tolera arquivos de log vazios.

## Implementado nesta continuação

- Registro de autorização para par exato sessão/conversa, participantes, data/hora e evidência textual, com retenção limitada de 1 a 365 dias. Curingas e duplicatas são rejeitados.
- Preservação do texto anterior antes do tombstone de mensagem apagada e captura de texto anterior quando uma mensagem é editada. Mensagens não autorizadas continuam seguindo a limpeza padrão.
- Revogação que apaga snapshots, libera referências de mídia e bloqueia novas leituras. Retenção e armazenamento respeitam a autorização exata e o limite global configurado.
- Histórico autorizado mostrado dentro do balão da mensagem original; a mídia disponível usa a rota de download autenticada já existente.
- Painel do operador para registrar/revogar autorização, informar evidência e ajustar retenção. A aplicação não verifica a identidade de participantes nem compara a lista automaticamente com o roster do WhatsApp: trata-se de atestação inserida pelo operador.
- Catálogos do dashboard sincronizados em 14 idiomas, com 1.261 chaves por idioma. A auditoria de chaves literais e a verificação de paridade passaram.
- Swagger disponível em `/api/docs` (pt-BR) e `/api/docs/en` (inglês). Os 199 resumos de operação existentes no snapshot são cobertos pelo catálogo pt-BR. A tradução do Swagger continua **parcial**: descrições de operações, parâmetros, exemplos, respostas e várias descrições de propriedades ainda estão em inglês. Rotas, identificadores, schemas e valores do contrato foram preservados.
- Workflow Windows consulta também o Swagger em inglês e mantém apenas `contents: read`. O passo de empacotamento usa compressão menos custosa; o cache npm existente continua vinculado aos dois lockfiles e às ações fixadas. O commit `bc8ca5979` substitui `Copy-Item -Recurse` por cópia paralela `robocopy` para `dist`, `node_modules` e dashboard, aceitando somente códigos de retorno documentados abaixo de 8.

## Verificações desta continuação

| Verificação                                                                                      | Resultado                                                                                                                                   |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit -p tsconfig.json`                                                              | Aprovado.                                                                                                                                   |
| `dashboard/npm run typecheck`                                                                    | Aprovado.                                                                                                                                   |
| `dashboard/npm run i18n:check`                                                                   | Aprovado: 14 catálogos, 1.261 chaves cada.                                                                                                  |
| Testes de locale e endereço alemão (`locales.test.ts`, `locales-de-address.test.ts`)             | Aprovados: 35/35.                                                                                                                           |
| Testes de contraste de borda e RTL                                                               | Aprovados: 21/21.                                                                                                                           |
| Testes backend direcionados: consentimento, mídia, projeção/mutação, OpenAPI e tipos de contrato | Aprovados: 5 suítes, 241 testes; inclui proteção contra apagar mídia fora de `chat-media/`.                                                 |
| Testes direcionados ChatThread e retry de mídia                                                  | Aprovados: 95/95. O painel de autorização foi movido para fora do contêiner rolável e a consulta de consentimento ocorre ao abrir o painel. |
| `npm run openapi:export` e `npm run openapi:check`                                               | Aprovados; snapshot consistente com 167 paths.                                                                                              |
| `npm run build:all`                                                                              | Aprovado: build NestJS, TypeScript do dashboard e Vite de produção.                                                                         |
| `git diff --check`                                                                               | Aprovado após as alterações funcionais e antes do commit.                                                                                   |

As suítes completas de backend e dashboard não foram repetidas nesta continuação. A regressão anterior do dashboard e os diagnósticos das duas falhas residuais do ambiente Linux permanecem nos relatórios da Missão 02.3. Nenhuma conta real do WhatsApp foi conectada.

## Limitações e pendências

- Autorização é registrada por operador a partir de evidência textual; OpenWA não prova identidade, validade da prova nem consentimento atual de todos os participantes. Não apresentar este mecanismo como verificação independente.
- Swagger não está traduzido integralmente. A interface do dashboard tem paridade de chaves, mas paridade não substitui revisão humana de qualidade de cada tradução. A tentativa de gerar o catálogo pt-BR recebeu HTTP 429 do endpoint público; dois endpoints alternativos foram bloqueados com HTTP 403. Nenhuma tradução automática parcial foi incorporada e o produto não depende de tradução remota.
- As verificações focadas do ChatThread passaram depois de mover o painel de autorização para fora do contêiner rolável. A regressão integral do dashboard não foi repetida nesta continuação; resultados anteriores permanecem documentados.
- O run [49214637684](https://github.com/NenoMosca/OpenWA/actions/runs/49214637684), SHA `d115b603b`, falhou na criação do serviço com `sc.exe` código 1639. `bc8ca5979` passou uma linha de argumentos explícita para PowerShell 5.1 e captura stdout/stderr. A revisão `260b0c042` cita `binPath` inteiro como um único valor, inclusive o argumento `--service`. O run [49216519022](https://github.com/NenoMosca/OpenWA/actions/runs/49216519022) falhou porque `.Trim()` recebeu log vazio e escondeu o retorno do `sc.exe`. O run [49217902335](https://github.com/NenoMosca/OpenWA/actions/runs/49217902335) passou em 14m18s para `a10748e1e`: montagem, serviço, API/dashboard/Swagger nos dois idiomas, upgrade, preservação padrão de dados, exclusão explícita e upload do instalador/checksum.
- Permanecem riscos e achados de dependências descritos em `SEGURANCA_MISSAO_FINAL.md`; nenhum manifest ou lockfile foi alterado nesta continuação.
- FFmpeg e o caso DNS/SSRF de `RELATORIO_MISSAO02_3.md` permanecem classificados com as evidências existentes. Não relaxar a proteção SSRF.

## Preservação e entrega

O PR #1 segue aberto e direcionado a `personal`; `task/mission-02-2` avançou por fast-forward até `73e625c1b` (registro documental da homologação). O commit local de trabalho está em `task/mission-final-features`. `main` e releases não foram alteradas. Os runs anteriores continuam sem cancelamento. Nenhuma execução foi cancelada. O run Windows [49217902335](https://github.com/NenoMosca/OpenWA/actions/runs/49217902335) passou para o código `a10748e1e`; runs anteriores permanecem sem cancelamento.
