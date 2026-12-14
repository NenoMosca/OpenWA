#ifndef AppVersion
  #define AppVersion "0.37.0"
#endif
#ifndef SourceDir
  #define SourceDir "output/payload"
#endif
#ifndef OutputDir
  #define OutputDir "output"
#endif

[Setup]
AppId={{6DA6D77C-5A8C-4623-A51A-E3B6ED186B6B}
AppName=OpenWA Personal
AppVersion={#AppVersion}
AppPublisher=NenoMosca/OpenWA
AppPublisherURL=https://github.com/NenoMosca/OpenWA
DefaultDirName={autopf}\OpenWA Personal
DefaultGroupName=OpenWA Personal
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=admin
OutputDir={#OutputDir}
OutputBaseFilename=OpenWA-Personal-Setup
SetupIconFile={#SourceDir}\openwa-personal.ico
UninstallDisplayIcon={app}\openwa-personal.ico
LicenseFile={#SourceDir}\LICENSE
; A 32 MiB dictionary keeps the installer compact while avoiding the much slower 64 MiB pass on this large Node payload.
Compression=lzma2/ultra
SolidCompression=yes
WizardStyle=modern
RestartApplications=no
Uninstallable=yes

[Tasks]
Name: "desktopicon"; Description: "Criar atalho na área de trabalho"; GroupDescription: "Atalhos:"; Flags: unchecked

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\OpenWA Personal"; Filename: "{app}\OpenWA.Personal.Desktop.exe"; IconFilename: "{app}\openwa-personal.ico"
Name: "{group}\Painel OpenWA Personal"; Filename: "http://127.0.0.1:2785/"; IconFilename: "{app}\openwa-personal.ico"
Name: "{group}\Documentação Swagger"; Filename: "http://127.0.0.1:2785/api/docs"; IconFilename: "{app}\openwa-personal.ico"
Name: "{autodesktop}\OpenWA Personal"; Filename: "{app}\OpenWA.Personal.Desktop.exe"; IconFilename: "{app}\openwa-personal.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\OpenWA.Personal.Desktop.exe"; Description: "Abrir OpenWA Personal na bandeja"; Flags: postinstall nowait skipifsilent

[UninstallRun]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\Uninstall-Service.ps1"""; Flags: runhidden waituntilterminated

[Code]
var
  RemovePersonalData: Boolean;

function HasCommandLineParam(const Param: String): Boolean;
var
  I: Integer;
begin
  Result := False;
  for I := 1 to ParamCount do
    if CompareText(ParamStr(I), Param) = 0 then
    begin
      Result := True;
      Exit;
    end;
end;

function InitializeUninstall(): Boolean;
begin
  RemovePersonalData := HasCommandLineParam('/DELETEPERSONALDATA');
  if (not RemovePersonalData) and (not UninstallSilent) then
    RemovePersonalData := MsgBox(
      'Deseja excluir também o banco de dados, as sessões e as mídias locais? Escolha Não para preservá-los para uma instalação futura.',
      mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES;
  Result := True;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  ResultCode: Integer;
begin
  Log('OpenWA Personal CurStepChanged: ' + IntToStr(Ord(CurStep)));
  if CurStep = ssPostInstall then
  begin
    Log('Running Install-Service.ps1');
    if not Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
      '-NoProfile -ExecutionPolicy Bypass -File "' + ExpandConstant('{app}\Install-Service.ps1') + '"',
      '', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      RaiseException('Não foi possível instalar ou iniciar o serviço OpenWA Personal.');
    Log('Install-Service.ps1 completed with exit code ' + IntToStr(ResultCode));
  end;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  ResultCode: Integer;
begin
  Result := '';
  if FileExists(ExpandConstant('{app}\Stop-Service.ps1')) then
  begin
    if not Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
      '-NoProfile -ExecutionPolicy Bypass -File "' + ExpandConstant('{app}\Stop-Service.ps1') + '"',
      '', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      Result := 'Não foi possível parar o serviço OpenWA Personal para atualizar os arquivos.';
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if (CurUninstallStep = usPostUninstall) and RemovePersonalData then
    DelTree(ExpandConstant('{commonappdata}\OpenWA Personal'), True, True, True);
end;
