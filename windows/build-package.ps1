$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$output = Join-Path $repo 'windows/output'
$payload = Join-Path $output 'payload'
$runtime = Join-Path $payload 'runtime'
$browserOut = Join-Path $payload 'browser'
$browserCache = $env:PUPPETEER_CACHE_DIR
if (-not $browserCache -or -not (Test-Path $browserCache)) { throw 'PUPPETEER_CACHE_DIR must point at the Puppeteer install cache.' }

Remove-Item $output -Recurse -Force -ErrorAction SilentlyContinue
New-Item $runtime -ItemType Directory -Force | Out-Null
New-Item $browserOut -ItemType Directory -Force | Out-Null

function Copy-PayloadDirectory([string]$Source, [string]$Destination) {
  New-Item -Path $Destination -ItemType Directory -Force | Out-Null
  & robocopy.exe $Source $Destination /E /COPY:DAT /DCOPY:DAT /R:2 /W:1 /MT:16 /XJ /NFL /NDL /NJH /NJS /NP | Out-Null
  $copyExitCode = $LASTEXITCODE
  if ($copyExitCode -ge 8) { throw "Payload copy failed with robocopy exit code $copyExitCode ($Source)." }
}

$nodeVersion = 'v24.22.0'
$nodeArchiveName = "node-$nodeVersion-win-x64.zip"
$nodeBase = "https://nodejs.org/dist/$nodeVersion"
$archive = Join-Path $env:RUNNER_TEMP $nodeArchiveName
Invoke-WebRequest -Uri "$nodeBase/$nodeArchiveName" -OutFile $archive
$checksums = (Invoke-WebRequest -Uri "$nodeBase/SHASUMS256.txt").Content
$checksumLine = $checksums -split "`n" | Where-Object { $_ -match "\s+$([regex]::Escape($nodeArchiveName))\s*$" } | Select-Object -First 1
if (-not $checksumLine) { throw 'The official Node.js checksum list does not include the Windows x64 archive.' }
$expectedHash = ($checksumLine -split '\s+')[0].ToLowerInvariant()
$actualHash = (Get-FileHash -Path $archive -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actualHash -ne $expectedHash) { throw "Node.js archive SHA-256 mismatch: expected $expectedHash, received $actualHash." }
$nodeExtract = Join-Path $env:RUNNER_TEMP 'openwa-node-runtime'
Expand-Archive -Path $archive -DestinationPath $nodeExtract -Force
Copy-Item (Join-Path $nodeExtract "node-$nodeVersion-win-x64/node.exe") $runtime

$chrome = Get-ChildItem $browserCache -Filter chrome.exe -File -Recurse | Select-Object -First 1
if (-not $chrome) { throw "Puppeteer did not install its Windows Chrome browser under $browserCache." }
Copy-Item (Join-Path $chrome.Directory.FullName '*') $browserOut -Recurse -Force

if (-not (Test-Path (Join-Path $repo 'dist/main.js'))) { throw 'Build dist/main.js before packaging.' }
Copy-PayloadDirectory (Join-Path $repo 'dist') (Join-Path $payload 'dist')
Copy-PayloadDirectory (Join-Path $repo 'node_modules') (Join-Path $payload 'node_modules')
Copy-PayloadDirectory (Join-Path $repo 'dashboard/dist') (Join-Path $payload 'dashboard/dist')
Copy-Item (Join-Path $repo 'package.json') $payload
Copy-Item (Join-Path $repo 'LICENSE') $payload
Copy-Item (Join-Path $repo 'README.md') $payload
Copy-Item (Join-Path $PSScriptRoot 'assets/openwa-personal.ico') $payload
Copy-Item (Join-Path $PSScriptRoot 'Install-Service.ps1') $payload
Copy-Item (Join-Path $PSScriptRoot 'Stop-Service.ps1') $payload
Copy-Item (Join-Path $PSScriptRoot 'Uninstall-Service.ps1') $payload

$desktopProject = Join-Path $PSScriptRoot 'desktop/OpenWA.Personal.Desktop.csproj'
$desktopOut = Join-Path $payload 'desktop-build'
dotnet publish $desktopProject -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o $desktopOut
if ($LASTEXITCODE -ne 0) { throw 'The Windows tray/service application did not compile.' }
$selfTestDir = Join-Path $env:RUNNER_TEMP 'openwa-backup-self-test'
& (Join-Path $desktopOut 'OpenWA.Personal.Desktop.exe') --backup-self-test $selfTestDir
if ($LASTEXITCODE -ne 0) {
  $details = Get-Content (Join-Path $selfTestDir 'self-test-error.txt') -Raw -ErrorAction SilentlyContinue
  throw "The encrypted backup/restore self-test failed. $details"
}
Move-Item (Join-Path $desktopOut 'OpenWA.Personal.Desktop.exe') (Join-Path $payload 'OpenWA.Personal.Desktop.exe')
Remove-Item $desktopOut -Recurse -Force

$version = (Get-Content (Join-Path $repo 'package.json') -Raw | ConvertFrom-Json).version
$installer = Join-Path $output 'OpenWA-Personal-Setup.exe'
$iss = Join-Path $PSScriptRoot 'OpenWA-Personal.iss'
$programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$iscc = Join-Path $programFilesX86 'Inno Setup 6/ISCC.exe'
if (-not (Test-Path $iscc)) { throw "Inno Setup compiler is missing at $iscc." }
& $iscc $iss "/DAppVersion=$version" "/DSourceDir=$payload" "/DOutputDir=$output"
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $installer)) { throw 'Inno Setup did not produce OpenWA-Personal-Setup.exe.' }
(Get-FileHash -Path $installer -Algorithm SHA256).Hash.ToLowerInvariant() + '  OpenWA-Personal-Setup.exe' |
  Set-Content -Path (Join-Path $output 'SHA256SUMS.txt') -Encoding ascii
Get-Item $installer | Select-Object FullName, Length
