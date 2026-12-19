# Sends a harmless authenticated GET request to list Supabase Storage buckets.
# This counts as project activity and helps prevent a free-tier project
# from being paused for inactivity. It does not read or modify stored data.
# Credentials are read at runtime from the gitignored .env.local file.

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $repoRoot '.env.local'

if (-not (Test-Path -LiteralPath $envFile)) {
    Write-Error '.env.local was not found.'
}

function Get-EnvValue([string]$Name) {
    foreach ($line in Get-Content -LiteralPath $envFile) {
        if ($line -match ('^\s*' + [regex]::Escape($Name) + '\s*=\s*(.*)\s*$')) {
            return $Matches[1].Trim().Trim('"').Trim("'")
        }
    }
    return $null
}

$url = Get-EnvValue 'VITE_SUPABASE_URL'
$anonKey = Get-EnvValue 'VITE_SUPABASE_ANON_KEY'

if ([string]::IsNullOrWhiteSpace($url) -or [string]::IsNullOrWhiteSpace($anonKey)) {
    Write-Error 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing from .env.local.'
}

$uri = $url.TrimEnd('/') + '/storage/v1/bucket'
$headers = @{
    apikey = $anonKey
    Authorization = "Bearer $anonKey"
}

$response = Invoke-WebRequest -Uri $uri -Headers $headers -Method Get -UseBasicParsing -TimeoutSec 30
Write-Output "Supabase keep-alive ping succeeded with HTTP $($response.StatusCode)."
