# OpenWA Personal — plano de desenvolvimento

## Base e controle de versão

- Upstream: https://github.com/rmyndharis/OpenWA
- Fork: https://github.com/NenoMosca/OpenWA
- Base fixa: b37b04b8a41228fd8fbb0a011dcef70dbd4173a2 (package.json: 0.37.0).
- main permanece intacta; personal é a branch de integração. Criar branches feature/* a partir de personal para cada missão.
- Preservar LICENSE MIT, avisos de copyright, contratos HTTP/JSON e os dois mecanismos de WhatsApp suportados.
- Não publicar releases, fazer deploy, conectar contas reais ou instalar no computador do proprietário durante o desenvolvimento. Nunca versionar sessões, credenciais, mídias, logs pessoais, bancos, backups ou .env real.

## Produto pretendido

Aplicação pessoal Windows x64, múltiplas sessões, painel original, histórico autorizado integrado à conversa original, sem visualizador adicional, serviço em segundo plano, atalhos e bandeja, interface e Swagger em pt-BR (com opção de inglês), instalador e desinstalador. Sem dependência obrigatória de serviços pagos, sem relação com a Central de Atendimento.

## Missões

1.  Fork, base e plano.
2.  Auditoria somente leitura da arquitetura, licença, dependências/instalação, persistência, autenticação, sessões, identidade, eventos, UI, localização, CI e execução de produção. Reproduzir baseline em ambiente isolado sem credenciais reais. Relatório com caminhos, linhas, evidências e riscos.
3.  Projetar e implementar histórico de mensagens apagadas exclusivamente para conversas com autorização explícita dos participantes. Desativado por padrão, escopo exato sessão/conversa, sem curingas; manter exclusão normal nas demais. Arquivo independente dos registros normais, preservando a semântica upstream de revogação. Mostrar conteúdo autorizado no lugar original com indicação inequívoca de exclusão.
4.  Histórico de edições autorizado, versões ordenadas e identificadas.
5.  Arquivo local autorizado de fotos, vídeos, áudios e documentos; quotas, limites, falhas explícitas, sem tentar recuperar material que nunca foi armazenado. Não capturar mídia de visualização única.
6.  Política por sessão/conversa, retenção finita padrão de 30 dias, revogação da autorização e exclusão do arquivo, segurança de acesso, sem exposição cruzada de sessões, sem dados reais nos testes.
7.  Painel pt-BR/en, incluindo estados, erros e acessibilidade.
8.  Swagger pt-BR/en: traduzir interface, categorias, descrições e exemplos explicativos; preservar endpoints, métodos, operationIds, nomes de parâmetros, schemas, enum tokens, formatos e códigos HTTP. Teste de paridade do contrato.
9.  Build de produção e serviço Windows independente de terminal; execução com privilégios mínimos, perfil e cache do navegador apropriados, caminhos persistentes, logs redigidos, acesso local por padrão, recuperação de falha e início automático configurável. Testar os dois engines ou documentar limitações.
10. Atalhos de desktop/menu Iniciar e ícone .ico; bandeja com abrir painel, API, estado, logs e controles de serviço devidamente autorizados. Fechar bandeja/navegador não encerra serviço.
11. Backup/restauração local com integridade e proteção de dados, incluindo respeito à retenção e revogação.
12. Instalador/desinstalador Windows x64, runtime e dependências verificadas, upgrade reversível, opção explícita de preservar ou excluir dados; não remover runtimes compartilhados. Documentar assinatura digital/SmartScreen e limitações.
13. GitHub Actions com mínimos privilégios, versões fixadas, testes em Windows e build reproduzível, artefato EXE e SHA-256. Não publicar automaticamente.
14. Regressão, isolamento de sessão, segurança, retenção, edições/revogação duplicadas ou fora de ordem, reinício, falhas de mídia, UI, paridade API, instalação e remoção em ambiente descartável.
15. Homologação controlada com contas próprias e participantes autorizados; duas sessões; texto/mídia/edição/exclusão; reinício e uso sem PowerShell. Só declarar concluído após evidências reais.

## Pontos de partida confirmados na base

- package.json: versão 0.37.0, Node >=22.19, scripts build:all e start:prod.
- src/modules/session/message-mutation-projector.ts: projeção de mutações e identificação de mensagem.
- src/database/migrations/1786900000000-ScrubRevokedMessageContent.ts: limpeza intencional e irreversível do conteúdo revogado. Não alterar migração histórica nem desativar indiscriminadamente a limpeza.
- dashboard/src/components/chats/ChatThread.tsx: marcação de revogação e supressão de mídia revogada.
- Auditoria preliminar; não é implementação nem homologação.

## Critérios de entrega

Para cada missão: objetivo, commit/branch, arquivos alterados, comandos e saídas reais, testes executados/aprovados/falhos/não executados, limitações e rollback. Não inventar resultados. Não mesclar automaticamente mudanças sem revisão. Nenhuma funcionalidade deve ser declarada pronta somente por ter código escrito.
