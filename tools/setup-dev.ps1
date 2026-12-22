# Sets up a Vatra dev instance in Prism Launcher (Windows).
#   powershell -ExecutionPolicy Bypass -File setup-dev.ps1
#   powershell -ExecutionPolicy Bypass -File setup-dev.ps1 -Branch release
param([string]$Branch = "dev")
$ErrorActionPreference = "Stop"

$Repo = "https://github.com/Boloto-studio/Vatra.git"
$Instance = "Vatra-dev"

foreach ($cmd in @("git", "git-lfs")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        Write-Host "Missing $cmd. Install Git (includes Git LFS) first, see CONTRIBUTING.md."; exit 1
    }
}

$Prism = Join-Path $env:APPDATA "PrismLauncher"
if (-not (Test-Path $Prism)) {
    Write-Host "Couldn't find $Prism. Open Prism Launcher once, then run this again."; exit 1
}

$Dest = Join-Path $Prism "instances\$Instance"
if (Test-Path $Dest) {
    Write-Host "$Dest already exists. Delete or rename it first if you want a fresh setup."; exit 1
}

$Mc = Join-Path $Dest "minecraft"
Write-Host "Cloning $Branch into $Mc ..."
New-Item -ItemType Directory -Path $Dest | Out-Null
git lfs install --skip-repo | Out-Null
git clone -b $Branch $Repo $Mc
git -C $Mc lfs pull

Copy-Item (Join-Path $Mc "prism\instance.cfg") (Join-Path $Dest "instance.cfg")
Copy-Item (Join-Path $Mc "prism\mmc-pack.json") (Join-Path $Dest "mmc-pack.json")

if (-not (Test-Path (Join-Path $Mc "options.txt"))) { Copy-Item (Join-Path $Mc "options.default.txt") (Join-Path $Mc "options.txt") }
if (-not (Test-Path (Join-Path $Mc "servers.dat"))) { Copy-Item (Join-Path $Mc "servers.default.dat") (Join-Path $Mc "servers.dat") }

Write-Host ""
Write-Host "Done. Restart Prism Launcher and launch 'Vatra (dev)'."
Write-Host "Your working copy: $Mc"
