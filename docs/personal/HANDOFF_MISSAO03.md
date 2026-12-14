# Handoff — entrega OpenWA Personal

Este é o handoff operacional do produto concluído. Nenhuma nova missão foi aberta.

## Estado e evidências

- PR #1 permanece aberto, com destino `personal`; não houve merge nem publicação de release.
- `main` continua em `ebdd6a77b13fe8473a5cef63bb6ac6bcfc020ab2`; `personal` continua em `f81405642f4ecc31b85cc8028530aeb36dcfb6cc`.
- O commit preservado `2361e898cc91f25cdf3be8cc1091957ac8b1b559` está no histórico da branch de trabalho.
- Todos os testes usam dados sintéticos. Nenhuma conta real do WhatsApp foi conectada.
- O CI Linux de referência passou backend, E2E com Redis, dashboard, TypeScript/lint, scripts, build, PostgreSQL, segurança, OpenAPI/SDK e Docker. Os relatórios discriminam os testes ignorados; ignorados não contam como aprovados.
- O workflow Windows instala/testa o pacote em runner isolado. O resultado mais recente e o SHA construído são os que aparecem no check ligado ao PR #1; o artefato inclui `SOURCE-COMMIT.txt` para conferir a origem e `SHA256SUMS.txt` para conferir integridade.

Consulte [RELATORIO_TESTES_FINAL.md](RELATORIO_TESTES_FINAL.md), [RELATORIO_SEGURANCA_FINAL.md](RELATORIO_SEGURANCA_FINAL.md), [CHECKLIST_ACEITACAO_FINAL.md](CHECKLIST_ACEITACAO_FINAL.md) e [RELATORIO_FINAL_MISSAO.md](RELATORIO_FINAL_MISSAO.md). Se a execução Windows do SHA atual não estiver verde ou não tiver produzido os três arquivos, não use artefato de outro run.

## Conteúdo entregue

- Anti-Delete e Anti-Edit por autorização exata de sessão/conversa, com o histórico na conversa original.
- Arquivamento autorizado de texto, imagens, vídeos, áudio e documentos; visualização única excluída; retenção finita, expurgo e revogação.
- Backup/restauração inclui as novas estruturas. Isolamento por sessão/conversa e comportamento original sem autorização têm testes dirigidos.
- Dashboard em português brasileiro com opção inglesa; Swagger traduzido sem mudar contratos ou identificadores técnicos.
- Instalador Windows com serviço automático, bandeja, atalhos, recuperação, atualização e desinstalação com preservação ou remoção de dados.
- Guias em português: [instalação](INSTALACAO_WINDOWS.md), [utilização](MANUAL_UTILIZACAO.md), [backup/restauração](GUIA_BACKUP_RESTAURACAO.md) e [atualização/recuperação](PROCEDIMENTO_ATUALIZACAO_RECUPERACAO.md).

## Homologação manual curta

1. No check Windows verde do PR #1, baixe `OpenWA-Personal-Setup.exe`, `SHA256SUMS.txt` e `SOURCE-COMMIT.txt` do mesmo artefato. Confirme que `SOURCE-COMMIT.txt` corresponde ao head SHA do PR e valide o hash do executável com `Get-FileHash -Algorithm SHA256` ou `sha256sum -c SHA256SUMS.txt`.
2. Instale em Windows isolado. O pacote inclui Node e dependências; não é necessário instalar Node.js, NPM, Docker, Git, Redis ou PostgreSQL. Abra o atalho OpenWA Personal e confira o ícone/menus da bandeja, o serviço automático e os endereços `http://127.0.0.1:2785/` e `http://127.0.0.1:2785/api/docs`, em português e inglês.
3. Conecte somente contas que você tem autorização para operar. Crie duas sessões sintéticas/de teste, confira isolamento e persistência após reinício.
4. Em conversas cujos participantes autorizaram o arquivamento por meios externos, registre a atestação do operador e confira edição/remoção, histórico, mídia, retenção, expurgo e revogação. Não ative a retenção sem obter autorização de todos os participantes.
5. Faça backup criptografado e restauração em ambiente descartável; confira atualização e ambas as opções de desinstalação.

## Limitações

O runner automatizado valida que o aplicativo da bandeja abre e que os atalhos existem, mas não oferece inspeção visual/interação humana dos menus ou dos diálogos do backup. Essa é a conferência manual do passo 2. O executável não possui assinatura Authenticode: o SHA confirma integridade em relação ao manifesto, não a identidade do publicador; o SmartScreen pode exibir aviso de editor desconhecido.

O registro de consentimento é uma atestação do operador. O OpenWA não autentica os participantes, não confirma a anuência nem verifica documentos. Obtenha e guarde prova válida externamente.
