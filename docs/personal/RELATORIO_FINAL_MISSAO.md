# Relatório final — OpenWA Personal

## Escopo entregue

- Anti-Delete/Anti-Edit, autorização expressa por sessão/conversa, histórico na conversa original e comportamento usual nas conversas sem autorização.
- Arquivamento consentido de texto/imagem/vídeo/áudio/documento; exclusão de view-once; retenção, expurgo, revogação, isolamento e backup/restauração.
- Dashboard em pt-BR e inglês, catálogo verificado automaticamente; Swagger traduzido preservando contrato.
- SDKs, auditoria de dependências, guias em português, serviço Windows, bandeja, atalhos, instalador/atualizador e desinstalador.

## Evidências

O CI Linux `49313492640` passou no SHA base `8038f332eabffc42da65d004326b08ee33514334`: backend 26.353 aprovados/183 ignorados; E2E 460/460; dashboard 3.098/3.098 sem ignorados; documentação 971/971; scripts 511/511; PostgreSQL 2.749 aprovados/32 ignorados; segurança, lint, TypeScript, OpenAPI, build de produção e Docker aprovados. Skips são informados e não somados a aprovados. Os valores completos e os checks associados ao head atual estão no [relatório de testes](RELATORIO_TESTES_FINAL.md) e no PR #1.

Os runs Windows `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` passaram progressivamente instalação, API/dashboard/Swagger, bandeja e atalhos, mas falharam na atualização in-place e não publicaram artefato. O log confirma código 5 ao substituir `OpenWA.Personal.Desktop.exe`. No último run a bandeja foi encerrada e não restava processo Desktop, mas o Restart Manager reportou Node.js usando arquivos do pacote. O serviço estava parado enquanto a API respondia, demonstrando que o teste anterior podia confundir um subprocesso Node órfão com recuperação real. A inicialização do serviço agora encerra Node órfão somente no runtime instalado, e o teste verifica status/PID novo do serviço. A causa exata do handle que impede substituir o EXE ainda não está provada. A homologação definitiva exige runner verde no head final, atualização, desinstalação preservando dados e desinstalação excluindo dados; verifique `SOURCE-COMMIT.txt` e SHA-256 do artefato desse mesmo run.

O CI completo `49333200213` passou no commit `701ed951`. O runner Windows `49333200015` interrompeu a montagem antes da instalação devido à ambiguidade `CS0104` no tipo timeout; a referência já foi corrigida, e aguarda nova compilação Windows.

## Segurança e limites

Os 17 advisories moderados de referência foram avaliados individualmente; os audits atuais de dependências raiz, dashboard e SDK JS estão limpos. Os controles SSRF, autenticação, autorização, TLS, isolamento e permissões foram mantidos. O [relatório de segurança](RELATORIO_SEGURANCA_FINAL.md) detalha correções e riscos residuais.

O programa registra a atestação do operador. Não autentica participantes, não confirma sua anuência, não valida documentos e não presume consentimento. A autorização deve ser obtida e conservada externamente antes de ativar arquivamento. Não foi conectada conta real.

O executável não possui assinatura Authenticode. O SHA confirma integridade relativa ao manifesto, mas não prova a identidade do publicador; o SmartScreen pode exibir aviso. O runner não permite conferir visualmente a bandeja nem operar os diálogos de backup/restauração; o [handoff](HANDOFF_MISSAO03.md) contém uma homologação manual curta.

## Estado do GitHub

PR #1 continua aberto e direcionado a `personal`. `main` permanece intacta. Nenhum merge automático ou release pública foi realizada. O artefato Windows só deve ser usado quando o check Windows do head atual tiver sucesso e o `SOURCE-COMMIT.txt` coincidir com esse head.
