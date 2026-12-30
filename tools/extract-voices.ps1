# Force Battles 2 voice extractor.
# Copies ONLY the voices and lightsaber sounds Force Battles 2 uses out of the mod's sounds_x2.drs
# into the game's sounds\mod folder. The mod's own files are opened read-only and never changed.
param([string]$Drs = 'D:\SteamLibrary\steamapps\common\STAR WARS - Galactic Battlegrounds Saga\Game\Data\sounds_x2.drs')
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path (Join-Path (Split-Path -Parent $here) 'sounds') 'mod'
$ids = '10191-10222,10396-10427,11884-11885,12065-12070,12072,12074-12079,12095-12117,12196-12208,12222-12234,12248-12260,12360-12372,12399-12422,12648-12650,12658-12670,13248,13258-13259,13723-13731,13791-13803,15331-15338,15587-15601,15778-15789,15807-15819,15847-15865,15926-15953,16060-16076,16105-16162,16179-16183,16185,16187-16188,16192-16193,16196-16198,16202,16206-16226,16255-16274,16428-16434,16676-16682,17132-17148,17173-17221,17270-17278,17553-17562,17651-17657,17659-17665,18159-18172,18382-18389,18393-18396,18416-18423'
if (-not (Test-Path -LiteralPath $Drs)) { Write-Host "Could not find: $Drs"; exit 1 }
[void](New-Item -ItemType Directory -Force -Path $out)
$fs = New-Object System.IO.FileStream($Drs, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
$br = New-Object System.IO.BinaryReader($fs)
$index = @{}
[void]$fs.Seek(76, 'Begin')
$tables = $br.ReadInt32(); [void]$br.ReadInt32()
$heads = @()
for ($t = 0; $t -lt $tables; $t++) { $ext = [System.Text.Encoding]::ASCII.GetString($br.ReadBytes(4)); $heads += ,@($ext, $br.ReadInt32(), $br.ReadInt32()) }
foreach ($h in $heads) {
  if ($h[0] -ne ' vaw') { continue }
  [void]$fs.Seek($h[1], 'Begin')
  for ($i = 0; $i -lt $h[2]; $i++) { $id = $br.ReadInt32(); $off = $br.ReadInt32(); $len = $br.ReadInt32(); $index[$id] = @($off, $len) }
}
Write-Host ("Archive holds {0} sounds" -f $index.Count)
$got = New-Object System.Collections.ArrayList
$total = [long]0
foreach ($r in $ids.Split(',')) {
  $p = $r.Split('-'); $a = [int]$p[0]; $b = [int]$p[$p.Length - 1]
  for ($id = $a; $id -le $b; $id++) {
    if (-not $index.ContainsKey($id)) { continue }
    [void]$fs.Seek($index[$id][0], 'Begin')
    [System.IO.File]::WriteAllBytes((Join-Path $out "$id.wav"), $br.ReadBytes($index[$id][1]))
    [void]$got.Add($id); $total += $index[$id][1]
  }
}
$br.Close()
[System.IO.File]::WriteAllText((Join-Path $out 'list.js'), 'fbModSounds([' + ($got -join ',') + ']);')
Write-Host ("Done: {0} sounds, {1:N1} MB" -f $got.Count, ($total / 1MB))
Write-Host 'Refresh Force Battles 2 to hear them.'
