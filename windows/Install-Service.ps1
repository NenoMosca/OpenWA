$ErrorActionPreference = 'Stop'
$serviceName = 'OpenWAPersonalService'
$servicePath = Join-Path $PSScriptRoot 'OpenWA.Personal.Desktop.exe'
$binaryPath = '\"' + $servicePath + '\" --service'
$stateRoot = Join-Path $env:ProgramData 'OpenWA Personal'
$currentSid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User

New-Item -Path (Join-Path $stateRoot 'data/logs') -ItemType Directory -Force | Out-Null
Start-Transcript -Path (Join-Path $stateRoot 'install-service.log') -Append | Out-Null
$stateAcl = @(
  '/inheritance:r',
  '/grant:r',
  '*S-1-5-18:(OI)(CI)F',
  '*S-1-5-19:(OI)(CI)F',
  '*S-1-5-32-544:(OI)(CI)F',
  "*$($currentSid.Value):(OI)(CI)F"
)
& "$env:SystemRoot\System32\icacls.exe" $stateRoot @stateAcl | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível aplicar as permissões locais aos dados pessoais.' }

if (Get-Service -Name $serviceName -ErrorAction SilentlyContinue) {
  Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue
  & sc.exe delete $serviceName | Out-Null
  Start-Sleep -Seconds 2
}

$scPath = Join-Path $env:SystemRoot 'System32/sc.exe'
$createStdout = Join-Path $env:TEMP 'openwa-sc-create.stdout.log'
$createStderr = Join-Path $env:TEMP 'openwa-sc-create.stderr.log'
$createArguments = 'create {0} binPath= "{1}" start= auto obj= "NT AUTHORITY\LocalService" DisplayName= "OpenWA Personal"' -f $serviceName, $binaryPath
$createProcess = Start-Process -FilePath $scPath -ArgumentList $createArguments -Wait -PassThru -NoNewWindow `
  -RedirectStandardOutput $createStdout -RedirectStandardError $createStderr
$createExitCode = $createProcess.ExitCode
if ($createExitCode -ne 0) {
  $detailParts = @()
  foreach ($logPath in @($createStdout, $createStderr)) {
    if (-not (Test-Path $logPath)) { continue }
    $logContent = Get-Content -Path $logPath -Raw -ErrorAction SilentlyContinue
    if (-not [string]::IsNullOrWhiteSpace($logContent)) { $detailParts += $logContent.Trim() }
  }
  $details = $detailParts -join ' '
  throw "Não foi possível criar o serviço OpenWA Personal (sc.exe exit $createExitCode): $details"
}
& sc.exe description $serviceName 'Serviço local do OpenWA Personal.' | Out-Null
& sc.exe failure $serviceName reset= 86400 actions= restart/5000/restart/15000/restart/30000 | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível configurar a recuperação automática do serviço.' }
$serviceSddl = "D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCDCLCSWRPWPDTLOCRSDRCWDWO;;;BA)(A;;CCLCSWRPWPDTLOCRRC;;;$($currentSid.Value))"
& sc.exe sdset $serviceName $serviceSddl | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível autorizar o usuário instalador a controlar o serviço.' }
Start-Service -Name $serviceName
Stop-Transcript | Out-Null
