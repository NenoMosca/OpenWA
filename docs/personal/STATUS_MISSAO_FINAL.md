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

Os runs Windows históricos `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` passaram progressivamente instalação, APIs, bandeja e atalhos, mas falharam no update in-place e não publicaram artefato. O último reportou código 5 ao substituir `OpenWA.Personal.Desktop.exe`, com Node.js do runtime ainda usando arquivos do pacote, e demonstrou o falso positivo de health sem novo PID do serviço. A correção encerra somente o Node no caminho exato do runtime OpenWA e valida PID novo. O smoke elevado do build local final confirmou recuperação, update e desinstalação; transcript e limites estão em `RELATORIO_TESTES_FINAL.md`.

O CI `49333200213` passou no commit `701ed951` em todos os jobs. O run Windows do mesmo SHA `49333200015` parou antes dos smoke tests: compilação C# falhou por ambiguidade de `TimeoutException`, já corrigida no commit recuperado. O build e o smoke de instalação/serviço/update/uninstall desse commit passaram no host Windows local.

No host Windows local, em 2026-12-14, o build foi concluído no commit recuperado `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f`: Node 24.22.0 isolado e verificado por checksum oficial; dependências root/dashboard auditadas sem advisories; `npm run build:all`, SDK .NET 8, autoteste sintético de backup e compilação Inno Setup passaram. O smoke administrativo local passou instalação limpa, serviço automático, API/UI/Swagger e atalhos, execução da bandeja, stop/start, recuperação com PID novo, update com sentinel preservado e desinstalação preservando e depois removendo somente os dados sintéticos. O pós-inventário não encontrou instalação, dados, listener 2785 ou processos do OpenWA. O instalador local, manifesto e origem estão em `windows/output`. A inspeção visual dos menus e diálogos da bandeja não foi realizada porque a automação de interface não foi aprovada; detalhes e logs do smoke estão no relatório local de testes.

## Segurança

Os 17 advisories moderados de referência foram avaliados individualmente. Os audits finais das árvores raiz, dashboard e SDK JavaScript reportaram zero; as correções compatíveis e os limites residuais estão no [relatório de segurança](RELATORIO_SEGURANCA_FINAL.md). Proteções SSRF/TLS, autorização, escopo e permissões não foram desativadas.

Não conectamos contas reais. O consentimento é uma declaração do operador; o software não autentica participantes nem comprova anuência. Obtenha autorização válida por meios externos. A ausência de Authenticode pode produzir aviso SmartScreen de editor desconhecido.
