# OpenWA Personal — estado consolidado

Atualização: 2026-12-14. Este estado incorpora as evidências das Missões 02, 02.2 e 02.3 ao trabalho final. Nenhuma Missão 03 foi iniciada.

## GitHub e preservação

- Desenvolvimento atual em `task/mission-final-features`, derivada da branch de tarefa do PR #1.
- O PR #1 mantém como destino `personal`; não houve merge.
- `main` permaneceu intacta. Nenhuma release pública foi criada.
- As alterações desta etapa ainda precisam ser commitadas e publicadas no PR. O Actions final deve usar o SHA consolidado.

## Funcionalidades consolidadas

- Anti-Delete e Anti-Edit em conversas exatas para as quais o operador registrou autorização explícita.
- Snapshots incorporados à mensagem original no histórico da conversa; sem autorização, mantém-se a limpeza normal.
- Arquivamento autorizado de texto, imagem, vídeo, áudio e documento; visualização única não é arquivada.
- Retenção limitada, expurgo e revogação que elimina os dados daquele escopo.
- Backup/exportação e restauração/importação incluem consentimentos e snapshots.
- Dashboard oferece ações de autorização e histórico; cinco SDKs cobrem os novos endpoints e a opção de leitura de histórico.
- Dashboard possui 1.261 chaves em cada catálogo e a cobertura de paridade é automatizada. Swagger traduz `title`, `summary` e `description` recursivamente com chaves de idioma pt-BR/inglês; paths, schemas e identificadores permanecem inalterados.
- Windows: instalador, serviço, bandeja, atalhos e pacote com auto-teste sintético de backup. O run histórico `49217902335` aprovou um SHA anterior; o run do SHA definitivo ainda precisa ser executado e conferido.

## Validações observadas nesta etapa

- API NestJS: `npm run build` aprovado.
- Dashboard: `npm run typecheck` e `npm run build` aprovados; 3.179 módulos compilados.
- Tradução dashboard: `npm run i18n:check` aprovado com 14 catálogos/1.261 chaves.
- OpenAPI: snapshot 0.37.0/167 paths sincronizado.
- SDK: 579 pares de contrato conformes; 162 schemas e 125 paths cobertos pelos cinco SDKs.
- Scripts: 511 testes aprovados, sem falhas ou ignorados.
- `npm audit`: raiz e dashboard sem advisories após os overrides documentados.
- E2E inicial: 33 suites/404 testes aprovados; 7 suites/50 testes ignorados; 1 suite/6 testes falhou por hook `beforeAll` de 5 segundos em `search.e2e-spec.ts`. A causa ainda requer reprodução isolada.
- Dashboard completo inicial: 3.094/3.098 aprovados. Três falhas eram URLs de fixture desatualizadas após `includeAuthorizedHistory=true`, uma era foco visível no campo novo. Todos os quatro casos dirigidos passaram após correção; suíte completa pendente de repetição.
- Backend completo: execução `umask 022 && npm test -- --runInBand` em andamento; resultado final será registrado em `RELATORIO_TESTES_FINAL.md`.

Detalhes dos comandos e limitações estão em [RELATORIO_TESTES_FINAL.md](RELATORIO_TESTES_FINAL.md). Os 17 advisories iniciais e correções estão em [RELATORIO_SEGURANCA_FINAL.md](RELATORIO_SEGURANCA_FINAL.md). A história documental das missões anteriores permanece preservada nos relatórios de Missão 02.

## Limite do consentimento

O software registra a atestação do operador e aplica as regras de escopo/retenção/revogação. Ele não identifica participantes nem confirma que consentiram. O operador deve obter e guardar autorização por um meio externo antes de ativar a retenção.

## Critérios ainda sem aprovação final

1. Resultado final do backend e repetição integral do dashboard.
2. Execução isolada de `search.e2e-spec.ts` e registro do E2E definitivo.
3. Execução Windows após o commit definitivo, artefato e manifesto SHA do mesmo run.
4. Conferência interativa real da bandeja e operação visual de backup/restauração em Windows.
5. Commit e atualização do PR #1, sem merge automático.
