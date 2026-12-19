$ErrorActionPreference = 'Stop'
$Region = 'ap-south-1'
$FunctionName = 'winteraid-health'
$FunctionDir = Join-Path $PSScriptRoot '..\winteraid-sam\health-lambda-update'
$FunctionDir = (Resolve-Path $FunctionDir).Path
$ZipPath = Join-Path $FunctionDir 'function-deploy.zip'

Push-Location $FunctionDir
try {
  npm install --omit=dev
  if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
  if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
  Compress-Archive -Path '.\index.mjs', '.\package.json', '.\package-lock.json', '.\node_modules' -DestinationPath $ZipPath -Force
  aws lambda update-function-code --function-name $FunctionName --zip-file "fileb://$ZipPath" --region $Region
  if ($LASTEXITCODE -ne 0) { throw 'Lambda code update failed.' }
  aws lambda wait function-updated --function-name $FunctionName --region $Region
  Write-Host 'Lambda code updated.' -ForegroundColor Green
} finally { Pop-Location }
