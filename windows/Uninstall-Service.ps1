$ErrorActionPreference = 'Stop'
$serviceName = 'OpenWAPersonalService'
$stopScript = Join-Path $PSScriptRoot 'Stop-Service.ps1'
if (Test-Path $stopScript) { & $stopScript }
$service = Get-Service -Name $serviceName -ErrorAction SilentlyContinue
if ($service) {
  if ($service.Status -ne 'Stopped') {
    Stop-Service -Name $serviceName -Force
    $service.WaitForStatus('Stopped', [TimeSpan]::FromSeconds(30))
  }
  & sc.exe delete $serviceName | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Não foi possível remover o serviço OpenWA Personal.' }
  for ($attempt = 0; $attempt -lt 30 -and (Get-Service -Name $serviceName -ErrorAction SilentlyContinue); $attempt++) {
    Start-Sleep -Seconds 1
  }
  if (Get-Service -Name $serviceName -ErrorAction SilentlyContinue) {
    throw 'O Gerenciador de Serviços ainda mantém o serviço OpenWA Personal registrado.'
  }
}
