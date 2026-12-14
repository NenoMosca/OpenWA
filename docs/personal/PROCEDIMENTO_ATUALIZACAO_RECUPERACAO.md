# Atualização e recuperação — OpenWA Personal

## Atualizar

1. Selecione `windows/output/OpenWA-Personal-Setup.exe`, `SHA256SUMS.txt` e `SOURCE-COMMIT.txt` desta mesma compilação. O commit registrado é `e3d2d9e28eb2fc6e341c6419de72e3cda10d100f`.
2. Confira o SHA-256 localmente antes de executar o instalador. Não misture arquivos de runs diferentes nem use um pacote sem validar o commit e o manifesto.
3. Crie um backup criptografado pela bandeja e confirme que conhece a senha.
4. Execute o instalador sobre a instalação existente. O instalador para o serviço antes de trocar os arquivos e mantém `%ProgramData%\OpenWA Personal`.
5. Aguarde o serviço iniciar e confira o painel em `http://127.0.0.1:2785/`, o Swagger em `/api/docs` e o estado das sessões.

O instalador inclui Node.js e Chromium/Puppeteer. Não instale Node.js, NPM, Docker, Git, Redis ou PostgreSQL para usar o pacote Windows. A atualização não é automática. O smoke administrativo local deste build passou a atualização in-place com um sentinel sintético preservado. A verificação visual da bandeja e dos diálogos continua pendente.

## Recuperação do serviço

O serviço `OpenWAPersonalService` inicia automaticamente e o Service Control Manager tem três ações progressivas de reinício em falhas. Se o painel não abrir:

1. Na bandeja, escolha **Reiniciar serviço**. Se a bandeja não estiver disponível, abra `services.msc` e reinicie **OpenWA Personal**.
2. Verifique se `http://127.0.0.1:2785/api/health/live` responde com `200`.
3. Consulte `%ProgramData%\OpenWA Personal\data\logs` e `install-service.log`.
4. Se o serviço não recuperar, faça cópia da pasta `%ProgramData%\OpenWA Personal` antes de qualquer tentativa de reparo; não apague a pasta de dados.
5. Se a falha começou após uma atualização, execute novamente um instalador aprovado e restaure o backup somente se os dados locais estiverem danificados.

Antes de substituir arquivos, o instalador executa `Stop-Service.ps1`: para o serviço, encerra a bandeja que está rodando do executável instalado e encerra somente `node.exe` cujo caminho seja exatamente o runtime OpenWA instalado. A rotina não finaliza outros processos Node.js. Se a atualização não liberar os arquivos, consulte `%ProgramData%\OpenWA Personal\stop-service.log` e o log do Inno Setup; não encerre Node.js indiscriminadamente. O smoke administrativo comprovou a substituição in-place e a liberação dos arquivos; o inventário final não encontrou o runtime nem processos de bandeja do OpenWA.

Não compartilhe `session-auth.json`, a chave inicial, chaves de API, logs sem revisão ou arquivos de backup. Eles podem conter segredos ou informações pessoais.

## Desinstalar

O desinstalador preserva os dados por padrão em `%ProgramData%\OpenWA Personal`. Para reinstalar, execute novamente o instalador. A exclusão permanente requer a opção explícita **Excluir dados pessoais**; faça e confira um backup antes de escolhê-la.

## Recuperação após restauração

Se o serviço não ficar saudável após a restauração, não repita a operação sobre o único backup. Mantenha a pasta `OpenWA Personal` atual, consulte os logs e restaure uma cópia comprovadamente íntegra. Se o aplicativo não conseguir reiniciar, pare o serviço antes de copiar ou substituir arquivos manualmente.

## Estado da validação local

O pacote atual foi compilado e seu SHA-256 está em `windows/output/SHA256SUMS.txt`. O smoke administrativo foi executado após pré-checagem que confirmou ausência de serviço, diretórios e listener prévios. Serviço automático, recuperação sob PID novo, update com sentinel, desinstalação preservando o sentinel e segunda desinstalação excluindo somente os dados sintéticos passaram; o pós-inventário confirmou que serviço, pastas, porta 2785, bandeja e runtime do OpenWA foram removidos. A inspeção visual da bandeja e dos diálogos não foi realizada porque a automação de interface não foi aprovada para uso do desktop.
