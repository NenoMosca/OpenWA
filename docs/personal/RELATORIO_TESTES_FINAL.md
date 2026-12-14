# Relatório consolidado de testes — OpenWA Personal

Todos os cenários usam fixtures e dados sintéticos. Nenhuma conta real do WhatsApp foi conectada. Os resultados abaixo mantêm os ignorados separados dos aprovados.

## Actions Linux — baseline verificado

Run CI `49313492640`, head `8038f332eabffc42da65d004326b08ee33514334`, conclusão `success`.

| Área                          | Evidência                                            | Resultado                                                                                                                                                      |
| ----------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend unitário              | Job `Test`, passo `Run unit tests`                   | 947 suítes passaram; 14 ignoradas. 26.353 testes passaram; 183 ignorados; nenhuma falha. Os ignorados não contam como aprovados.                               |
| Documentação, OpenAPI e drift | `npm run test:docs` no job `Test`                    | 40 suítes; 971 passaram; 0 falhas/ignorados. Inclui contratos e drift das migrações.                                                                           |
| Scripts                       | `npm run test:scripts` no job `Test`                 | 511 passaram; 0 falhas/ignorados.                                                                                                                              |
| E2E                           | `npm run test:e2e`; Redis provisionado pelo workflow | 41 suítes; 460 passaram; 0 falhas/ignorados.                                                                                                                   |
| Dashboard                     | job `Dashboard`, testes normal e com cobertura       | 3.098 passaram; 0 falhas/ignorados; cobertura agregada 88,21% linhas, 93,43% branches e 91,39% funções. Typecheck, lint, formatação e build aprovados.         |
| PostgreSQL                    | job `Test (PostgreSQL migrations)`                   | 59 migrações aplicadas desde zero; defaults UUID verificados. 36 suítes; 2.749 passaram e 32 foram ignorados (dialeto); 0 falhas. Ignorados não são aprovados. |
| TypeScript/lint/contratos     | job `Lint`                                           | ESLint e typecheck completos; Prettier; OpenAPI snapshot; SDKs/contrato e cobertura da documentação; todos aprovados.                                          |
| Segurança npm                 | job `Security audit`                                 | Auditorias raiz, dashboard e SDK JS sem advisories.                                                                                                            |
| Build                         | job `Build`                                          | Build de produção e teste real isolado do adaptador Baileys aprovados; 292 testes/292 passaram no passo do adaptador. Artefato `dist` anexado ao run.          |
| Docker                        | jobs amd64/arm64                                     | Construção e verificações de usuário não root/bibliotecas aprovadas; sem publicação de imagem.                                                                 |
| Backup/restore de scripts     | job `Shell scripts`                                  | `shellcheck` e todos os smoke checks passaram; dados e arquivos sintéticos.                                                                                    |

## Dashboard, SDKs e funcionalidades personalizadas

- Dashboard: 3.098/3.098 testes no Actions, 0 ignorados. `npm run i18n:check` verifica 1.261 chaves em 14 catálogos.
- SDKs JavaScript, Python, PHP, Go e Java: testes/contratos registrados nas etapas anteriores do PR; CI JavaScript cobre SDK JS; testes de contrato cobrem 579 pares, 162 schemas e 125 paths. Ferramentas PHP/Maven não estão instaladas neste ambiente local, por isso essas linguagens dependem dos checks próprios/CI do repositório.
- Arquivamento/mídia e autorização: grupo dirigido previamente aprovado com 103 testes em `chat-archive.service.spec.ts` e `chat-media-archive.service.spec.ts`; validações adicionais de autorização, Swagger e mídias registraram 96 aprovados. Persistência de sessões e isolamento dirigidos: 104 aprovados; round-trip SQLite descartável preservou duas sessões, consentimento e snapshot após reabertura.
- Funcionalidades testadas com dados sintéticos: escopo de sessão/conversa, mensagens editadas/apagadas, história na conversa original, tipos de mídia permitidos, view-once excluído, retenção/expurgo/revogação e backup/restauração.

## Validação local do commit recuperado

Commit de origem: `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f`, branch local `local/openwa-final`. As dependências foram instaladas pelos lockfiles, sem alterar Node global: Node `v24.22.0` veio do arquivo oficial `node-v24.22.0-win-x64.zip`, conferido com `SHASUMS256.txt` (SHA-256 `f9683a19877e12a9b167305c8db71040d812876359de21f0d2e97c3f321f80c3`). NPM `11.19.1`; SDK .NET `8.0.428`; Inno Setup `6.7.3` instalado no perfil do usuário; Chrome for Testing `158.0.8127.88` em cache Puppeteer próprio. `npm ci` instalou as árvores raiz e dashboard; ambas reportaram zero advisories e `better-sqlite3` carregou.

