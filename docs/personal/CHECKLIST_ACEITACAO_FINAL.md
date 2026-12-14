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
- [ ] Homologação integrada e final da regressão completa do backend ainda está em execução.
- [ ] Exercício manual com duas sessões sintéticas e navegação real do histórico no navegador.

## Segurança e qualidade

- [x] Auditoria npm raiz sem advisories na verificação final observada.
- [x] Auditoria npm do dashboard sem advisories após atualização compatível de `minimatch`.
- [x] SDKs JavaScript e Python passaram testes e validação de tipos.
- [x] Roles, isolamento por sessão/conversa, DTO estrito, chave de API, SSRF/loopback e permissões cobertos pelas suites dirigidas.
- [x] `npm run test:scripts`: 511/511 aprovados, 0 ignorados.
- [x] Build API, typecheck/build do dashboard e validação OpenAPI aprovados.
- [ ] Repetição da suíte completa do dashboard após as quatro correções identificadas.
- [ ] Execução isolada da suíte E2E de pesquisa com diagnóstico do hook de 5 s.
- [ ] Resultado final da suíte completa do backend.
- [ ] Auditoria npm independente da árvore do dashboard.

## Windows e entrega

- [x] Instalador Windows e manifesto SHA-256 definidos como artefatos do GitHub Actions; sem release pública.
- [x] Guia de instalação, manual, backup/restauração e procedimento de atualização/recuperação produzidos em português.
- [ ] Execução do workflow Windows no commit final e verificação de que o SHA do artefato corresponde ao mesmo commit.
- [ ] Instalação interativa real em Windows, incluindo operação visual da bandeja.
- [ ] Artefato final transferível e manifesto conferido.
- [ ] PR #1 atualizado e pronto para revisão, sem merge automático.

## Consentimento e limitação de atestação

O programa registra a declaração do operador e aplica escopo, retenção e revogação. Não autentica participantes, não coleta anuência deles e não valida documentos. Antes de ativar Anti-Delete, Anti-Edit ou retenção de mídia, o operador precisa obter e conservar a autorização válida por meio externo. O software não transforma uma declaração do operador em prova independente de consentimento.
