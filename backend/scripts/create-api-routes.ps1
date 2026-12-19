$ErrorActionPreference = 'Stop'
$Region = 'ap-south-1'
$ApiId = '0ktr31biv2'
$AuthorizerId = '84wocp'
$IntegrationId = 'iuv0mq8'

$Routes = @(
  'GET /api/v1/workspaces',
  'POST /api/v1/organisations',
  'GET /api/v1/inventory',
  'POST /api/v1/inventory',
  'PATCH /api/v1/inventory/adjust',
  'POST /api/v1/requests',
  'GET /api/v1/requests',
  'POST /api/v1/allocations',
  'GET /api/v1/deliveries',
  'POST /api/v1/deliveries/dispatch',
  'POST /api/v1/deliveries/receipt',
  'POST /api/v1/tasks',
  'GET /api/v1/tasks',
  'POST /api/v1/tasks/claim',
  'GET /api/v1/assignments',
  'PATCH /api/v1/assignments/status',
  'GET /api/v1/proofs',
  'PATCH /api/v1/proofs/review',
  'POST /api/v1/proofs/upload-url',
  'POST /api/v1/proofs',
  'PATCH /api/v1/admin/organisations/verify',
  'GET /api/v1/admin/organisations',
  'GET /api/v1/admin/audit-logs',
  'GET /api/v1/admin/proofs',
  'PATCH /api/v1/admin/proofs/review'
)

$Existing = aws apigatewayv2 get-routes --api-id $ApiId --region $Region | ConvertFrom-Json
$ExistingKeys = @($Existing.Items | ForEach-Object { $_.RouteKey })
foreach ($Route in $Routes) {
  if ($ExistingKeys -contains $Route) {
    Write-Host "Already exists: $Route" -ForegroundColor DarkGray
    continue
  }
  Write-Host "Creating: $Route"
  aws apigatewayv2 create-route --api-id $ApiId --region $Region --route-key $Route --authorization-type JWT --authorizer-id $AuthorizerId --target "integrations/$IntegrationId" | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Failed to create route: $Route" }
}
Write-Host 'API routes are configured. The $default stage has auto-deploy enabled.' -ForegroundColor Green
