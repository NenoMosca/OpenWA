# OpenWA Personal — Relatório da Missão 02.3

## Escopo e estado

Investigação apenas das duas specs de baseline, sem alterar código funcional ou repetir a suíte backend completa.

- Branch: `task/mission-02-2`; PR #1 permanece aberto para `personal`.
- Commit de partida: `e4a9c94a1`; commits anteriores foram preservados.
- Nenhuma conta WhatsApp real foi conectada.
- Nenhuma alteração foi feita em `main`, código de aplicação, package manifests ou lockfiles.

## Runner independente e Actions

O PR não tinha checks publicados. Os workflows presentes na branch filtram push e pull request para `main` e não declaram `workflow_dispatch`; não se criou workflow nem PR auxiliar para `main`. A consulta da API de Actions retornou 403 `Resource not accessible by integration`, sem acesso às permissões do runner hospedado.

Como alternativa, foi usado Docker local com imagem oficial `node:24-bookworm-slim`, digest `sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8`, rede bridge, bind mount read-only do checkout, sem variáveis de proxy no processo e `--init` para reaping. Este runner separa namespace e init do sandbox atual, embora compartilhe o kernel/daemon desta máquina; não equivale a GitHub-hosted Actions.

## Diagnóstico de `ffmpeg-run.spec.ts`

No sandbox, as duas verificações `process.kill(pid, 0)` davam “vivo” depois de SIGKILL do grupo. A tabela de processos mostrou os descendentes como `Z` (zombie), PPID 1. O PID 1 deste sandbox é `tail`, que não chama `wait()` para recolher os netos adotados. Um zombie já não executa; porém `kill(pid, 0)` continua tendo sucesso até o processo pai ser reaped. Esse detalhe explica as expectativas falhando sem demonstrar processo de conversão ainda executando.

Com comando direcionado `npx jest --runInBand src/modules/media/ffmpeg-run.spec.ts` no container Docker com `--init`, o resultado foi **18 testes aprovados, 0 falhas**. Portanto, a spec e implementação passam em runner Linux com init/reaper funcional. Nenhuma correção de código foi feita ou é indicada por essa evidência.

## Diagnóstico da spec de redirect SSRF

A spec usa servidor local em `127.0.0.1`, permite explicitamente esse host apenas no teste e responde ao primeiro pedido com redirect para `https://example.invalid/final.png`. `NO_PROXY` do host tem exceção para loopback. A repetição em Docker bridge, removendo `HTTP_PROXY`, `HTTPS_PROXY`, `http_proxy`, `https_proxy`, `ALL_PROXY` e `all_proxy`, ainda produziu 8/10 testes aprovados e dois timeouts de 5 s nos casos de redirect. A resolução do host redirecionado falhou fechada com `ENOTFOUND`; não houve acesso ao destino inválido.

Medições no mesmo container: `dns.lookup('example.invalid')` retornou ENOTFOUND em 26 ms, enquanto `dns.lookup('example.invalid', {all:true})`, opção utilizada por `src/common/security/ssrf-guard.ts` para verificar todos os endereços, retornou ENOTFOUND em **5.018 s**. O Jest aplica 5 s por teste, e o guard limita DNS pelo valor padrão próprio (10 s). Isso explica a colisão entre timeout do teste e latência DNS daquele runner. Retirar proxy não corrige resolução DNS; aumentar timeout do teste, alterar DNS timeout ou ignorar casos não foi feito.

O comportamento de segurança continua fail-closed: lookup que falha não permite fetch do host redirecionado e é convertido em recusa SSRF. Nenhum defeito funcional foi confirmado. A fragilidade restante é ambiental/teste: o caso pressupõe resolução DNS rápida para domínio `.invalid`, mas seu orçamento Jest é menor que uma falha DNS observada.

## Resultados direcionados

| Comando                                                                                                    | Resultado                                    |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `docker run --rm --init ... npx jest --runInBand src/modules/media/ffmpeg-run.spec.ts`                     | 18/18 pass                                   |
| `docker run --rm --init ... npx jest --runInBand src/modules/status/status-post-media-url-refusal.spec.ts` | 8/10 pass; dois casos redirect excederam 5 s |
| DNS lookup default para `example.invalid`                                                                  | ENOTFOUND, 26 ms                             |
| DNS lookup `{all:true}` para `example.invalid`                                                             | ENOTFOUND, 5.018 s                           |
| `gh pr checks 1`                                                                                           | Sem checks disponíveis                       |
| Actions permissions API                                                                                    | 403, integração sem escopo para Actions      |

## Classificação e transição

Não há defeito original confirmado para corrigir nesta investigação. A falha FFmpeg é restrita ao reaping do sandbox e passou com init adequado. A falha de redirect resulta da latência observada na resolução DNS `.invalid` exceder o timeout Jest, com o guard recusando a conexão de forma segura. Permanecem úteis: rodar a spec de redirect em runner de CI com DNS de NXDOMAIN rápido quando Actions estiver disponível, ou manter a classificação de teste ambiental; não modificar SSRF nem mascarar falha.

O estado consolidado, instalação recuperada, contagens de baseline e próximos invariantes estão em `HANDOFF_MISSAO03.md`. Esta auditoria não inicia a implementação funcional da Missão 03; a missão final do produto é agora a instrução de nível superior.
