# Install the Optima CLI from the latest release of this repo.
#
#   irm https://raw.githubusercontent.com/ArtificialAnalysis/optima/main/install-cli.ps1 | iex
#
# Installs to %USERPROFILE%\.local\bin, or to $env:OPTIMA_INSTALL_DIR. Run it again to update.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  $releaseUrl = 'https://github.com/ArtificialAnalysis/optima/releases/latest/download'
  $installDir = if ($env:OPTIMA_INSTALL_DIR) { $env:OPTIMA_INSTALL_DIR } else { Join-Path $HOME '.local\bin' }

  # throw, not exit: exit would close the window that ran irm | iex.
  function Fail($why) { throw "Optima CLI not installed: $why" }

  # Windows on Arm runs the x86_64 build under emulation.
  if (-not [Environment]::Is64BitOperatingSystem) { Fail 'there is no build for 32-bit Windows.' }
  $asset = 'optima-x86_64-pc-windows-gnu.exe'

  $tmp = Join-Path ([IO.Path]::GetTempPath()) ([IO.Path]::GetRandomFileName())
  New-Item -ItemType Directory -Path $tmp | Out-Null
  try {
    $exe = Join-Path $tmp $asset
    $sums = Join-Path $tmp 'SHA256SUMS'
    try { Invoke-WebRequest -UseBasicParsing "$releaseUrl/$asset" -OutFile $exe } catch { Fail "the download of $asset failed." }
    try { Invoke-WebRequest -UseBasicParsing "$releaseUrl/SHA256SUMS" -OutFile $sums } catch { Fail 'the download of SHA256SUMS failed.' }

    $expected = @(Get-Content $sums | ForEach-Object {
        $hash, $name = -split $_
        if ($name -eq $asset) { $hash }
      })
    $actual = (Get-FileHash -Algorithm SHA256 $exe).Hash.ToLowerInvariant()
    if ($expected.Count -eq 0) { Fail "SHA256SUMS has no checksum for $asset." }
    if ($expected.Count -ne 1 -or $actual -ne $expected[0]) { Fail "$asset does not match its checksum in SHA256SUMS." }

    try { $version = & $exe --version } catch { $version = $null }
    if ($LASTEXITCODE -ne 0 -or -not $version) { Fail "$asset does not run on this computer." }

    try { New-Item -ItemType Directory -Force -Path $installDir | Out-Null } catch { Fail "cannot write to $installDir." }
    $target = Join-Path $installDir 'optima.exe'
    $new = Join-Path $installDir '.optima.new.exe'
    $old = Join-Path $installDir ".optima.old-$PID.exe"
    Get-ChildItem -Force -Path $installDir -Filter '.optima.old-*.exe' | Remove-Item -Force -ErrorAction SilentlyContinue
    try {
      Copy-Item $exe $new -Force
      # Windows can rename a running optima.exe, but not overwrite or delete it.
      if (Test-Path $target) { Move-Item $target $old }
      Move-Item $new $target
    } catch {
      if ((Test-Path $old) -and -not (Test-Path $target)) { Move-Item $old $target -ErrorAction SilentlyContinue }
      Fail "cannot write to $installDir."
    }
    Remove-Item $old -Force -ErrorAction SilentlyContinue
  } finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }

  Write-Host "Installed $version to $target"
  $login = 'optima login'
  $onPath = ($env:Path -split ';' | ForEach-Object { $_.TrimEnd('\') }) -contains $installDir.TrimEnd('\')
  if (-not $onPath) {
    $login = "& '$($target.Replace("'", "''"))' login"
    $quoted = $installDir.Replace("'", "''")
    Write-Host ''
    Write-Host "$installDir is not on your PATH. To add it, run this, then open a new terminal:"
    Write-Host "  [Environment]::SetEnvironmentVariable('Path', '$quoted;' + [Environment]::GetEnvironmentVariable('Path', 'User'), 'User')"
  }
  Write-Host ''
  Write-Host "Then sign in: $login"
}