| Verificação local | Resultado |
| --- | --- |
| `npm run build:all` em Windows com Node 24 | API e dashboard de produção compilados. |
| `windows/build-package.ps1` | Compilou o app de bandeja como `win-x64` self-contained, executou o autoteste de backup/restauração criptografado e compilou o instalador Inno Setup. |
| Quatro suítes direcionadas em Windows (arquivo/mutações) | 111/111 testes aprovados. |
| Dez suítes Linux direcionadas (arquivo, mutações, histórico, ownership, backup/import e restauração) | 229/229 aprovados no WSL Ubuntu 24.04. |
| Seis suítes que sofreram timeout no lote paralelo, repetidas isoladamente com limite padrão | 273/273 aprovados. Há sobreposição entre os dois lotes direcionados; não somar como casos distintos. |
| `npm run test:docs` em WSL com histórico Git completo e `jq` isolado | 971/971 aprovados. |
| `npm run test:scripts` em WSL | 511/511 aprovados. |
| Dashboard `test:unit` / `typecheck` / `i18n:check` | 3.098/3.098 aprovados; typecheck aprovado; 1.261 chaves presentes em cada um dos 14 catálogos. |
| `npm run build:all` repetido em WSL | Build aprovado. |

O teste completo backend também foi tentado em WSL. Sob execução paralela no WSL, a primeira repetição registrou 945 suítes aprovadas, 14 filtradas por lane e 18 testes falhos/183 skips; 17 falhas vinham de `jq` extraído localmente sem sua biblioteca compartilhada no processo filho, e uma fixture `.invalid` demorou mais de 5 s por limitação de DNS/egress. Com shim `jq` local e timeout de 15 s, a segunda repetição registrou 941 suítes aprovadas, 14 filtradas, 10 testes falhos/183 skips; seis suítes SQLite/restauração excederam o limite sob paralelismo. As seis passaram isoladamente com o timeout padrão (273/273). A fixture de rede passou isolada com 20 s e `release-tags` passou após o shim de biblioteca. O resultado completo local, portanto, não é marcado como verde. O baseline integral verde disponível continua sendo o CI `49333200213` no commit `701ed951`; o commit recuperado seguinte restringe a alteração à qualificação do tipo .NET `System.TimeoutException` e ao log da validação Windows. Consulte os limites acima junto com o resultado do CI, sem contar skips como aprovados.

O instalador local foi criado a partir do commit acima, tem 272.795.797 bytes e SHA-256 `f663b492b24e3c0c38c093c4a91de893ada0b9c8c4a1695339d5aaaa22d692ae`. `SOURCE-COMMIT.txt` e `SHA256SUMS.txt` estão na mesma pasta `windows/output`. Após aprovação da elevação e nova pré-checagem sem instalação/dados prévios e com porta 2785 livre, o smoke administrativo local terminou com `WINDOWS_PACKAGE_SMOKE=PASS`, exit code 0, sem conta WhatsApp. Passaram: instalação limpa; serviço `Automatic`; health/API, painel e Swagger pt-BR/en em loopback; atalhos do Iniciar/Desktop; processo da bandeja permaneceu aberto; stop/start; encerramento do PID do serviço pertencente ao executável OpenWA e recuperação saudável com PID novo `356 → 14208`; atualização in-place fechando a bandeja e preservando o sentinel sintético; desinstalação padrão removendo serviço e preservando o sentinel; segunda instalação; desinstalação `/DELETEPERSONALDATA` removendo os dados sintéticos e pasta de programa. Transcript: `%TEMP%\openwa-personal-final\windows-smoke-transcript.log`; logs do Inno Setup no mesmo diretório temporário.

O pós-inventário confirmou ausência do serviço, programa, dados, listener 2785, bandeja e runtime Node do OpenWA. Três processos Node observados após o smoke pertencem ao ambiente Codex; nenhum Node de outro projeto foi encerrado. A inspeção visual do menu da bandeja e operação interativa dos diálogos de backup/restauração permanecem pendentes porque a automação de interface informou “Computer Use was not approved to use desktop.”

## Windows — runs e classificação

