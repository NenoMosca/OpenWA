# Relatório final — OpenWA Personal

## Escopo entregue

- Anti-Delete/Anti-Edit, autorização expressa por sessão/conversa, histórico na conversa original e comportamento usual nas conversas sem autorização.
- Arquivamento consentido de texto/imagem/vídeo/áudio/documento; exclusão de view-once; retenção, expurgo, revogação, isolamento e backup/restauração.
- Dashboard em pt-BR e inglês, catálogo verificado automaticamente; Swagger traduzido preservando contrato.
- SDKs, auditoria de dependências, guias em português, serviço Windows, bandeja, atalhos, instalador/atualizador e desinstalador.

## Evidências

O CI Linux `49313492640` passou no SHA base `8038f332eabffc42da65d004326b08ee33514334`: backend 26.353 aprovados/183 ignorados; E2E 460/460; dashboard 3.098/3.098 sem ignorados; documentação 971/971; scripts 511/511; PostgreSQL 2.749 aprovados/32 ignorados; segurança, lint, TypeScript, OpenAPI, build de produção e Docker aprovados. Skips são informados e não somados a aprovados. Os valores completos e os checks associados ao head atual estão no [relatório de testes](RELATORIO_TESTES_FINAL.md) e no PR #1.

A primeira validação Windows de baseline `49313492762` instalou e iniciou o serviço e passou API/dashboard/Swagger em português/inglês, mas o check falhou ao procurar o atalho Desktop apenas em um diretório. Não publicou artefato. A verificação agora procura Desktop do usuário e comum; o novo workflow exige o checkout do head do PR, compara o SHA do checkout e inclui `SOURCE-COMMIT.txt` no pacote. Use apenas o resultado do check Windows no head atual e valide o manifesto SHA-256 do mesmo artefato.

## Segurança e limites

Os 17 advisories moderados de referência foram avaliados individualmente; os audits atuais de dependências raiz, dashboard e SDK JS estão limpos. Os controles SSRF, autenticação, autorização, TLS, isolamento e permissões foram mantidos. O [relatório de segurança](RELATORIO_SEGURANCA_FINAL.md) detalha correções e riscos residuais.

O programa registra a atestação do operador. Não autentica participantes, não confirma sua anuência, não valida documentos e não presume consentimento. A autorização deve ser obtida e conservada externamente antes de ativar arquivamento. Não foi conectada conta real.

O executável não possui assinatura Authenticode. O SHA confirma integridade relativa ao manifesto, mas não prova a identidade do publicador; o SmartScreen pode exibir aviso. O runner não permite conferir visualmente a bandeja nem operar os diálogos de backup/restauração; o [handoff](HANDOFF_MISSAO03.md) contém uma homologação manual curta.

## Estado do GitHub

PR #1 continua aberto e direcionado a `personal`. `main` permanece intacta. Nenhum merge automático ou release pública foi realizada. O artefato Windows só deve ser usado quando o check Windows do head atual tiver sucesso e o `SOURCE-COMMIT.txt` coincidir com esse head.
