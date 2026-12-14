# OpenWA Personal — relatório de segurança em andamento

## Escopo

Este registro cobre o código de empacotamento Windows e a preservação da postura de segurança da base OpenWA 0.37.0 durante a preparação do produto. Ele não é uma certificação nem uma homologação de instalação.

## Controles verificados no código

- O padrão da API continua exigindo a chave de acesso. O pacote Windows define `BIND_HOST=127.0.0.1` e a sonda do workflow verifica a interface de loopback.
- O serviço usa `NT AUTHORITY\\LocalService`; ACLs restringem a pasta de estado ao serviço, SYSTEM, administradores e à conta que instalou.
- A recuperação por pipe de controle usa identificador e segredo aleatórios por processo e comparação de segredo em tempo constante. O pipe só é habilitado quando a variável de controle está definida.
- O instalador verifica SHA-256 do arquivo oficial de Node.js antes de incluí-lo. A compilação usa versões fixadas de ações e dependências do lockfile.
- Backup Windows em desenvolvimento usa AES-GCM por blocos, PBKDF2-SHA-256 (600.000 iterações), salt e prefixo de nonce aleatórios; rejeita senha errada, truncamento, caminhos de ZIP fora da raiz, links simbólicos, entradas duplicadas e expansão acima do limite configurado.
- A restauração prepara os arquivos em pasta temporária, mantém a pasta anterior para rollback e valida a saúde do serviço antes de descartar os dados antigos.
- Mensagens revogadas continuam sendo limpas pela semântica original da aplicação em chats sem uma futura autorização específica. Não habilitar retenção de mensagens de terceiros como opção geral.
- Mídia de visualização única não é objeto deste backup de mensagens arquivadas; o novo recurso de consentimento por participante ainda não foi implementado.

## Limitações e riscos abertos

- O instalador ainda não passou por todas as etapas do runner Windows. Até a instalação, smoke tests e desinstalação concluírem com sucesso, o executável não pode ser tratado como validado.
- O artefato é não assinado. A instalação pode mostrar o aviso SmartScreen; não há assinatura de código nesta entrega.
- A tela de backup usa uma senha criada pelo usuário. Esquecê-la torna o arquivo irrecuperável. O ZIP de trabalho existe temporariamente em disco local enquanto o backup/restauração é processado; o código remove esse arquivo ao terminar normalmente, mas uma queda abrupta pode deixar o temporário.
- A interação visual da bandeja e das caixas de senha ainda requer uma sessão Windows interativa; o workflow verifica compilação e fluxo de dados sintéticos.
- A chave inicial de API está protegida pelas ACLs locais, mas a interface da bandeja pode copiá-la explicitamente para a área de transferência.
- As rotinas existentes de arquivo de mídia são controladas por configuração global e não provam consentimento de cada participante. A camada de autorização por sessão/conversa, revogação e expurgo correspondente continua pendente.
- A tradução integral do Swagger e a revisão da API para erros não exporem dados sensíveis também permanecem pendentes.
- Nenhuma sessão real do WhatsApp foi conectada; a compatibilidade do ciclo de QR, persistência com os dois engines e isolamento ao nível de conta ainda precisa de homologação consentida fora do teste sintético.

## Auditoria das dependências de produção

Executado em 2026-12-14, sem atualizar manifests ou lockfiles:

| Comando | Resultado |
|---|---|
| `npm audit --omit=dev` na raiz | 15 vulnerabilidades moderadas; 0 baixas, altas ou críticas. O audit não indicou correção automática disponível (`fixAvailable: false`). |
| `npm audit --omit=dev` em `dashboard/` | 0 vulnerabilidades reportadas. |

As dependências diretas da raiz envolvidas nas cadeias reportadas são `@modelcontextprotocol/sdk`, `@whiskeysockets/baileys`, `dockerode` e `whatsapp-web.js`. As cadeias passam por vulnerabilidades reportadas em Hono/`@hono/node-server`, `protobufjs`/`protococktail`, `glob`, `minimatch`, `archiver` e utilitários de ZIP. O audit classifica os achados como moderados. Entre os avisos publicados estão [GHSA-4m76-xfj5-7975](https://github.com/advisories/GHSA-4m76-xfj5-7975) (Hono mount bypass), [GHSA-vr58-973w-rrxh](https://github.com/advisories/GHSA-vr58-973w-rrxh) e [GHSA-85hq-9rm8-3w8q](https://github.com/advisories/GHSA-85hq-9rm8-3w8q) (protobufjs), [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) (glob) e [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (minimatch). A transitividade real e a aplicabilidade dependem do caminho de execução; isso exige triagem antes de atualizar dependências fixas ou declarar risco explorável.

Nenhuma dependência foi alterada para mascarar o resultado. Atualizações compatíveis e patches upstream permanecem necessários antes de chamar o pacote de pronto para distribuição.

## Evidência de validação

Consultar o workflow `.github/workflows/personal-windows-package.yml` na branch `task/mission-02-2` e os resultados reais registrados em `STATUS_MISSAO_FINAL.md`. Este documento deve ser atualizado com o SHA-256 do instalador somente quando o workflow produzir e validar o artefato.
