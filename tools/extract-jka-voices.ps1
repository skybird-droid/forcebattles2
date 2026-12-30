# Force Battles 2: collects character voice clips from the Jedi Academy mods (Movie Duels, Galactic Legacy).
# The mod files are opened read-only and never changed. Everything goes into one new file: tools\jka-voices.zip
param([string]$Game = 'C:\Program Files (x86)\Steam\steamapps\common\Jedi Academy\GameData')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here 'jka-voices.zip'
$files = 'MD\MD_Models_PT.pk3','MD\MD_Models_OT-ST.pk3','MD\MD_Models_KOTOR.pk3','MD\MD_Assets.pk3','MD\MD_Assets2.pk3','MD\MD_Assets3.pk3','SWGL\SWGL_Skins_EMPIRE.pk3','SWGL\SWGL_Skins_REBELLION.pk3','SWGL\SWGL_Skins_REPUBLIC.pk3','SWGL\SWGL_Skins_JEDI_SITH.pk3','SWGL\SWGL_Skins_CIS.pk3','SWGL\SWGL_Skins_FIRST_ORDER.pk3','SWGL\SWGL_Skins_RESISTANCE.pk3'
$skip = '/(pain|choke|gurp|drown|falling|jump|land|gasp|roll|swim)[^/]*$'
if (-not (Test-Path -LiteralPath $Game)) { Write-Host "Could not find: $Game"; exit 1 }
if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out }
$zip = [System.IO.Compression.ZipFile]::Open($out, 'Create')
$total = 0
try {
  foreach ($f in $files) {
    $p = Join-Path $Game $f
    if (-not (Test-Path -LiteralPath $p)) { Write-Host "Skipped (not found): $f"; continue }
    $fs = New-Object System.IO.FileStream($p, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    $src = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Read)
    $base = [System.IO.Path]::GetFileNameWithoutExtension($p); $n = 0
    foreach ($e in $src.Entries) {
      $name = $e.FullName.Replace('\', '/').ToLowerInvariant()
      if ($name -notmatch '^sound/chars/.+\.(mp3|wav)$' -or $name -match $skip) { continue }
      $d = $zip.CreateEntry("$base/$name", [System.IO.Compression.CompressionLevel]::Fastest)
      $i = $e.Open(); $o = $d.Open()
      try { $i.CopyTo($o) } finally { $o.Dispose(); $i.Dispose() }
      $n++
    }
    $src.Dispose(); $fs.Dispose(); $total += $n
    Write-Host ("{0}: {1} clips" -f $f, $n)
  }
} finally { $zip.Dispose() }
Write-Host ("Done. {0} clips, {1:N0} MB in tools\jka-voices.zip" -f $total, ((Get-Item -LiteralPath $out).Length / 1MB))
