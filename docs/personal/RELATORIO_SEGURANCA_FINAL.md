# Relatório consolidado de segurança

Data da auditoria: 2026-12-14. Árvore de dependências analisada: lockfile raiz, dependências de produção e desenvolvimento; dashboard auditado em árvore separada. Os endereços de proxy foram omitidos. Nenhum token foi solicitado ou incluído.

## Resultado do audit

O audit do lockfile raiz de referência (commit `d115b603b`) encontrou 27 entradas de pacotes vulneráveis, agrupadas em 17 advisories distintos; o npm as classificou como moderadas. A auditoria de produção `npm audit --omit=dev` registrada no PR #1 apontava 15 entradas moderadas. Os números de pacotes são transitivos e não representam causas independentes. O lockfile raiz final foi revalidado com `npm audit --json`: 0 informativos, 0 baixos, 0 moderados, 0 altos e 0 críticos. A primeira auditoria independente do lockfile do dashboard encontrou nove entradas transitivas baixas causadas pelo mesmo `minimatch` 11.0.9; fixar `minimatch@11` em 11.0.13 removeu as nove. A segunda auditoria do dashboard também retornou zero em todas as severidades. O `better-sqlite3` instalado carregou com sucesso após `npm ci`.

## Advisories avaliados individualmente

| Advisory e risco                                                                                 | Correção aplicada                                   | Estado final                                              |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------- |
| GHSA-rmxm-3fg6-px4f — dupla decodificação de caminho em `@hono/node-server`                      | Override compatível para `@hono/node-server` 2.1.12 | Corrigido; sem código de servidor modificado              |
| GHSA-jpvv-r467-5p4w — barra invertida contorna controles de caminho no proxy                     | Mesmo upgrade para 2.1.12                           | Corrigido                                                 |
| GHSA-qv5m-9pm6-hqp3 — `ECONNRESET` durante upgrade WebSocket pode encerrar o processo            | Mesmo upgrade para 2.1.12                           | Corrigido                                                 |
| GHSA-4m76-xfj5-7975 — `mount()` encaminha caminho fora do escopo de middleware                   | Override do Hono para 4.13.27                       | Corrigido                                                 |
| GHSA-h7mg-cq63-vhpq — RegExpRouter não aplica middleware wildcard em certos caminhos codificados | Mesmo upgrade para 4.13.27                          | Corrigido                                                 |
| GHSA-46wx-v44x-9hh2 — `csrf()` omite `text/ping`                                                 | Mesmo upgrade para 4.13.27                          | Corrigido                                                 |
| GHSA-4h7h-rv7c-7m2v — validador de formulário aceita multipart com parâmetros extras             | Mesmo upgrade para 4.13.27                          | Corrigido                                                 |
| GHSA-3gg2-335m-rxc6 — helper `css` não escapa um fechamento de tag dividido                      | Mesmo upgrade para 4.13.27                          | Corrigido                                                 |
| GHSA-3g3m-2fjr-6pw4 — cancelamento AbortSignal pode não interromper caminhada de arquivos        | Override de `glob` para 15.0.3                      | Corrigido                                                 |
| GHSA-qxr8-q827-836c — padrão `ignore` não aplica limite de expansão de chaves                    | Mesmo upgrade para 15.0.3                           | Corrigido                                                 |
| GHSA-c6wh-w8c3-cv3g — padrão absoluto `ignore` pode não ser aplicado com braces no caminho       | Mesmo upgrade para 15.0.3                           | Corrigido                                                 |
| GHSA-g3hv-75wg-m249 — amplificação de `globparts` pode causar DoS em `minimatch`                 | Overrides dos ramos v9/v10/v11 para 11.0.13         | Corrigido                                                 |
| GHSA-c859-jr93-m5j4 — `minimatch.escape()` não corresponde literalmente em alguns casos          | Mesmo upgrade para 11.0.13                          | Corrigido                                                 |
| GHSA-3924-r96c-gp9w — chave de protótipo contorna ponderação de cache                            | Mesmo upgrade para 11.0.13                          | Corrigido                                                 |
| GHSA-vr58-973w-rrxh — recursão não limitada em `Any.fromObject`                                  | Override para protobufjs 7.6.6                      | Corrigido; protocolo OpenWA não mudou                     |
| GHSA-85hq-9rm8-3w8q — protobuf malformado atravessa limites de campos/mensagens                  | Mesmo upgrade para 7.6.6                            | Corrigido                                                 |
| GHSA-6jpm-p5cq-9q44 — Terser pode incluir `sourcesContent` de sourcemap                          | Override para Terser 5.51.4                         | Corrigido                                                 |
| GHSA-3924-r96c-gp9w — mesma falha de cache em `minimatch` no lockfile independente do dashboard  | Override `minimatch@11` para 11.0.13 no dashboard   | Corrigido; audit independente do dashboard sem advisories |

