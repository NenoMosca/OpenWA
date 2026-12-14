# Checklist final de aceitação — OpenWA Personal

Data: 2026-12-14. Marcação reflete somente evidências que já foram observadas nesta revisão.

## Tradução e contrato

- [x] Catálogo `pt-BR` tem cobertura estrutural completa de 1.261 chaves; inglês continua disponível.
- [x] Traduções novas do dashboard cobertas por verificador automático de paridade.
- [x] Documento Swagger traduzido de forma recursiva em português e inglês; contratos, nomes técnicos, paths e schemas preservados.
- [x] Snapshot OpenAPI sincronizado: versão 0.37.0, 167 paths.
- [ ] Leitura manual em navegador da interface completa em português e Swagger traduzido.

## Funcionalidades e dados

- [x] Consentimento registrado por operador com escopo exato de sessão/conversa; não há consentimento presumido.
- [x] Anti-Delete/Anti-Edit persistidos e apresentados no histórico da conversa original via opções de carregamento do histórico autorizado.
- [x] Arquivamento por tipo de texto/imagem/vídeo/áudio/documento, sujeito ao consentimento; visualização única excluída.
- [x] Revogação apaga os arquivos do escopo autorizado; retenção finita e expurgo implementados.
- [x] Backup/importação incluem tabelas de consentimento e snapshots autorizados; suíte dirigida de round-trip passou.
- [ ] Regressão completa do backend em CI sobre o commit final; run 302 falhou antes da coleta de testes por incompatibilidade de `test-exclude`, corrigida na árvore atual.
- [x] Isolamento de duas sessões e persistência/auto-start após reinício: testes dirigidos 104/104 e round-trip SQLite com duas sessões, consentimento e snapshot.
- [ ] Navegação manual real do histórico no navegador.

## Segurança e qualidade

- [x] Auditoria npm raiz sem advisories na verificação final observada.
- [x] Auditoria npm do dashboard sem advisories após atualização compatível de `minimatch`.
- [x] SDKs JavaScript, Python e Go passaram testes e validação de tipos local/CI.
- [x] Roles, isolamento por sessão/conversa, DTO estrito, chave de API, SSRF/loopback e permissões cobertos pelas suites dirigidas.
- [x] `npm run test:scripts`: 511/511 aprovados, 0 ignorados.
- [x] Build API, typecheck/build do dashboard e validação OpenAPI aprovados.
- [x] Regressão final completa do dashboard: 3.098 aprovados, 0 falhas, 0 ignorados.
- [x] Reprodução isolada da suíte E2E de pesquisa: 11/11 aprovados dentro do hook original de 5 s; a falha anterior só aparece na execução concorrente integral.
- [ ] E2E com serviço Redis no GitHub Actions (50 casos de fila/Redis foram ignorados na máquina sem Redis; não contam como aprovados).
- [ ] Resultado final da suíte completa do backend.
- [x] Auditoria npm independente da árvore do dashboard: zero advisories após override de `minimatch@11.0.13`.

## Windows e entrega

- [x] Instalador Windows e manifesto SHA-256 definidos como artefatos do GitHub Actions; sem release pública.
- [x] Guia de instalação, manual, backup/restauração e procedimento de atualização/recuperação produzidos em português.
- [ ] Execução do workflow Windows no commit final e verificação de que o SHA do artefato corresponde ao mesmo commit. Run 302 falhou apenas ao procurar atalhos no menu individual; verificação corrigida para o menu comum do instalador elevado.
- [ ] Instalação interativa real em Windows, incluindo operação visual da bandeja.
- [ ] Artefato final transferível e manifesto conferido.
- [ ] PR #1 atualizado e pronto para revisão, sem merge automático.

## Consentimento e limitação de atestação

O programa registra a declaração do operador e aplica escopo, retenção e revogação. Não autentica participantes, não coleta anuência deles e não valida documentos. Antes de ativar Anti-Delete, Anti-Edit ou retenção de mídia, o operador precisa obter e conservar a autorização válida por meio externo. O software não transforma uma declaração do operador em prova independente de consentimento.
