# Relatório final — OpenWA Personal

## Escopo entregue

- Anti-Delete/Anti-Edit, autorização expressa por sessão/conversa, histórico na conversa original e comportamento usual nas conversas sem autorização.
- Arquivamento consentido de texto/imagem/vídeo/áudio/documento; exclusão de view-once; retenção, expurgo, revogação, isolamento e backup/restauração.
- Dashboard em pt-BR e inglês, catálogo verificado automaticamente; Swagger traduzido preservando contrato.
- SDKs, auditoria de dependências, guias em português, serviço Windows, bandeja, atalhos, instalador/atualizador e desinstalador.

## Evidências

O CI Linux `49313492640` passou no SHA base `8038f332eabffc42da65d004326b08ee33514334`: backend 26.353 aprovados/183 ignorados; E2E 460/460; dashboard 3.098/3.098 sem ignorados; documentação 971/971; scripts 511/511; PostgreSQL 2.749 aprovados/32 ignorados; segurança, lint, TypeScript, OpenAPI, build de produção e Docker aprovados. Skips são informados e não somados a aprovados. Os valores completos e os checks associados ao head atual estão no [relatório de testes](RELATORIO_TESTES_FINAL.md) e no PR #1.

Os runs Windows históricos `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` falharam na atualização in-place e não publicaram artefato: código 5 ao substituir `OpenWA.Personal.Desktop.exe`, com Node.js do runtime do pacote ainda usando arquivos. O teste antigo de recuperação também podia aceitar uma API órfã sem confirmar novo PID do serviço. A correção agora encerra somente o Node cujo caminho corresponde ao runtime instalado e valida a recuperação por PID novo. O smoke local elevado do commit final passou instalação limpa, atualização in-place, encerramento da bandeja, liberação dos arquivos, preservação do sentinel, desinstalação mantendo dados e exclusão explícita dos dados sintéticos. Consulte `RELATORIO_TESTES_FINAL.md` para os resultados e inventário pós-smoke.

O CI completo `49333200213` passou no commit `701ed951`. O runner Windows `49333200015` interrompeu a montagem por ambiguidade `CS0104`; a referência foi corrigida no commit recuperado. O build local em `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f` compilou o app C#, executou o autoteste de backup criptografado e gerou o Setup. O smoke administrativo local também passou; o limite que resta é a inspeção visual interativa da bandeja/diálogos, que a automação de desktop não autorizou.

## Segurança e limites

Os 17 advisories moderados de referência foram avaliados individualmente; os audits atuais de dependências raiz, dashboard e SDK JS estão limpos. Os controles SSRF, autenticação, autorização, TLS, isolamento e permissões foram mantidos. O [relatório de segurança](RELATORIO_SEGURANCA_FINAL.md) detalha correções e riscos residuais.

O programa registra a atestação do operador. Não autentica participantes, não confirma sua anuência, não valida documentos e não presume consentimento. A autorização deve ser obtida e conservada externamente antes de ativar arquivamento. Não foi conectada conta real.

O executável não possui assinatura Authenticode. O SHA confirma integridade relativa ao manifesto, mas não prova a identidade do publicador; o SmartScreen pode exibir aviso. O runner não permite conferir visualmente a bandeja nem operar os diálogos de backup/restauração; o [handoff](HANDOFF_MISSAO03.md) contém uma homologação manual curta.

## Estado do GitHub

PR #1 continua aberto e direcionado a `personal`. `main` permanece intacta. Nenhum merge automático ou release pública foi realizada. Um artefato publicado por Actions só deve ser usado quando seu check Windows do head correspondente tiver sucesso e o `SOURCE-COMMIT.txt` coincidir com esse head. O pacote local abaixo tem seu próprio SHA/commit e smoke administrativo documentado; não é uma release pública.

## Entrega local

`windows/output/OpenWA-Personal-Setup.exe` (272.795.797 bytes), `SHA256SUMS.txt` e `SOURCE-COMMIT.txt` foram gerados no commit `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f`. SHA-256 do instalador: `f663b492b24e3c0c38c093c4a91de893ada0b9c8c4a1695339d5aaaa22d692ae`. A compilação e o smoke administrativo local passaram. Serviço, programa, dados sintéticos, bandeja e listener foram removidos ao fim. Os detalhes estão em `RELATORIO_TESTES_FINAL.md`; a inspeção visual permanece pendente.
