# Missão final OpenWA Personal — acompanhamento

Documento de retomada e conferência da entrega final. A branch `task/mission-02-2` contém os commits de auditoria e permanece associada ao PR #1, direcionado a `personal`. A branch `main` não foi alterada. Os relatórios e evidências das Missões 02, 02.2 e 02.3 permanecem em `docs/personal/`.

## Estado confirmado

- [x] Trabalho retomado na branch `task/mission-02-2`; árvore limpa antes do início da Missão Final.
- [x] Preservados os commits locais das Missões 02 e 02.2/02.3 e o PR #1.
- [x] `RELATORIO_MISSAO02_3.md`, `EVIDENCIAS_MISSAO02.md` e `HANDOFF_MISSAO03.md` incorporam o diagnóstico de instalação e as falhas residuais.
- [x] Primeiro acesso ao painel agora usa `pt-BR`; a escolha continua alterável no menu de idioma.
- [x] Testes localizados de detecção de idioma, catálogo e idioma português: 38 aprovados.
- [x] Preservado o comportamento de tombstone e limpeza de mensagens revogadas para todas as conversas.
- [ ] Consentimento verificável por participante, escopo por sessão e conversa, arquivo separado, edição/exclusão, retenção e integração cronológica no chat.
- [ ] Concluir tradução e revisão funcional do painel em `pt-BR`; verificar toda a interface em execução.
- [ ] Traduzir interface, descrições e mensagens do Swagger sem alterar o contrato OpenAPI.
- [ ] Implementar serviço Windows, bandeja, atalhos, backup/restauração e configuração local segura.
- [ ] Gerar e validar instalador/desinstalador x64 em runner Windows; publicar somente como artefato de Actions, sem release.
- [ ] Executar regressão final aplicável, controles de segurança e testes sem contas reais do WhatsApp.
- [ ] Atualizar documentação de instalação, operação, atualização, backup/restauração, segurança e hashes SHA-256.
- [ ] Atualizar o PR #1 com a entrega consolidada; não fazer merge.

## Retomada

Na cópia de trabalho atual, confira primeiro branch e alterações com `git status --short --branch`. Para repetir as verificações direcionadas do idioma:

```bash
cd /workspace/OpenWA
node --experimental-strip-types --test dashboard/src/i18n/detect-language-default.test.ts dashboard/src/i18n/detect-language.test.ts dashboard/src/i18n/detect-language-portuguese.test.ts dashboard/src/i18n/locales.test.ts
```

O diagnóstico consolidado dos testes de referência está em `RELATORIO_MISSAO02_2.md` e `RELATORIO_MISSAO02_3.md`; não repetir a suíte completa durante cada alteração. A regressão completa aplicável deve ocorrer antes da entrega final. Testes de rede/WhatsApp devem usar apenas fixtures e ambientes isolados.

## Limitações operacionais já verificadas

- O ambiente de trabalho atual é Linux e não tem `dotnet`, Wine nem Inno Setup instalados; portanto não valida diretamente um executável Windows.
- O acesso à API de Actions retornou HTTP 403 durante a Missão 02.3. O fluxo hospedado Windows ainda precisa ser criado e seu resultado dependerá das permissões da integração e dos runners GitHub disponíveis.
- As falhas herdadas do runner em FFmpeg e DNS/SSRF estão classificadas em `RELATORIO_MISSAO02_3.md`; não devem ser ocultadas, ignoradas ou “corrigidas” relaxando controles.
