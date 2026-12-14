# Missão final OpenWA Personal — acompanhamento

Documento de retomada e conferência da entrega final. A branch `task/mission-02-2` contém os commits de auditoria e permanece associada ao PR #1, direcionado a `personal`. A branch `main` não foi alterada. Os relatórios e evidências das Missões 02, 02.2 e 02.3 permanecem em `docs/personal/`.

## Estado confirmado

- [x] Trabalho retomado na branch `task/mission-02-2`; árvore limpa antes do início da Missão Final.
- [x] Preservados os commits locais das Missões 02 e 02.2/02.3 e o PR #1.
- [x] `RELATORIO_MISSAO02_3.md`, `EVIDENCIAS_MISSAO02.md` e `HANDOFF_MISSAO03.md` incorporam o diagnóstico de instalação e as falhas residuais.
- [x] Primeiro acesso ao painel agora usa `pt-BR`; a escolha continua alterável no menu de idioma.
- [x] Testes localizados de detecção de idioma, catálogo e idioma português: 38 aprovados.
- [x] Regressão completa do dashboard após corrigir a expectativa do fallback pt-BR: 3.097 aprovados, 0 falhas.
- [x] API aceita um hostname de bind explícito sem mudar o padrão de servidores; testes verificam `127.0.0.1` e um canal de encerramento local autenticado.
- [x] Validação da camada Node: ESLint direcionado e TypeScript sem emissão passaram; 6 testes de shutdown/bind/pipe passaram.
- [x] Catálogo pt-BR contém as 1.245 chaves da interface; `npm run i18n:check` aprovou todos os 14 catálogos.
- [x] Criado o primeiro pacote-fonte Windows: serviço com recuperação, bandeja, bind de loopback, ACL local e instalador Inno Setup com retenção de dados no uninstall.
- [x] Adicionado workflow Windows x64 para compilar, instalar, iniciar serviço isolado, testar API/dashboard/Swagger, atualizar e desinstalar com dados sintéticos sem conectar WhatsApp.
- [x] Criado [guia de instalação Windows](INSTALACAO_WINDOWS.md) com limites atuais explicitados.
- [x] Implementado na bandeja o fluxo de backup/restauração criptografado e um teste sintético de cifra, restauração, senha incorreta e caminho ZIP malicioso. O código está commitado em `3e25825e0`; o autoteste desse commit passou em Actions, mas a instalação do pacote falhou por serviço ausente.
- [x] Registrados controles e pendências em [relatório de segurança](SEGURANCA_MISSAO_FINAL.md).
- [x] Auditoria npm das dependências de produção: 15 vulnerabilidades moderadas transitivas na raiz, 0 altas/críticas e 0 no dashboard; atualizações sem correção automática continuam pendentes.
- [x] Preservado o comportamento de tombstone e limpeza de mensagens revogadas para todas as conversas.
- [ ] Consentimento verificável por participante, escopo por sessão e conversa, arquivo separado, edição/exclusão, retenção e integração cronológica no chat. Sem esta camada, não ativar o arquivo de conteúdo de terceiros.
- [ ] Concluir tradução e revisão funcional do painel em `pt-BR`; verificar toda a interface em execução.
- [x] Runner Windows compilou a API, dashboard, tray e instalador, e passou o autoteste sintético criptográfico/restauração.
- [x] Diagnosticar os runs `49197116253` e `49200021070`: `Set-Acl` não carregou no Windows PowerShell 5.1 devido a erro de membros duplicados em `Microsoft.PowerShell.Security`.
- [ ] Validar `80eb0572d`, que substituiu `Set-Acl` por `icacls` e mantém a ACL restrita; conferir instalação, atalhos, serviço, controles da bandeja, API/dashboard/Swagger e desinstalação em Actions.
- [ ] Validar no runner Windows o backup/restauração do banco SQLite, sessões e mídias, incluindo reabertura de serviço e rollback; revisar acesso à senha e limpeza do ZIP temporário.
- [ ] Gerar e validar o instalador/desinstalador x64 em runner Windows; disponibilizá-lo somente como artefato de Actions, sem release.
- [ ] Traduzir interface, descrições, parâmetros e respostas do Swagger para pt-BR e inglês, mantendo a estrutura OpenAPI inalterada.
- [ ] Executar regressão final aplicável, controles de segurança e testes sem contas reais do WhatsApp.
- [ ] Atualizar documentação de instalação, operação, atualização, backup/restauração, segurança e hashes SHA-256 após o artefato passar.
- [ ] Atualizar o PR #1 com a entrega consolidada; não fazer merge.

## Retomada

Comando único para retomar a branch sincronizada:

```bash
git switch task/mission-02-2 && git pull --ff-only origin task/mission-02-2
```

Depois leia este checklist e `RELATORIO_FINAL_MISSAO.md`; o próximo item ativo é validar em Actions a correção `80eb0572d`. Para repetir as verificações direcionadas do idioma:

```bash
cd /workspace/OpenWA
node --experimental-strip-types --test dashboard/src/i18n/detect-language-default.test.ts dashboard/src/i18n/detect-language.test.ts dashboard/src/i18n/detect-language-portuguese.test.ts dashboard/src/i18n/locales.test.ts
```

O diagnóstico consolidado dos testes de referência está em `RELATORIO_MISSAO02_2.md` e `RELATORIO_MISSAO02_3.md`; não repetir a suíte completa durante cada alteração. A regressão completa aplicável deve ocorrer antes da entrega final. Testes de rede/WhatsApp devem usar apenas fixtures e ambientes isolados.

## Limitações operacionais já verificadas

- O ambiente de trabalho atual é Linux e não tem `dotnet`, Wine nem Inno Setup instalados; portanto não valida diretamente um executável Windows.
- Na Missão 02.3, a integração não tinha permissão para consultar Actions (HTTP 403). Na Missão Final, Actions hospedado compilou e empacotou o instalador, aprovou o autoteste de backup/restauração, mas reprovou a instalação no run `49200021070` por falha de carregamento do módulo de ACL no PowerShell 5.1. O commit `80eb0572d` troca a forma de aplicar ACL; seu smoke test ainda está pendente.
- As falhas herdadas do runner em FFmpeg e DNS/SSRF estão classificadas em `RELATORIO_MISSAO02_3.md`; não devem ser ocultadas, ignoradas ou “corrigidas” relaxando controles.
