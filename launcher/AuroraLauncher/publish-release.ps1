param(
  [Parameter(Mandatory = $true)]
  [string]$Version,

  [string]$Notes = "Aurora Launcher update"
)

$ErrorActionPreference = "Stop"
$projDir = $PSScriptRoot
$csprojPath = Join-Path $projDir "AuroraLauncher.csproj"
$outDir = Join-Path $projDir "bin\publish_release"
$exePath = Join-Path $outDir "AuroraLauncher.exe"
$manifestPath = Join-Path $outDir "version.json"

[xml]$xml = Get-Content -Raw -Path $csprojPath
$pg = $xml.Project.PropertyGroup | Select-Object -First 1
$pg.Version = $Version
$pg.AssemblyVersion = "$Version.0"
$pg.FileVersion = "$Version.0"
$pg.InformationalVersion = $Version
$xml.Save($csprojPath)

if (Test-Path $outDir) { Remove-Item $outDir -Recurse -Force }
dotnet publish $csprojPath -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true `
  -o $outDir
if ($LASTEXITCODE -ne 0) { throw "dotnet publish failed with code $LASTEXITCODE" }

$hash = (Get-FileHash -Path $exePath -Algorithm SHA256).Hash.ToLowerInvariant()
$manifest = [ordered]@{
  version = $Version
  url = "https://github.com/Wert1y51/aurora-fn/releases/latest/download/AuroraLauncher.exe"
  sha256 = $hash
  notes = $Notes
}
$manifest | ConvertTo-Json | Set-Content -Path $manifestPath -Encoding UTF8

$tag = "v$Version"
gh release view $tag --repo Wert1y51/aurora-fn 2>$null
if ($LASTEXITCODE -eq 0) {
  gh release upload $tag $exePath $manifestPath --repo Wert1y51/aurora-fn --clobber
} else {
  gh release create $tag $exePath $manifestPath --repo Wert1y51/aurora-fn --title "Aurora Launcher $tag" --notes $Notes
}
if ($LASTEXITCODE -ne 0) { throw "gh release failed with code $LASTEXITCODE" }

Write-Host "Published Aurora Launcher $tag ($hash)"
