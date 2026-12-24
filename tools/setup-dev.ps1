# Sets up a Vatra dev instance in Prism Launcher (Windows).
#   powershell -ExecutionPolicy Bypass -File setup-dev.ps1
#   powershell -ExecutionPolicy Bypass -File setup-dev.ps1 -Branch release
#   powershell -ExecutionPolicy Bypass -File setup-dev.ps1 -PrismDir D:\PrismLauncher
param(
    [string]$Branch = "dev",
    [string]$PrismDir = (Join-Path $env:APPDATA "PrismLauncher")
)
$ErrorActionPreference = "Stop"

$Repo = "https://github.com/Boloto-studio/Vatra.git"
$Instance = "Vatra-dev"

# PowerShell doesn't stop when git fails, so check after each call
function Assert-Git([string]$Step) {
    if ($LASTEXITCODE -ne 0) { Write-Host "Stopped: $Step failed."; exit 1 }
}

foreach ($cmd in @("git", "git-lfs")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        Write-Host "Missing $cmd. Install Git (includes Git LFS) first, see CONTRIBUTING.md."; exit 1
    }
}

$Cfg = Join-Path $PrismDir "prismlauncher.cfg"
if (-not (Test-Path $Cfg)) {
    Write-Host "Couldn't find $Cfg. Open Prism Launcher once, then run this again,"
    Write-Host "or point to its data folder with -PrismDir."; exit 1
}

# Prism can keep instances somewhere else (Settings > Launcher > Folders)
$Instances = "instances"
foreach ($line in Get-Content $Cfg) {
    if ($line -match '^InstanceDir=(.+)$') { $Instances = $Matches[1].Trim().Replace('\\', '\') }
}
if (-not [System.IO.Path]::IsPathRooted($Instances)) { $Instances = Join-Path $PrismDir $Instances }

$Dest = Join-Path $Instances $Instance
if (Test-Path $Dest) {
    Write-Host "$Dest already exists. Delete or rename it first if you want a fresh setup."; exit 1
}

$Mc = Join-Path $Dest "minecraft"
Write-Host "Cloning $Branch into $Mc ..."
New-Item -ItemType Directory -Path $Dest | Out-Null
git lfs install --skip-repo | Out-Null
$env:GIT_LFS_SKIP_SMUDGE = "1"
git clone -c core.longpaths=true -b $Branch $Repo $Mc
Assert-Git "git clone"
Remove-Item Env:GIT_LFS_SKIP_SMUDGE

Copy-Item (Join-Path $Mc "prism\instance.cfg") (Join-Path $Dest "instance.cfg")
Copy-Item (Join-Path $Mc "prism\mmc-pack.json") (Join-Path $Dest "mmc-pack.json")

# First-install defaults
if (-not (Test-Path (Join-Path $Mc "options.txt"))) { Copy-Item (Join-Path $Mc "options.default.txt") (Join-Path $Mc "options.txt") }
if (-not (Test-Path (Join-Path $Mc "servers.dat"))) { Copy-Item (Join-Path $Mc "servers.default.dat") (Join-Path $Mc "servers.dat") }

Write-Host ""
Write-Host "Downloading the mods and other big files (about 1.7 GB). If Git asks for a login,"
Write-Host "use your git.boloto.studio account, not your GitHub one."
git -C $Mc lfs pull
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "The big files didn't download, so the game won't start yet. Check your git.boloto.studio"
    Write-Host "login, then finish with:  git -C `"$Mc`" lfs pull"
    exit 1
}

Write-Host ""
Write-Host "Done. Restart Prism Launcher and launch 'Vatra (dev)'."
Write-Host "Your working copy: $Mc"
