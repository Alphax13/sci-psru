#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $ProjectRoot
try {
    npm run deploy:zip
    if ($LASTEXITCODE -ne 0) { throw 'Deployment build/tests/package failed' }
    Write-Host 'Ready: deploy/science-psru and dist/sci-website-v2.zip'
    Write-Host 'Read README-UPLOAD.txt before extracting files on cPanel.'
} finally { Pop-Location }