O `jest` foi fixado em 30.4.2 por estabilidade. O override seguro de `glob@15` tornou incompatível a implementação callback de `test-exclude@6`; CI mostrou `TypeError` durante a coleta de suítes. O override foi atualizado para `test-exclude@7.0.1`, que usa a API assíncrona de `glob`. A regressão completa passou no CI Linux `49313492640` (26.353 aprovados e 183 ignorados, discriminados em `RELATORIO_TESTES_FINAL.md`). O audit permaneceu em zero. A auditoria transitiva também apontava Nest CLI e `whatsapp-web.js` pela cadeia vulnerável de `glob`/`minimatch`; os overrides atualizam essas cadeias sem rebaixar as dependências de execução.

As árvores independentes do dashboard e SDK JavaScript foram auditadas; ambas terminaram sem advisories após os overrides. O SDK Python foi instalado em venv descartável e passou `pip-audit` depois da atualização do `pip` do próprio ambiente. PHPUnit/Composer, Maven/Javac e Go não estão disponíveis neste ambiente, então suas árvores de dependências não foram auditadas por ferramenta nativa.

## Revisão dos limites de segurança

- SSRF: os bloqueios de destinos privados, loopback, redirecionamentos e validação de URL foram mantidos. Nenhum teste ou variável de segurança foi desativado para limpar o audit.
- Arquivamento: autorização é restrita a sessão/conversa; falha fechada sem autorização; JIDs com curingas não são aceitos; arquivos revogados são apagados somente dentro do namespace próprio `chat-media/`; arquivos de visualização única não são arquivados.
- Autenticação/autorização: a chave de API permanece obrigatória; as rotas de consentimento usam função e capability de gerenciamento de conversa; limites por sessão e conversa permanecem ativos.
- Windows: serviço executa como `LocalService`, HTTP escuta em loopback e ACL da pasta de estado limita acesso. O instalador conserva dados por padrão; a remoção exige opção explícita.
- Backups: criptografia autenticada AES-GCM por blocos, senha local, limites de tamanho e validação de caminhos antes da extração; a senha não é armazenada no arquivo.
- Sessões: nenhum teste automatizado conectou conta real do WhatsApp. Nomes, logs e arquivos de backup podem conter dados pessoais; mantenha-os sob controle de acesso.

## Limitações e risco residual

O relatório depende do feed `npm audit` e das versões de advisories disponíveis em 2026-12-14; novas divulgações podem mudar o resultado. A instalação Windows não possui assinatura digital Authenticode. O checksum verifica que o executável corresponde ao manifesto do mesmo run, mas não identifica o publicador para o SmartScreen; o Windows pode mostrar aviso de editor desconhecido. O workflow valida o head SHA e inclui `SOURCE-COMMIT.txt` no artefato; confira-o, baixe executável e manifesto do mesmo run verde indicado no PR #1 e valide o SHA-256.

O campo de evidência de consentimento é uma atestação do operador: o software não autentica participantes nem valida documentos. A responsabilidade por obter, conferir e armazenar prova válida permanece com o operador.

## Build local recuperado

O artefato local de `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f` está em `windows/output`. O instalador tem SHA-256 `f663b492b24e3c0c38c093c4a91de893ada0b9c8c4a1695339d5aaaa22d692ae`, registrado em `SHA256SUMS.txt`; `SOURCE-COMMIT.txt` registra o mesmo commit. O build foi feito com Node 24.22.0 baixado por TLS e conferido pelo manifesto SHA-256 oficial, dependências instaladas pelos lockfiles e Inno Setup 6.7.3. O pipeline de build não desativa verificações TLS, integrity ou audit.

O binário é local e sem assinatura Authenticode. O smoke administrativo usou somente o serviço/pastas confirmados ausentes pela pré-checagem, sentinel sintético e porta 2785 livre; não conectou conta real. A pós-checagem confirmou remoção do serviço, diretório de instalação, dados sintéticos e processos do OpenWA. O checksum confirma os bytes em relação ao manifesto local, não identidade do publicador.
