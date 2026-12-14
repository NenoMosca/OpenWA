# Manual de utilização — OpenWA Personal

## Primeiro acesso

1. Abra **OpenWA Personal** pelo ícone da bandeja ou pelo atalho do menu Iniciar.
2. Na bandeja, escolha **Copiar chave inicial de acesso** e cole a chave em `http://127.0.0.1:2785/`.
3. Crie uma sessão no painel e vincule somente uma conta sob seu controle usando QR ou código de pareamento.
4. Confirme o estado da sessão antes de enviar mensagens. Uma sessão `ready` está conectada; os demais estados aparecem na página Sessões.

O gateway e a interface HTTP aceitam conexões somente de `127.0.0.1`. A chave inicial e os dados da sessão ficam no computador. Guarde a chave inicial fora da pasta de instalação e não a envie em capturas ou chamados públicos.

## Conversas, mensagens e mídia

Abra **Conversas**, selecione a sessão e escolha uma conversa. O histórico disponível localmente e o histórico que o mecanismo ainda consegue buscar aparecem na mesma linha do tempo. O histórico local não comprova que todo o histórico remoto foi obtido.

O envio de texto, imagens, vídeos, áudios e documentos exige uma chave com permissão de escrita para a sessão. O WhatsApp pode rejeitar ou limitar operações; consulte o estado da sessão e os logs antes de repetir uma ação com efeito externo.

## Arquivamento autorizado e mensagens alteradas

O arquivamento de versões apagadas/editadas e de mídia de conversa é limitado a cada combinação de sessão e conversa. Antes de ativá-lo, obtenha autorização de todos os participantes que precisam consentir conforme a lei e as regras aplicáveis. No painel, registre cada JID, a data/hora informada e uma descrição curta da evidência, sem copiar o conteúdo de mensagens.

**O produto registra uma atestação do operador.** Ele não confirma a identidade dos participantes, não verifica a autenticidade do documento mencionado e não obtém confirmação independente de todos os integrantes do grupo. Cabe ao operador verificar e conservar a evidência fora do OpenWA. Não registre consentimento que não tenha sido efetivamente obtido.

Quando uma conversa tem autorização ativa, versões de texto são mostradas na conversa original. Mídia só é mantida quando a opção de arquivamento de mídia está habilitada; mídias “ver uma vez” são excluídas. Revogar a autorização apaga os snapshots e arquivos arquivados pertencentes àquela conversa. A retenção escolhida expira entre 1 e 365 dias; o valor padrão é 30 dias.

## Bandeja, serviço e documentação

O serviço do Windows continua ativo quando o usuário fecha o painel ou a bandeja. O menu da bandeja permite abrir o dashboard e o Swagger, ver o estado, iniciar/parar/reiniciar o serviço, abrir logs e diretório de dados, e criar/restaurar backups criptografados.

O Swagger em português está em `http://127.0.0.1:2785/api/docs`; a documentação em inglês está em `/api/docs/en`. Os caminhos, campos e schemas da API permanecem técnicos e são os mesmos nas duas línguas.

## Privacidade e retenção

Sessões, credenciais do WhatsApp, histórico e mídia ficam no perfil de dados local. Defina a retenção de conversa no painel e revise-a periodicamente. O padrão geral de retenção de mensagens permanece desativado (`MESSAGE_RETENTION_DAYS=0`); arquivos de mídia seguem também o período de autorização e as opções de retenção local. Exportações, logs e backups podem conter dados pessoais; proteja-os e limite o acesso.

Para recuperação, atualização e remoção de dados, siga [o guia de backup e restauração](GUIA_BACKUP_RESTAURACAO.md) e [o procedimento de atualização e recuperação](PROCEDIMENTO_ATUALIZACAO_RECUPERACAO.md).
