# Instalação Windows — OpenWA Personal

Este documento acompanha o instalador x64 em desenvolvimento. Até que a execução do workflow **OpenWA Personal Windows package** termine com sucesso, trate o instalador como não homologado. O pacote não é uma release: quando gerado, fica como artefato de Actions por 30 dias.

## Instalação e primeiro acesso

1. Baixe `OpenWA-Personal-Setup.exe` e `SHA256SUMS.txt` do mesmo run aprovado do GitHub Actions. Confira o SHA-256 do executável antes de abrir.
2. Execute o instalador com uma conta administradora do Windows. Ele inclui Node.js, o navegador Puppeteer e o aplicativo de bandeja; não instale Node, NPM, Git, Docker, Redis ou PostgreSQL separadamente.
3. O instalador registra o serviço `OpenWA Personal` como automático e configura a recuperação após falha. Os arquivos de estado ficam em `%ProgramData%\OpenWA Personal\data`; os logs ficam em `data\logs`.
4. Abra o painel pelo atalho ou pela bandeja em `http://127.0.0.1:2785/`. No primeiro acesso, escolha **Copiar chave inicial de acesso** na bandeja e cole a chave na tela de login. A chave é um segredo local; guarde-a com segurança.
5. Conecte somente contas sob seu controle e configure sessões no painel. Os testes do pacote usam armazenamento SQLite isolado e não iniciam sessão do WhatsApp.

## Bandeja e serviço

A bandeja abre o painel e o Swagger, mostra o estado do serviço, permite iniciar/parar/reiniciar, abrir configurações e logs e criar/restaurar um backup completo criptografado. O backup inclui bancos SQLite, configurações, sessões e mídias; o serviço é parado para copiar um estado consistente e retomado depois. A restauração valida caminhos e tamanho do arquivo, restaura em uma pasta temporária e volta aos dados anteriores se o serviço restaurado não ficar saudável.

Para cada backup, escolha uma senha de pelo menos 12 caracteres e guarde-a separadamente. O formato usa AES-GCM em blocos com chave derivada via PBKDF2; sem a senha, o conteúdo não é recuperável. A bandeja também abre a página de infraestrutura para as configurações e operações de armazenamento existentes. Sair da bandeja ou fechar o navegador não para o serviço.

O processo HTTP é vinculado a `127.0.0.1`; a chave da API continua exigida. O serviço roda como `NT AUTHORITY\LocalService`. A pasta de dados dá controle ao serviço, ao sistema, aos administradores e à conta que executou a instalação. As credenciais e sessões não são enviadas ao repositório.

## Atualização e desinstalação

Execute o próximo `OpenWA-Personal-Setup.exe` sobre a instalação existente. A atualização interrompe o serviço antes de substituir os arquivos e conserva `%ProgramData%\OpenWA Personal\data`.

Ao desinstalar, escolha se deseja preservar ou excluir o banco, credenciais de sessão, mídias e logs. A opção padrão é preservar os dados para permitir reinstalação. Faça uma cópia segura antes de excluir ou substituir arquivos.

## Homologação e limitações

- Não use um artefato até que o run do GitHub Actions correspondente ao SHA final esteja verde e o SHA-256 do instalador corresponda ao manifesto baixado no mesmo run. O workflow cobre a instalação automatizada e os smoke tests listados no relatório consolidado.
- O runner verifica que o processo da bandeja abre; não verifica visualmente os menus nem opera interativamente as caixas de diálogo de backup/restauração. Faça essa conferência em uma máquina Windows de teste antes de depender da bandeja para recuperação.
- A tradução integral e as funcionalidades de arquivo autorizado estão implementadas, mas a cobertura automatizada não constitui validação jurídica de consentimento. O campo gravado é uma atestação do operador e não confirma a anuência dos participantes.
- O serviço não configura atualização automática. Baixe o instalador do Actions correspondente ao commit revisado e instale sobre a versão anterior.
- O executável não possui assinatura Authenticode. O manifesto SHA-256 confirma a integridade em relação ao artefato do mesmo run, mas não autentica a identidade do publicador; o Windows pode mostrar o aviso de editor desconhecido.
