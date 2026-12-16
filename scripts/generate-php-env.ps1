#Requires -Version 5.1
$ErrorActionPreference='Stop'
$ProjectRoot=Split-Path -Parent $PSScriptRoot
$Target=Join-Path $ProjectRoot 'data/private/sci-api.env'
if(Test-Path -LiteralPath $Target){throw 'Existing private env preserved. Back it up before creating a new key.'}
$PhpBinary=if($env:PHP_BINARY){$env:PHP_BINARY}else{Join-Path $ProjectRoot '.tools/php/php.exe'}
$SecurePassword=Read-Host 'ตั้งรหัสผ่านผู้ดูแลอย่างน้อย 14 ตัวอักษร' -AsSecureString
$Pointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
try{
    $Password=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($Pointer)
    $Start=New-Object Diagnostics.ProcessStartInfo
    $Start.FileName=$PhpBinary
    $Start.Arguments='"'+(Join-Path $ProjectRoot 'scripts/generate-php-secrets.php')+'"'
    $Start.UseShellExecute=$false;$Start.CreateNoWindow=$true;$Start.RedirectStandardInput=$true;$Start.RedirectStandardOutput=$true
    $Process=[Diagnostics.Process]::Start($Start);$Process.StandardInput.Write($Password);$Process.StandardInput.Close()
    $Secrets=$Process.StandardOutput.ReadToEnd()|ConvertFrom-Json;$Process.WaitForExit()
    if($Process.ExitCode -ne 0){throw 'Secret generation failed'}
    $Template=[IO.File]::ReadAllText((Join-Path $ProjectRoot 'backend/.env.example'))
    $Template=$Template.Replace('APP_KEY=','APP_KEY='+$Secrets.APP_KEY).Replace('CMS_ADMIN_PASSWORD_HASH=',"CMS_ADMIN_PASSWORD_HASH='"+$Secrets.CMS_ADMIN_PASSWORD_HASH+"'")
    [IO.Directory]::CreateDirectory((Split-Path -Parent $Target))|Out-Null
    [IO.File]::WriteAllText($Target,$Template,(New-Object Text.UTF8Encoding($false)))
    Write-Host 'Private env saved in data/private/sci-api.env. Set DB credentials there and upload only outside public_html.'
}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Pointer);$Password=$null}
