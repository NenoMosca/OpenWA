# Atualização e recuperação — OpenWA Personal

## Atualizar

1. Baixe `OpenWA-Personal-Setup.exe` e `SHA256SUMS.txt` do mesmo run aprovado do GitHub Actions.
2. Confira o SHA-256 localmente antes de executar o instalador.
3. Crie um backup criptografado pela bandeja e confirme que conhece a senha.
4. Execute o instalador sobre a instalação existente. O instalador para o serviço antes de trocar os arquivos e mantém `%ProgramData%\OpenWA Personal`.
5. Aguarde o serviço iniciar e confira o painel em `http://127.0.0.1:2785/`, o Swagger em `/api/docs` e o estado das sessões.

O instalador inclui Node.js e Chromium/Puppeteer. Não instale Node.js, NPM, Docker, Git, Redis ou PostgreSQL para usar o pacote Windows. A atualização não é automática; confira o run aprovado mais recente no PR #1.

## Recuperação do serviço

O serviço `OpenWAPersonalService` inicia automaticamente e o Service Control Manager tem três ações progressivas de reinício em falhas. Se o painel não abrir:

1. Na bandeja, escolha **Reiniciar serviço**. Se a bandeja não estiver disponível, abra `services.msc` e reinicie **OpenWA Personal**.
2. Verifique se `http://127.0.0.1:2785/api/health/live` responde com `200`.
3. Consulte `%ProgramData%\OpenWA Personal\data\logs` e `install-service.log`.
4. Se o serviço não recuperar, faça cópia da pasta `%ProgramData%\OpenWA Personal` antes de qualquer tentativa de reparo; não apague a pasta de dados.
5. Se a falha começou após uma atualização, execute novamente um instalador aprovado e restaure o backup somente se os dados locais estiverem danificados.

Não compartilhe `session-auth.json`, a chave inicial, chaves de API, logs sem revisão ou arquivos de backup. Eles podem conter segredos ou informações pessoais.

## Desinstalar

O desinstalador preserva os dados por padrão em `%ProgramData%\OpenWA Personal`. Para reinstalar, execute novamente o instalador. A exclusão permanente requer a opção explícita **Excluir dados pessoais**; faça e confira um backup antes de escolhê-la.

## Recuperação após restauração

Se o serviço não ficar saudável após a restauração, não repita a operação sobre o único backup. Mantenha a pasta `OpenWA Personal` atual, consulte os logs e restaure uma cópia comprovadamente íntegra. Se o aplicativo não conseguir reiniciar, pare o serviço antes de copiar ou substituir arquivos manualmente.
