$ErrorActionPreference = "Stop"

$dataDir = Join-Path $env:USERPROFILE "Documents\Codex\success-laundry-postgres"
$pgCtlExe = Join-Path $env:ProgramFiles "PostgreSQL\17\bin\pg_ctl.exe"

if (-not (Test-Path -LiteralPath $dataDir)) {
  throw "The local Success Laundry database folder was not found: $dataDir"
}

if (-not (Test-Path -LiteralPath $pgCtlExe)) {
  throw "PostgreSQL 17 was not found at: $pgCtlExe"
}

& $pgCtlExe -D $dataDir -m fast -w stop
if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL could not be stopped. It may already be stopped."
}

Write-Host "Success Laundry PostgreSQL has stopped."
