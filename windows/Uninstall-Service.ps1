$ErrorActionPreference = 'Stop'
$serviceName = 'OpenWAPersonalService'
$service = Get-Service -Name $serviceName -ErrorAction SilentlyContinue
if ($service) {
  if ($service.Status -ne 'Stopped') { Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue }
  & sc.exe delete $serviceName | Out-Null
}
