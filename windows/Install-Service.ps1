$ErrorActionPreference = 'Stop'
$serviceName = 'OpenWAPersonalService'
$servicePath = Join-Path $PSScriptRoot 'OpenWA.Personal.Desktop.exe'
$binaryPath = '"' + $servicePath + '" --service'
$stateRoot = Join-Path $env:ProgramData 'OpenWA Personal'
$currentSid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User

New-Item -Path (Join-Path $stateRoot 'data/logs') -ItemType Directory -Force | Out-Null
Start-Transcript -Path (Join-Path $stateRoot 'install-service.log') -Append | Out-Null
$acl = New-Object System.Security.AccessControl.DirectorySecurity
$acl.SetAccessRuleProtection($true, $false)
$acl.SetOwner($currentSid)
foreach ($sid in @('S-1-5-18', 'S-1-5-19', 'S-1-5-32-544', $currentSid.Value)) {
  $identity = New-Object System.Security.Principal.SecurityIdentifier($sid)
  $rule = New-Object System.Security.AccessControl.FileSystemAccessRule(
    $identity, [System.Security.AccessControl.FileSystemRights]::FullControl,
    [System.Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit',
    [System.Security.AccessControl.PropagationFlags]::None,
    [System.Security.AccessControl.AccessControlType]::Allow)
  $acl.AddAccessRule($rule)
}
Set-Acl -Path $stateRoot -AclObject $acl

if (Get-Service -Name $serviceName -ErrorAction SilentlyContinue) {
  Stop-Service -Name $serviceName -Force -ErrorAction SilentlyContinue
  & sc.exe delete $serviceName | Out-Null
  Start-Sleep -Seconds 2
}

$serviceBinPathArgument = 'binPath= ' + $binaryPath
& sc.exe create $serviceName $serviceBinPathArgument 'start= auto' 'obj= NT AUTHORITY\LocalService' 'DisplayName= OpenWA Personal' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível criar o serviço OpenWA Personal.' }
& sc.exe description $serviceName 'Serviço local do OpenWA Personal.' | Out-Null
& sc.exe failure $serviceName reset= 86400 actions= restart/5000/restart/15000/restart/30000 | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível configurar a recuperação automática do serviço.' }
$serviceSddl = "D:(A;;CCLCSWRPWPDTLOCRRC;;;SY)(A;;CCDCLCSWRPWPDTLOCRSDRCWDWO;;;BA)(A;;CCLCSWRPWPDTLOCRRC;;;$($currentSid.Value))"
& sc.exe sdset $serviceName $serviceSddl | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível autorizar o usuário instalador a controlar o serviço.' }
Start-Service -Name $serviceName
Stop-Transcript | Out-Null