- O run Windows `49313492762`, head `8038f332eabffc42da65d004326b08ee33514334`, compilou e empacotou o EXE. Instalou o serviço e passou smoke da API, dashboard e Swagger em português e inglês. Falhou no teste ao procurar o atalho Desktop apenas no Desktop do usuário; não confirmou os passos posteriores nem publicou artefato.
- O run Windows `49329368164`, head `1dbacda62c4a7bf018890ecb34d11633f02dab9e`, confirmou a origem exata e passou instalação, API, dashboard/Swagger em pt-BR e inglês, bandeja e atalhos. A atualização voltou a falhar com código 5 ao substituir `OpenWA.Personal.Desktop.exe`; o transcript confirmou que PID 7184 da bandeja, no caminho instalado, foi encerrado e que não restava processo Desktop. O Inno Setup listou `Node.js JavaScript Runtime` usando um arquivo do pacote. Ao mesmo tempo, o script observou o serviço já parado, embora a API respondesse; isso mostra que o teste de recuperação anterior aceitava a resposta de um possível processo Node órfão sem confirmar novo PID do serviço. A desinstalação e o upload não ocorreram. A recuperação foi corrigida para limpar o runtime Node órfão antes de iniciar o serviço, e o smoke agora exige um novo PID do serviço após recuperação.
- O CI completo `49333200213`, head `701ed951bb6208c911c0cc5efd8be20fb7c5f4b2`, terminou com sucesso em todos os jobs de regressão, segurança, build, Docker e scripts. O run Windows do mesmo SHA `49333200015` parou antes da instalação por `CS0104` entre `System.ServiceProcess.TimeoutException` e `System.TimeoutException`; a referência foi explicitada no commit recuperado. O build Windows e o smoke de serviço/update/uninstall do commit final passaram localmente, conforme a seção acima.
- A checagem de atalho agora procura Desktop do usuário e comum. O workflow fixa `pull_request.head.sha`, verifica igualdade com `git rev-parse HEAD` e grava `SOURCE-COMMIT.txt` para inclusão junto do pacote e manifesto.
- O artefato válido é somente aquele enviado pelo runner Windows de sucesso do head final do PR #1. Confira que o `SOURCE-COMMIT.txt` iguala o head e valide o instalador pelo `SHA256SUMS.txt` do mesmo artefato. Um run vermelho não publica o artefato.
- O runner testa instalação limpa silenciosa, serviço automático/recuperação, APIs, atalhos, processo de bandeja, update preservando dados, desinstalação padrão e exclusão explícita de dados. O self-test do build verifica round-trip sintético de backup criptografado.
- Limite: não há interação/inspeção visual do menu da bandeja ou de diálogos de backup/restauração. Faça essa conferência manual em Windows isolado.

## Falhas e itens não executados

- Run CI `49309751391` do commit anterior falhou em quatro testes de documentação: expectativas de branch personal, lista de workflow, cobertura dos novos métodos SDK e headings do OpenAPI/drift. As inconsistências foram corrigidas; no run `49313492640`, 971/971 testes documentais passaram.
- Os runs Windows históricos `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` falharam em checks diferentes: localização do atalho Desktop no primeiro; atualização in-place nos seguintes (código 5, arquivo executável bloqueado). O último identificou Node.js do runtime ainda usando arquivos e um falso positivo de health sem confirmar novo PID do serviço. O run `49333200015` falhou na compilação por ambiguidade C#, depois corrigida. Essas execuções não publicaram artefato; o build local do commit final e seu smoke administrativo passaram como descrito acima. Nenhuma falha histórica foi mascarada.
- 183 casos de 14 suítes backend e 32 casos das suítes PostgreSQL foram marcados como skipped pelo runner. Não são aprovados. A maioria das suítes PostgreSQL executadas compara o caminho Postgres/dialeto; 32 casos declarados não executados permanecem limitações registradas.
- A inspeção visual/interativa do menu da bandeja e dos diálogos não foi realizada. O smoke local confirmou que o processo da bandeja permanece vivo e que atualização/desinstalação o encerram; a automação de interface foi bloqueada com “Computer Use was not approved to use desktop.”
- Fluxos de PHP/JVM não foram executados na máquina local por ausência de toolchains; as evidências de CI/contrato devem ser consultadas no PR. Nenhum resultado é inventado como execução local.

## Evidência verificável

- CI Linux: <https://github.com/NenoMosca/OpenWA/actions/runs/49313492640>
- CI completo no commit `701ed951`: <https://github.com/NenoMosca/OpenWA/actions/runs/49333200213>
- Run Windows de baseline (falhou no Desktop): <https://github.com/NenoMosca/OpenWA/actions/runs/49313492762>
- Run Windows com transcript de processos e falha de atualização, sem artefato: <https://github.com/NenoMosca/OpenWA/actions/runs/49329368164>
- Run Windows interrompido na compilação C#: <https://github.com/NenoMosca/OpenWA/actions/runs/49333200015>
- O check atual e o artefato de entrega estão no PR #1: <https://github.com/NenoMosca/OpenWA/pull/1>. O artefato tem retenção de 30 dias; use executável, manifesto e `SOURCE-COMMIT.txt` do mesmo run.
