# OpenWA Personal — Relatório da Missão 02.2

## Estado preservado

- Branch de origem: `personal`.
- Commit anterior preservado: `2361e898cc91f25cdf3be8cc1091957ac8b1b559`.
- Base da Missão 02: `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`.
- Nenhum código funcional, `package.json` ou lockfile foi alterado.
- `main` não foi alterada. Nenhuma conta WhatsApp real foi conectada.

## Diagnóstico e correção do ambiente

Versões: Node `v24.22.3`, npm `11.19.1`. Node é compatível com `.nvmrc`/`engines`. Registry configurado e usado: `https://registry.npmjs.org/`; strict SSL estava ativo. O cache padrão em `/home/agent/.npm` e o cache node-gyp em `/home/agent/.cache/node-gyp` não podiam ser criados no sandbox. Os nomes de variáveis de proxy foram inspecionados, sem imprimir valores; o npm não tinha `proxy` nem `https-proxy` próprios.

`npm cache verify` no padrão falhou com ENOENT no diretório padrão, não por SRI. Cache novo em `/tmp/openwa-npm-cache` verificou inicialmente 0 entries. A primeira instalação controlada obteve tarballs e parou quando `better-sqlite3` acionou node-gyp e tentou gravar o diretório de cache de headers inacessível. Redirecionando `npm_config_devdir=/tmp/openwa-node-gyp`, a repetição com o mesmo registry e cache concluiu. O cache final verificou 1.067 entradas/143.814.183 bytes.

Na execução antiga da Missão 02, os avisos `tarball data ... seems to be corrupted` mencionavam vários pacotes, por exemplo `zod-to-json-schema@3.25.2` e `@nestjs/common@11.2.12`, mas os logs originais não foram retidos neste ambiente e npm não mostrou hashes recebidos. Hashes SRI esperados estão registrados em `EVIDENCIAS_MISSAO02.md`. A instalação posterior passou os mesmos SRI sem warnings; não há evidência de lockfiles corrompidos, truncamento persistente ou necessidade de trocar registry. A causa observada que bloqueava a instalação corrente era inacessibilidade dos diretórios home de cache. Nenhuma validação TLS, certificado ou integrity foi desativada.

## Homologação

Passaram: dashboard (3.096 testes), `test:scripts` (511), TypeScript backend e dashboard, build de produção backend/dashboard, validação OpenAPI (166 paths) e smoke de produção com SQLite isolado: health, Swagger JSON e HTML do dashboard retornaram HTTP 200. O serviço foi encerrado e a porta deixou de responder.

A suíte backend executou 958 suítes; 942 passaram, 14 foram skipped e 2 falharam, totalizando 26.284 testes aprovados, 181 skipped e 3 falhos. Os dois testes de morte de subprocessos em `src/modules/media/ffmpeg-run.spec.ts` falharam também em execução isolada: os processos netos continuam observáveis após kill. Há 21 zombies na tabela do contêiner, consistente com limitação do processo init/reaping desse ambiente, mas isso precisa ser confirmado em runner Linux/VM com init apropriado.

Um teste de redirect em `src/modules/status/status-post-media-url-refusal.spec.ts` excedeu o timeout de 5 s em execução completa e isolada (9 outros casos passaram). A spec sobe um servidor local e valida bloqueio SSRF de um redirect. O ambiente tem rede restrita e variáveis de proxy globais; isso pode interferir na tentativa de acesso loopback. Deve ser repetido em runner sem proxy para loopback/rede local, preservando o guard de SSRF.

O primeiro backend run usou `umask 0077` e falhou um teste de modo SQLite (esperava 0644, recebeu 0600). Reexecutar com `umask 022` removeu essa falha. Isso foi configuração do processo, sem alteração de arquivos. A suíte `test:e2e` iniciou, mas o ambiente tornou-se indisponível/reconectou; o executor perdeu a sessão e, após retorno, não havia processo nem resumo final. Portanto, e2e permanece inconclusivo.

## Conclusão

**Não declarar homologação integral da base concluída.** Build, OpenAPI, tipos, painel, scripts e smoke local foram aprovados. Permanecem bloqueios para aprovação total: duas falhas de subprocesso potencialmente específicas do container, um timeout de redirect potencialmente específico da rede e execução e2e sem resultado. Nenhuma falha exigiu mudança de aplicação; esta missão não iniciou implementação da Missão 03.

Comandos, hashes, contagens e saídas encontram-se em `docs/personal/EVIDENCIAS_MISSAO02.md`. Recomenda-se repetir apenas as specs de processo e redirect e a suíte e2e em runner apropriado, com `umask 022`, init que reaper processos e loopback fora do proxy. Não relaxar proteções nem alterar lockfiles.
