# OpenWA Personal — estado consolidado

Atualização: 2026-12-14. Este documento resume a implementação e a homologação no PR #1.

## GitHub e preservação

- PR #1 permanece aberto para `personal`; não houve merge nem release pública.
- `main` permanece em `ebdd6a77b13fe8473a5cef63bb6ac6bcfc020ab2` e `personal` em `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`.
- `2361e898cc91f25cdf3be8cc1091957ac8b1b559` foi preservado na história da branch do PR.
- Artefatos Windows devem ser aceitos somente do run bem-sucedido ligado ao head SHA atual do PR. O workflow exige head checkout, valida-o e grava `SOURCE-COMMIT.txt` no artefato.

## Funcionalidades

- Anti-Delete/Anti-Edit autorizados com escopo exato de sessão/conversa e histórico na mensagem original.
- Arquivo de textos, imagens, vídeos, áudios e documentos após atestação; visualização única fica excluída.
- Retenção configurável e finita, expurgo e revogação com limpeza do escopo; sem autorização, mantém-se o comportamento original.
- Isolamento entre sessões/conversas e backup/restauração das novas estruturas.
- Dashboard pt-BR e inglês; 1.261 chaves × 14 catálogos com verificação automática. Swagger traduz títulos, resumos e descrições preservando paths, schemas e nomes técnicos.
- SDKs JavaScript, Python, PHP, Go e Java atualizados.
- Instalador/serviço/bandeja Windows, atalhos, recuperação, atualização e desinstalação com preservação/remoção de dados.

## Homologação e leitura dos resultados

No run CI de baseline `49313492640`, no commit `8038f332eabffc42da65d004326b08ee33514334`, todos os jobs Linux passaram. Resultados: backend 26.353 aprovados e 183 ignorados (14 suítes); E2E 460/460; dashboard 3.098/3.098 sem ignorados; docs 971/971; scripts 511/511; PostgreSQL 2.749 aprovados e 32 ignorados; lint/TypeScript, audit, OpenAPI, SDK, produção e Docker aprovados. Testes ignorados estão contados separadamente e não são homologações. Use os checks do head atual do PR como estado final após a publicação das evidências documentais.

Os runs Windows `49313492762`, `49318442595`, `49321641103` e `49325515366` passaram progressivamente instalação, serviço/recuperação, API, dashboard/Swagger em pt-BR e inglês, bandeja e atalhos, mas não terminaram a homologação completa nem publicaram artefato. Os dois últimos registraram código 5 ao substituir `OpenWA.Personal.Desktop.exe`; a identidade do processo que mantém o arquivo bloqueado não foi comprovada, e a busca/encerramento por caminho exato não resolveu. A próxima tentativa grava transcript com PID/caminho e confirma que a bandeja permanece viva imediatamente antes da atualização. Não use artefatos de execuções anteriores.

O CI Linux e o relatório de testes apresentam os resultados, comandos e limites. A etapa final de entrega é verificar que a execução Windows do head atual publicou executável e manifesto; após o build, conferir `SOURCE-COMMIT.txt` e SHA-256 do mesmo artefato.

## Segurança

Os 17 advisories moderados de referência foram avaliados individualmente. Os audits finais das árvores raiz, dashboard e SDK JavaScript reportaram zero; as correções compatíveis e os limites residuais estão no [relatório de segurança](RELATORIO_SEGURANCA_FINAL.md). Proteções SSRF/TLS, autorização, escopo e permissões não foram desativadas.

Não conectamos contas reais. O consentimento é uma declaração do operador; o software não autentica participantes nem comprova anuência. Obtenha autorização válida por meios externos. A ausência de Authenticode pode produzir aviso SmartScreen de editor desconhecido.
