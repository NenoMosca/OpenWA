# OpenWA Personal — relatório da Missão Final

**Estado:** em andamento; o produto completo e o instalador ainda não estão homologados.

## Branch e preservação

- Branch de trabalho: `task/mission-02-2`, derivada da integração `personal`.
- PR #1: aberto e direcionado a `personal`: https://github.com/NenoMosca/OpenWA/pull/1.
- `main` não foi alterada; não houve merge nem publicação de release.
- Os documentos e evidências das Missões 02, 02.2 e 02.3 foram preservados. A Missão 02.3 deixou de ser uma tarefa independente e seus resultados fazem parte deste acompanhamento.
- Nenhuma conta real do WhatsApp foi conectada; os novos testes Windows usam arquivos sintéticos.

## Implementações incorporadas

- O primeiro acesso ao dashboard seleciona pt-BR; os 14 catálogos mantêm as 1.245 chaves.
- O backend aceita bind host opcional. Sem `BIND_HOST`, preserva o caminho anterior; o serviço Windows define `127.0.0.1` e usa pipe local autenticado para encerramento.
- Incluídos projeto .NET de tray/serviço, scripts de instalação e atualização, recuperação do serviço, ícone e instalador Inno Setup x64 com escolha de retenção de dados na desinstalação.
- A bandeja oferece controles do serviço, painel, Swagger, configuração, logs e fluxo de backup/restauração criptografado.
- O workflow Windows está em `.github/workflows/personal-windows-package.yml` e tenta validar build, backup sintético, instalação, serviço em loopback, painel, Swagger, atualização, preservação/exclusão dos dados e manifesto SHA-256.
- `SEGURANCA_MISSAO_FINAL.md`, `INSTALACAO_WINDOWS.md` e `STATUS_MISSAO_FINAL.md` documentam controles e pendências.

## Validações desta etapa

| Verificação | Resultado |
|---|---|
| `git diff --check` | Aprovado, sem whitespace errors. |
| `npx tsc --noEmit -p tsconfig.json` | Aprovado. |
| `npx jest --runInBand src/main-boot-shutdown.spec.ts src/windows-service-control-pipe.spec.ts` | 2 suítes, 6 testes aprovados. |
| `npm test` em `dashboard/` | 3.097 testes aprovados, 0 falhas após alinhar o teste do fallback à mudança de idioma padrão para pt-BR. |
| `npm run openapi:check` | Aprovado; snapshot da versão 0.37.0 com 166 paths corresponde ao documento gerado. |
| `npm run i18n:check` em `dashboard/` | Aprovado; 14 catálogos, 1.245 chaves cada. |
| `node --experimental-strip-types --test src/i18n/detect-language-default.test.ts` em `dashboard/` | 1 teste aprovado; pt-BR inicial. |
| `npm audit --omit=dev` raiz/dashboard | Raiz: 15 moderadas, 0 altas/críticas, sem correção automática. Dashboard: 0. Ver `SEGURANCA_MISSAO_FINAL.md`. |
| Actions `49197116253` — dependências e build API/dashboard | Aprovados em `windows-2022`. |
| Actions `49197116253` — publish .NET e compilação do instalador | Aprovados no runner `windows-2022`. |
| Actions `49197116253` — autoteste criptográfico de backup/restauração | Aprovado como etapa da montagem do payload. |
| Actions `49197116253` — instalação/serviço/API/dashboard/Swagger | Reprovado: o instalador retornou sucesso, mas `Get-Service OpenWAPersonalService` não encontrou o serviço; as verificações HTTP não chegaram a executar. |
| Actions `49198489564` — build duplicado de commit anterior | Cancelado antes da instalação para manter apenas o run do HEAD atual. |
| Actions `49200021070` — diagnóstico com transcript e log do Inno Setup | Reprovado na instalação: `Install-Service.ps1` falhou em `Set-Acl`; Windows PowerShell 5.1 não carregou `Microsoft.PowerShell.Security` porque encontrou membros `ObjectSecurity` duplicados (`AuditToString`, `AccessToString`, `Sddl`, `Access`, `Group`, `Owner`, `Path`). Build, publish .NET, autoteste de backup e compilação do instalador passaram; smoke HTTP/desinstalação não executaram. |
| Commit `80eb0572d` — substituição de `Set-Acl` por `icacls` | Corrige a causa diagnosticada, preservando as ACEs de controle total somente para SYSTEM, LocalService, Administradores e usuário instalador. O runner ainda precisa validar essa correção. |

Os resultados de baseline mais amplos não foram repetidos; continuam disponíveis nos relatórios das Missões 02, 02.2 e 02.3. As duas falhas residuais antigas estão classificadas como ambientais, com evidências de runner e DNS nos documentos existentes.

## Pendências impeditivas

1. Implementar o arquivo de mensagens apagadas/editadas somente com consentimento verificável de participantes. Faltam escopo por sessão e conversa, histórico separado, retenção, revogação/expurgo, mídia autorizada e apresentação cronológica no thread. A limpeza padrão de mensagens revogadas permanece ativa e não deve ser enfraquecida.
2. Traduzir integralmente o Swagger e oferecer pt-BR/inglês para interface e prosa, preservando os identificadores e a estrutura do contrato.
3. Validar o commit `80eb0572d` em Actions. O run `49200021070` localizou e registrou a falha em `Set-Acl`; o run seguinte precisa passar instalação, serviço, API/dashboard/Swagger e desinstalação antes de disponibilizar qualquer instalador.
4. Executar a regressão final aplicável, revisar a interface em uma sessão Windows interativa e gerar os relatórios de operação/atualização/hash apenas depois de obter artefato válido.
5. Homologação real com participantes não foi realizada; nenhuma conta real foi conectada nesta tarefa. Não declarar concluídos QR, múltiplas sessões com engines reais ou consentimento de participantes com base nos testes sintéticos.

## Conclusão

Há commits úteis para o idioma do dashboard, isolamento Windows, serviço/tray, instalador e backup criptografado, e o PR está atualizado. Porém, as funcionalidades de consentimento e a tradução completa do Swagger continuam sem implementação, e a execução Windows ainda não havia terminado quando este relatório foi escrito. Portanto, o critério de entrega do produto completo não foi satisfeito nesta atualização. Consulte o checklist persistente em `STATUS_MISSAO_FINAL.md` para retomar o trabalho.
