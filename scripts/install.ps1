# Copy every skill in this repository into the personal skills folder, so it can be called in any project.
# Run again after pulling to update. An existing copy of the same skill is replaced; other skills are untouched.
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $PSScriptRoot
$dest = if ($env:CLAUDE_SKILLS_DIR) { $env:CLAUDE_SKILLS_DIR } else { Join-Path $HOME '.claude\skills' }
New-Item -ItemType Directory -Force $dest | Out-Null
Get-ChildItem (Join-Path $here 'skills') -Directory | ForEach-Object {
  $target = Join-Path $dest $_.Name
  if (Test-Path $target) { Remove-Item -Recurse -Force $target -Confirm:$false }
  Copy-Item -Recurse $_.FullName $target
  Write-Output "installed $($_.Name)"
}
Write-Output "Skills are in $dest. Start a new Claude Code session to use them."
