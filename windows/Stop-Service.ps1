$ErrorActionPreference = 'Stop'
$service = Get-Service -Name 'OpenWAPersonalService' -ErrorAction SilentlyContinue
if ($service -and $service.Status -ne 'Stopped') {
  Stop-Service -Name $service.Name
  $service.WaitForStatus('Stopped', [TimeSpan]::FromSeconds(30))
}
