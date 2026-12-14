# OpenWA Personal — controles e riscos de segurança

> **Registro histórico:** este arquivo preserva os achados da primeira auditoria da Missão Final. As correções posteriores e a auditoria final das árvores raiz, dashboard, SDK JavaScript e Python estão em [RELATORIO_SEGURANCA_FINAL.md](RELATORIO_SEGURANCA_FINAL.md). Use o relatório final para o estado vigente; as conclusões abaixo refletem o snapshot anterior à implementação completa.

## Escopo

Registro de controles verificados por leitura de código e testes direcionados durante a Missão Final. Não é certificação, parecer jurídico nem homologação do instalador Windows.

## Controles de serviço e pacote Windows

- API mantém a autenticação por chave; o pacote Windows define `BIND_HOST=127.0.0.1` e o workflow verifica bind local.
- Serviço usa `NT AUTHORITY\\LocalService`; ACLs restringem a pasta de estado ao serviço, SYSTEM, administradores e conta que instalou.
- Canal de encerramento por pipe usa identificador e segredo aleatórios por processo e comparação de segredo em tempo constante, habilitado somente quando a variável própria está definida.
- Script de instalação verifica SHA-256 do Node.js oficial. Workflow usa ações fixadas e instala dependências via `npm ci` pelos lockfiles existentes.
- Backup Windows em desenvolvimento usa AES-GCM por blocos, PBKDF2-SHA-256 com 600.000 iterações, salt e prefixo nonce aleatórios. Os testes sintéticos exercitam senha incorreta, truncamento e entradas ZIP maliciosas.
- Restauração prepara os arquivos temporários, preserva a pasta anterior para rollback e confere saúde do serviço antes de descartar dados antigos.
- O commit `5d97839e6` reduz o nível de compressão Inno Setup para `lzma2/ultra`; não remove validações de hash ou assinatura do pacote de dependências.

## Arquivo de mensagens e mídia autorizados

- A autorização é escopada a uma sessão e um chat exatos; curingas e participantes duplicados são rejeitados.
- O operador fornece JIDs, timestamps, texto de evidência e período finito de retenção (1–365 dias). A aplicação não verifica identidade de participantes e não compara roster; esta entrada é uma atestação do operador.
- Sem registro ativo, tombstones continuam removendo conteúdo como antes. Sob autorização ativa, snapshots precedem a limpeza do texto original e edições guardam somente o texto anterior que mudou.
- A autorização revogada impede leituras e o serviço apaga snapshots e mídia sob sua posse. Retenção exata é respeitada e uma política global positiva pode encurtá-la. Não arquiva conteúdo de view-once como função especial.
- O histórico do dashboard usa a API autenticada e não recebe caminhos internos de armazenamento.

Este mecanismo não constitui prova criptográfica, verificação independente ou confirmação do consentimento atual por todos os participantes. Avaliar requisitos legais e procedimento operacional antes de habilitar para chats reais.

## Tradução do contrato

Swagger oferece URL pt-BR e inglesa. A estrutura OpenAPI, caminhos, IDs, schemas e enumerações preservam o contrato. A versão pt-BR traduz categorias, vários resumos e os campos de autorização; ainda existem textos gerais, parâmetros, respostas e exemplos em inglês. Não afirmar que a especificação está totalmente traduzida.

## Achados de dependências

Auditoria executada em 2026-12-14 sem alterar manifests ou lockfiles:

| Comando                                | Resultado registrado                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `npm audit --omit=dev` na raiz         | 15 vulnerabilidades moderadas; 0 baixas, altas ou críticas; sem correção automática indicada (`fixAvailable: false`). |
| `npm audit --omit=dev` em `dashboard/` | Nenhuma vulnerabilidade reportada.                                                                                    |

Cadeias transitivas reportadas na raiz incluem caminhos via `@modelcontextprotocol/sdk`, `@whiskeysockets/baileys`, `dockerode` e `whatsapp-web.js`, com avisos relativos a Hono/`@hono/node-server`, protobufjs/`protococktail`, glob, minimatch, archiver e utilitários ZIP. O grafo e a aplicabilidade precisam de triagem antes de concluir exposição. Exemplos de avisos registrados anteriormente: GHSA-4m76-xfj5-7975, GHSA-vr58-973w-rrxh, GHSA-85hq-9rm8-3w8q, GHSA-3g3m-2fjr-6pw4 e GHSA-g3hv-75wg-m249. Não foram atualizados pacotes para mascarar resultados.

## Limitações operacionais

- Run Windows atual deve terminar para fornecer evidência final de instalação, ACL, tray, serviço, smoke API/dashboard/Swagger, upgrade e uninstall. Não cancelá-lo.
- O instalador não é assinado; o usuário pode ver alerta SmartScreen.
- ZIP temporário do backup existe em disco durante a operação e uma queda abrupta pode deixá-lo. A senha é definida pelo operador e não pode ser recuperada se perdida.
- Interação visual da bandeja e caixas de senha necessita sessão Windows interativa; os testes de dados usam fixtures sintéticas.
- Os testes focados ChatThread passaram depois de manter o painel de autorização fora do contêiner rolável da conversa.
- FFmpeg e redirect DNS/SSRF estão classificados em `RELATORIO_MISSAO02_3.md`. O guard continua fail-closed; não aumentar timeout nem desativar controle para mascarar o caso.
- Nenhuma sessão real do WhatsApp foi conectada. Ciclo QR, pareamento e dados reais de múltiplos engines não foram homologados nesta continuação.

## Evidência

Resultados direcionados e os limites de cada teste estão em `RELATORIO_FINAL_MISSAO.md` e `STATUS_MISSAO_FINAL.md`. Calcular e registrar SHA-256 do instalador somente quando a execução Windows concluir e produzir artefato testado.
