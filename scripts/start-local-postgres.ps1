$ErrorActionPreference = "Stop"

$dataDir = Join-Path $env:USERPROFILE "Documents\Codex\success-laundry-postgres"
$postgresExe = Join-Path $env:ProgramFiles "PostgreSQL\17\bin\postgres.exe"
$outputLog = Join-Path $dataDir "postgres-stdout.log"
$errorLog = Join-Path $dataDir "postgres-stderr.log"

if (-not (Test-Path -LiteralPath $dataDir)) {
  throw "The local Success Laundry database folder was not found: $dataDir"
}

if (-not (Test-Path -LiteralPath $postgresExe)) {
  throw "PostgreSQL 17 was not found at: $postgresExe"
}

$client = [Net.Sockets.TcpClient]::new()
try {
  $client.Connect("127.0.0.1", 5433)
  Write-Host "Success Laundry PostgreSQL is already running on port 5433."
  return
} catch {
  $client.Dispose()
}

$process = Start-Process `
  -FilePath $postgresExe `
  -ArgumentList @("-D", $dataDir, "-h", "127.0.0.1", "-p", "5433") `
  -WindowStyle Hidden `
  -PassThru `
  -RedirectStandardOutput $outputLog `
  -RedirectStandardError $errorLog

for ($attempt = 0; $attempt -lt 30; $attempt++) {
  Start-Sleep -Milliseconds 500
  $client = [Net.Sockets.TcpClient]::new()
  try {
    $client.Connect("127.0.0.1", 5433)
    Write-Host "Success Laundry PostgreSQL is running on port 5433."
    return
  } catch {
    $client.Dispose()
  }

  if ($process.HasExited) {
    break
  }
}

$details = if (Test-Path -LiteralPath $errorLog) { Get-Content -LiteralPath $errorLog -Tail 12 } else { "No PostgreSQL startup log was created." }
throw "PostgreSQL did not start. $details"
