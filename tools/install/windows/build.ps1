# Builds Vatra-Setup.exe with the C# compiler that comes with Windows. Run on Windows from anywhere.
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot; $root = Resolve-Path "$here\..\..\.."
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /platform:x64 /optimize "/out:$here\Vatra-Setup.exe" "/win32icon:$here\vatra.ico" "/win32manifest:$here\app.manifest" `
  /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll /r:Microsoft.VisualBasic.dll /r:Microsoft.CSharp.dll /r:System.Core.dll `
  "/resource:$here\vatra.ico,vatra.ico" "/resource:$here\..\logo.png,logo.png" "/resource:$root\prism\mmc-pack.json,mmc-pack.json" "$here\Installer.cs"
if ($LASTEXITCODE) { exit $LASTEXITCODE }
