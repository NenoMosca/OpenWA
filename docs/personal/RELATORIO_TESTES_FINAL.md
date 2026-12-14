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

## Windows — runs e classificação

- O run Windows `49313492762`, head `8038f332eabffc42da65d004326b08ee33514334`, compilou e empacotou o EXE. Instalou o serviço e passou smoke da API, dashboard e Swagger em português e inglês. Falhou no teste ao procurar o atalho Desktop apenas no Desktop do usuário; não confirmou os passos posteriores nem publicou artefato.
- O run Windows `49329368164`, head `1dbacda62c4a7bf018890ecb34d11633f02dab9e`, confirmou a origem exata e passou instalação, API, dashboard/Swagger em pt-BR e inglês, bandeja e atalhos. A atualização voltou a falhar com código 5 ao substituir `OpenWA.Personal.Desktop.exe`; o transcript confirmou que PID 7184 da bandeja, no caminho instalado, foi encerrado e que não restava processo Desktop. O Inno Setup listou `Node.js JavaScript Runtime` usando um arquivo do pacote. Ao mesmo tempo, o script observou o serviço já parado, embora a API respondesse; isso mostra que o teste de recuperação anterior aceitava a resposta de um possível processo Node órfão sem confirmar novo PID do serviço. A desinstalação e o upload não ocorreram. A recuperação foi corrigida para limpar o runtime Node órfão antes de iniciar o serviço, e o smoke agora exige um novo PID do serviço após recuperação.
- O CI completo `49333200213`, head `701ed951bb6208c911c0cc5efd8be20fb7c5f4b2`, terminou com sucesso em todos os jobs de regressão, segurança, build, Docker e scripts. O run Windows do mesmo SHA `49333200015` parou na montagem antes da instalação: `CS0104` por ambiguidade entre `System.ServiceProcess.TimeoutException` e `System.TimeoutException`. A referência foi explicitada como `System.TimeoutException`; o Windows ainda precisa revalidar o pacote e os cenários de serviço/update.
- A checagem de atalho agora procura Desktop do usuário e comum. O workflow fixa `pull_request.head.sha`, verifica igualdade com `git rev-parse HEAD` e grava `SOURCE-COMMIT.txt` para inclusão junto do pacote e manifesto.
- O artefato válido é somente aquele enviado pelo runner Windows de sucesso do head final do PR #1. Confira que o `SOURCE-COMMIT.txt` iguala o head e valide o instalador pelo `SHA256SUMS.txt` do mesmo artefato. Um run vermelho não publica o artefato.
- O runner testa instalação limpa silenciosa, serviço automático/recuperação, APIs, atalhos, processo de bandeja, update preservando dados, desinstalação padrão e exclusão explícita de dados. O self-test do build verifica round-trip sintético de backup criptografado.
- Limite: não há interação/inspeção visual do menu da bandeja ou de diálogos de backup/restauração. Faça essa conferência manual em Windows isolado.

## Falhas e itens não executados

- Run CI `49309751391` do commit anterior falhou em quatro testes de documentação: expectativas de branch personal, lista de workflow, cobertura dos novos métodos SDK e headings do OpenAPI/drift. As inconsistências foram corrigidas; no run `49313492640`, 971/971 testes documentais passaram.
- Runs Windows `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` falharam em checks diferentes: localização do atalho Desktop no primeiro; atualização in-place nos seguintes (código 5, arquivo executável bloqueado). No último, a bandeja foi encerrada, mas o Inno Setup ainda reportou um runtime Node usando arquivos do pacote; o dono exato do handle do executável não foi provado. Também foi identificado um falso positivo no teste de recuperação: processo Node podia responder à API após o serviço parar. O run `49333200015` falhou na compilação Windows por ambiguidade de tipo e esse erro foi corrigido. A limpeza do runtime e a asserção de novo PID do serviço foram compiladas no CI Linux, mas ainda aguardam runner Windows. Nenhuma falha foi mascarada e não há instalador homologado ou artefato válido.
- 183 casos de 14 suítes backend e 32 casos das suítes PostgreSQL foram marcados como skipped pelo runner. Não são aprovados. A maioria das suítes PostgreSQL executadas compara o caminho Postgres/dialeto; 32 casos declarados não executados permanecem limitações registradas.
- A inspeção manual da bandeja/diálogos requer Windows interativo; não ocorreu no runner headless.
- Fluxos de PHP/JVM não foram executados na máquina local por ausência de toolchains; as evidências de CI/contrato devem ser consultadas no PR. Nenhum resultado é inventado como execução local.

## Evidência verificável

- CI Linux: <https://github.com/NenoMosca/OpenWA/actions/runs/49313492640>
- CI completo no commit `701ed951`: <https://github.com/NenoMosca/OpenWA/actions/runs/49333200213>
- Run Windows de baseline (falhou no Desktop): <https://github.com/NenoMosca/OpenWA/actions/runs/49313492762>
- Run Windows com transcript de processos e falha de atualização, sem artefato: <https://github.com/NenoMosca/OpenWA/actions/runs/49329368164>
- Run Windows interrompido na compilação C#: <https://github.com/NenoMosca/OpenWA/actions/runs/49333200015>
- O check atual e o artefato de entrega estão no PR #1: <https://github.com/NenoMosca/OpenWA/pull/1>. O artefato tem retenção de 30 dias; use executável, manifesto e `SOURCE-COMMIT.txt` do mesmo run.
