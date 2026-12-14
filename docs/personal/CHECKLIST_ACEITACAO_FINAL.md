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

- [x] O pacote inclui serviço automático, recuperação, dashboard/Swagger local, aplicativo de bandeja, atalhos, atualização e opções de desinstalação.
- [x] Workflow Linux/Windows diferencia builds de teste; pacote só é enviado ao artefato depois de todas as verificações Windows.
- [x] Workflow Windows faz checkout do SHA do PR, verifica o SHA e inclui `SOURCE-COMMIT.txt` com `SHA256SUMS.txt` e o instalador.
- Evidência de Windows: os runs `49313492762`, `49318442595`, `49321641103`, `49325515366` e `49329368164` falharam e não publicaram artefato. No último, a bandeja foi encerrada, mas o Inno Setup ainda registrou código 5 e Node.js usando arquivos do pacote, enquanto o serviço estava parado e a API respondia. A limpeza de Node órfão e a verificação de novo PID foram implementadas; o run `49333200015` detectou erro de compilação C# nessa alteração, corrigido por qualificação explícita do tipo. CI Linux completo passou no código `701ed951` (`49333200213`), mas a compilação Windows dessa correção ainda precisa de aprovação. A aprovação exige run verde no head final, update e ambas as desinstalações, `SOURCE-COMMIT.txt` igual ao head e `SHA256SUMS.txt` válido do mesmo artefato.
- [ ] Verificação visual/interativa da bandeja e dos diálogos em Windows real. O runner automatizado só inicia a bandeja e verifica sua permanência, além dos arquivos de atalho.

## Publicação e consentimento

- [x] PR #1 direcionado a `personal`; `main` intacta; sem merge automático nem release pública.
- [x] Instalador sem assinatura Authenticode documentada. O SHA-256 prova integridade em relação ao manifesto, não a identidade do publicador; SmartScreen pode avisar sobre editor desconhecido.
- [x] O software registra uma atestação do operador; não autentica participantes nem presume/confirma consentimento. A autorização de cada participante deve ser obtida e guardada externamente.
