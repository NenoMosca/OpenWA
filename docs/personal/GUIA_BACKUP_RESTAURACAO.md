# Guia de backup e restauração — OpenWA Personal

## Criar um backup

1. Abra o menu da bandeja **Fazer backup criptografado…**.
2. Escolha o local do arquivo `.owabackup`.
3. Informe e confirme uma senha com pelo menos 12 caracteres.
4. Guarde o arquivo e a senha em locais separados, com acesso restrito.

O serviço para temporariamente para obter uma cópia consistente. O arquivo inclui a pasta local de dados: SQLite, configurações, credenciais de sessão e mídias. O formato autentica e criptografa blocos com AES-GCM e deriva a chave usando PBKDF2. Sem a senha, não há recuperação do conteúdo. O arquivo não é enviado ao OpenWA nem ao GitHub.

Mantenha uma cópia de segurança antes de atualizar o instalador, trocar a senha/chaves, remover dados ou restaurar outro computador. O manifesto SHA-256 do instalador não valida o backup; use a senha e a validação interna do formato.

## Restaurar

1. Abra a bandeja e escolha **Restaurar backup…**.
2. Selecione o arquivo `.owabackup` e informe a senha usada na criação.
3. Leia o aviso de substituição e confirme somente se este é o computador e o conjunto de dados desejado.
4. Aguarde a verificação e a reinicialização do serviço; confira o dashboard e as sessões.

A restauração é feita primeiro numa área temporária. O aplicativo rejeita caminhos inválidos, links simbólicos, arquivos malformados e arquivos expandidos acima de 20 GiB. A cópia atual é movida para recuperação antes da substituição. Se a restauração ou a verificação de integridade falhar, o aplicativo tenta voltar aos dados anteriores.

O backup e a restauração da bandeja usam dados locais de forma integral. A API de migração do servidor tem um escopo distinto: exporta tabelas de banco e pode omitir segredos de plug-ins por padrão; não a trate como substituta do backup completo da bandeja.

## Verificação periódica

- Faça backups antes de alterações importantes e com uma frequência compatível com o valor dos dados.
- Teste uma restauração numa máquina de homologação separada, usando contas fictícias e sem vincular WhatsApp.
- Confirme que as mídias e sessões esperadas estão presentes.
- Verifique que a senha anotada abre o arquivo e que a cópia em outro meio está íntegra.
- Evite sincronizar `.owabackup` para pastas públicas ou repositórios.

Veja também [instalação e utilização](INSTALACAO_WINDOWS.md) e [atualização e recuperação](PROCEDIMENTO_ATUALIZACAO_RECUPERACAO.md).
