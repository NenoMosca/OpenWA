# Checklist final de aceitação — OpenWA Personal

## Tradução e contrato

- [x] Catálogo `pt-BR` estruturalmente completo: 1.261 chaves em 14 idiomas; inglês preservado.
- [x] Verificação automatizada da cobertura de traduções.
- [x] Swagger com títulos, resumos e descrições em português/inglês, sem mudar paths, schemas ou identificadores.
- [x] Snapshot OpenAPI sincronizado; validação de contrato e documentação aprovada.

## Funcionalidades, persistência e privacidade

- [x] Anti-Delete/Anti-Edit com atestação explícita, exata por sessão/conversa e histórico integrado à conversa original.
- [x] Arquivo de texto, imagens, vídeos, áudios e documentos; visualização única não é arquivada.
- [x] Expiração, expurgo e revogação; escopo autorizado e comportamento original sem autorização testados.
- [x] Persistência e isolamento entre sessões; backup/restauração inclui as novas estruturas.
- [x] Testes sintéticos das funcionalidades personalizadas aprovados; nenhuma conta real conectada.

## Regressão, segurança e compilação

- [x] Backend CI: 26.353 aprovados; 183 ignorados em 14 suítes, reportados como não executados.
- [x] Frontend: 3.098 aprovados, 0 falhas, 0 ignorados; TypeScript/build/coverage aprovados.
- [x] E2E CI com Redis: 41 suítes, 460 aprovados, 0 falhas/ignorados.
- [x] Documentação/OpenAPI/drift: 40 suítes, 971 aprovados.
- [x] Scripts CI: 511 aprovados; teste sintético de backup/restauração passou.
- [x] PostgreSQL: 59 migrações aplicadas; smoke UUID aprovado; 36 suítes/2.749 testes aprovados e 32 ignorados, não contados como aprovados.
- [x] ESLint, TypeScript, Prettier, build de produção, SDK/contrato, auditoria de dependências e Docker aprovados no Actions.
- [x] 17 advisories moderados de referência analisados individualmente; audits atuais das árvores raiz, dashboard e SDK JS sem advisories.
- [ ] As 183 + 32 verificações ignoradas não foram aprovadas; não há afirmação de que casos ignorados tenham passado. Consultar os relatórios para a classificação.

## Experiência Windows e artefato

- [x] O pacote compila com serviço automático, recuperação, dashboard/Swagger local, aplicativo de bandeja, atalhos, atualização e opções de desinstalação; o autoteste sintético de backup criptografado passou na montagem local.
- [x] Workflow Linux/Windows diferencia builds de teste; pacote só é enviado ao artefato depois de todas as verificações Windows.
- [x] Workflow Windows faz checkout do SHA do PR, verifica o SHA e inclui `SOURCE-COMMIT.txt` com `SHA256SUMS.txt` e o instalador.
- [x] Build local no commit `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f`; instalador `windows/output/OpenWA-Personal-Setup.exe`, tamanho 272.795.797 bytes, SHA-256 `f663b492b24e3c0c38c093c4a91de893ada0b9c8c4a1695339d5aaaa22d692ae`; origem e manifesto conferidos.
- Evidência CI histórica: os runs Windows `49313492762`, `49318442595`, `49321641103`, `49325515366`, `49329368164` falharam no update com código 5, e `49333200015` encontrou ambiguidade C# depois corrigida. O CI Linux `49333200213` passou no SHA `701ed951`. A compilação Windows recuperada e o smoke administrativo final foram executados localmente; nenhum artifact foi publicado no GitHub.
- [ ] Verificação visual/interativa da bandeja e dos diálogos em Windows real. O runner automatizado só inicia a bandeja e verifica sua permanência, além dos arquivos de atalho.
- [x] Instalação limpa, serviço `Automatic`, API/dashboard/Swagger pt-BR/en em loopback, atalhos, processo da bandeja, stop/start, recuperação com PID novo (`356 → 14208`), atualização mantendo sentinel sintético, desinstalação preservando-o e segunda desinstalação removendo apenas dados sintéticos. O smoke administrativo terminou com exit 0; pós-checagem sem serviço, pasta de instalação/dados, listener 2785, tray ou runtime OpenWA.

## Publicação e consentimento

- [x] PR #1 direcionado a `personal`; `main` intacta; sem merge automático nem release pública.
- [x] Instalador sem assinatura Authenticode documentada. O SHA-256 prova integridade em relação ao manifesto, não a identidade do publicador; SmartScreen pode avisar sobre editor desconhecido.
- [x] O software registra uma atestação do operador; não autentica participantes nem presume/confirma consentimento. A autorização de cada participante deve ser obtida e guardada externamente.
