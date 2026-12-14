$ErrorActionPreference = 'Stop'
$service = Get-Service -Name 'OpenWAPersonalService' -ErrorAction SilentlyContinue
if ($service -and $service.Status -ne 'Stopped') {
  Stop-Service -Name $service.Name
  $service.WaitForStatus('Stopped', [TimeSpan]::FromSeconds(30))
}

# The tray UI runs from the same executable that hosts the Windows service. Stop it
# before an in-place upgrade so Windows does not keep the executable image locked.
$desktopPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'OpenWA.Personal.Desktop.exe'))
$trayProcesses = Get-CimInstance Win32_Process -Filter "Name = 'OpenWA.Personal.Desktop.exe'" |
  Where-Object { $_.ExecutablePath -and [System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $desktopPath }
foreach ($trayProcess in $trayProcesses) {
  $process = Get-Process -Id $trayProcess.ProcessId -ErrorAction SilentlyContinue
  if (-not $process) { continue }
  if ($process.MainWindowHandle -ne 0) {
    $null = $process.CloseMainWindow()
    if ($process.WaitForExit(10000)) { continue }
  }
  Stop-Process -Id $trayProcess.ProcessId -Force -ErrorAction SilentlyContinue
  try { $process.WaitForExit(10000) } catch { }
  if (-not $process.HasExited) {
    throw "Não foi possível encerrar o aplicativo da bandeja antes da atualização (PID $($trayProcess.ProcessId))."
  }
}
