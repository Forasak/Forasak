param(
    [string]$BaseUrl = 'https://localhost:7158'
)

$ErrorActionPreference = 'Stop'
$base = $BaseUrl.TrimEnd('/')
$skipCertificateCheck = $base.StartsWith('https://', [StringComparison]::OrdinalIgnoreCase)
$requestOptions = @{}
if ($skipCertificateCheck) { $requestOptions.SkipCertificateCheck = $true }

$health = Invoke-WebRequest -Uri "$base/healthz" @requestOptions
$config = Invoke-WebRequest -Uri "$base/api/v1/site-config" @requestOptions
$unauthorized = 0
try {
    Invoke-WebRequest -Uri "$base/api/v1/admin/summary" @requestOptions | Out-Null
}
catch {
    $unauthorized = $_.Exception.Response.StatusCode.value__
}

if ($health.StatusCode -ne 200 -or $config.StatusCode -ne 200 -or $unauthorized -ne 401) {
    throw "Live API smoke failed: health=$($health.StatusCode), config=$($config.StatusCode), anonymousAdmin=$unauthorized"
}

Write-Host "Live API smoke passed: health=200, config=200, anonymous admin=401 ($base)"
