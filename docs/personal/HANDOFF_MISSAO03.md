# Handoff — entrega OpenWA Personal

Nenhuma Missão 03 foi iniciada. Este handoff reúne a operação e a homologação manual do trabalho final.

## Estado de trabalho

- Branch local de consolidação: `task/mission-final-features`, derivada da branch de tarefa que alimenta o PR #1.
- Destino do PR #1: `personal`. O PR permanece aberto; nenhum merge foi feito.
- `main` não foi alterada. Nenhuma release pública foi criada.
- O commit local precisa ser publicado no PR e a execução do workflow Windows correspondente ao SHA final precisa ser verificada antes de chamar o instalador de homologado.
- Testes usam exclusivamente dados sintéticos; nenhuma conta real do WhatsApp foi conectada.

## Trabalho incorporado

- Autorização de arquivo em escopo exato de sessão/conversa, captura de snapshots de mensagens apagadas/editadas, integração ao histórico da conversa, retenção finita, expurgo e revogação.
- Arquivo autorizado de texto, imagem, vídeo, áudio e documento. Mensagens de visualização única são excluídas.
- Importação/exportação de backup inclui as novas tabelas de consentimento e snapshots de mensagens.
- Painel em português brasileiro com opção inglesa e paridade automatizada; tradução Swagger recursiva sem alteração de paths ou schemas.
- Cinco SDKs atualizados para os endpoints de autorização e a opção de carregar histórico autorizado.
- Guias de instalação, uso, backup/restauração e atualização/recuperação; relatórios de teste e segurança e checklist em `docs/personal/`.

## Evidência e pendências

Consultar [RELATORIO_TESTES_FINAL.md](RELATORIO_TESTES_FINAL.md), [RELATORIO_SEGURANCA_FINAL.md](RELATORIO_SEGURANCA_FINAL.md) e [CHECKLIST_ACEITACAO_FINAL.md](CHECKLIST_ACEITACAO_FINAL.md). A suíte backend completa, a repetição integral do dashboard, o E2E isolado de pesquisa, a auditoria npm do dashboard e o Windows runner final devem aparecer como passados/falhos/ignorados com evidência própria. Ignorados não equivalem a aprovados.

O runner Windows valida instalação, serviço automático e recuperação, API/dashboard/Swagger em português e inglês, atalhos, processo de bandeja, atualização e as duas modalidades de desinstalação. O pacote executa auto-teste sintético do backup criptografado. O runner não valida visualmente menus/caixas de diálogo da bandeja; faça essa conferência em uma máquina Windows isolada.

## Homologação manual curta

1. Baixe o instalador e `SHA256SUMS.txt` do mesmo run verde do Actions ligado ao SHA final do PR #1; confira o SHA-256 antes da instalação.
2. Instale em uma máquina Windows isolada e confirme o serviço automático, o dashboard `http://127.0.0.1:2785/` e o Swagger `http://127.0.0.1:2785/api/docs`. Alterne entre português e inglês.
3. Use somente contas de teste autorizadas: crie duas sessões, reinicie o serviço e confira persistência e isolamento entre sessões/conversas.
4. Em conversas cujos participantes deram autorização obtida externamente, registre a atestação do operador e teste mensagens editadas/apagadas, histórico na conversa, arquivo de mídia, retenção e revogação. Sem consentimento real obtido fora do sistema, não habilite a retenção.
5. Crie um backup criptografado, restaure-o em ambiente descartável e confira os dados. Teste também atualização e desinstalação preservando/removendo dados.

## Limite da atestação

O sistema aplica escopo, retenção e revogação à declaração do operador, mas não autentica os participantes nem verifica sua anuência. Essa declaração não é prova independente de consentimento. O operador deve obter e guardar a autorização por meios próprios e assegurar o cumprimento das regras aplicáveis.
