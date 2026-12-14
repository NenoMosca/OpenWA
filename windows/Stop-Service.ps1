$ErrorActionPreference = 'Stop'
$stateRoot = Join-Path $env:ProgramData 'OpenWA Personal'
$stopTranscript = Join-Path $stateRoot 'stop-service.log'
if (-not (Test-Path $stateRoot)) { New-Item -Path $stateRoot -ItemType Directory -Force | Out-Null }
Start-Transcript -Path $stopTranscript -Append | Out-Null
try {
$service = Get-Service -Name 'OpenWAPersonalService' -ErrorAction SilentlyContinue
if ($service -and $service.Status -ne 'Stopped') {
  Write-Output "Stopping Windows service; initial status: $($service.Status)."
  Stop-Service -Name $service.Name
  $service.WaitForStatus('Stopped', [TimeSpan]::FromSeconds(30))
  Write-Output 'Windows service reached Stopped.'
} else {
  Write-Output 'Windows service was already stopped or is not installed.'
}

# The tray UI runs from the same executable that hosts the Windows service. Stop it
# before an in-place upgrade so Windows does not keep the executable image locked.
$desktopPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'OpenWA.Personal.Desktop.exe'))
$trayProcesses = Get-CimInstance Win32_Process -Filter "Name = 'OpenWA.Personal.Desktop.exe'" |
  Where-Object { $_.ExecutablePath -and [System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $desktopPath }
foreach ($trayProcess in $trayProcesses) {
  Write-Output "Found installed executable process PID $($trayProcess.ProcessId) at '$($trayProcess.ExecutablePath)'."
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
  Write-Output "Process PID $($trayProcess.ProcessId) exited."
}

$nodePath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'runtime/node.exe'))
$nodeProcesses = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.ExecutablePath -and [System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $nodePath }
foreach ($nodeProcess in $nodeProcesses) {
  Write-Output "Found installed Node.js subprocess PID $($nodeProcess.ProcessId) at '$($nodeProcess.ExecutablePath)'."
  $process = Get-Process -Id $nodeProcess.ProcessId -ErrorAction SilentlyContinue
  if (-not $process) { continue }
  Stop-Process -Id $nodeProcess.ProcessId -Force -ErrorAction SilentlyContinue
  try { $process.WaitForExit(10000) } catch { }
  if (-not $process.HasExited) {
    throw "Não foi possível encerrar o subprocesso Node.js instalado antes da atualização (PID $($nodeProcess.ProcessId))."
  }
  Write-Output "Node.js process PID $($nodeProcess.ProcessId) exited."
}

$remaining = Get-CimInstance Win32_Process -Filter "Name = 'OpenWA.Personal.Desktop.exe'" |
  Where-Object { $_.ExecutablePath -and [System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $desktopPath }
if ($remaining) {
  $pids = ($remaining | ForEach-Object { $_.ProcessId }) -join ', '
  throw "O executável OpenWA ainda está em execução após a parada do serviço e da bandeja (PIDs: $pids)."
}
$remainingNode = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.ExecutablePath -and [System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $nodePath }
if ($remainingNode) {
  $pids = ($remainingNode | ForEach-Object { $_.ProcessId }) -join ', '
  throw "O subprocesso Node.js do runtime ainda está em execução após a parada do serviço (PIDs: $pids)."
}
Write-Output 'No installed OpenWA executable or Node.js runtime process remains.'
} finally {
  Stop-Transcript | Out-Null
}
