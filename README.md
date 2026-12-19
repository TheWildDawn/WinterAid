# WinterAid — Hackathon MVP

WinterAid coordinates winter-relief supplies across collection centres, shelters and last-mile volunteers.

## Existing AWS resources reused

* Cognito User Pool: `ap-south-1\_NUIwO0AED`
* Cognito App Client: `60j2evcma0hal91cdv5lublnft`
* API Gateway HTTP API: `0ktr31biv2` (`$default`, auto-deploy)
* Lambda: `winteraid-health` (Node.js 22)
* DynamoDB: the existing 12 operational tables plus `WinterAid-AuditLogs-v2`
* Private S3 bucket: `winteraid-private-storage-2026-703354832913-ap-south-1-an`

No new table or AWS service is required. Do **not** run the old SAM deployment template; it attempts to create a separate Lambda and was not the deployed architecture.

## Frontend local setup

1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. In PowerShell:

```powershell
cd .\\frontend
npm install
npm run build
npm run dev
```

Open `http://localhost:5173`. The Cognito callback and logout URLs are already configured for that origin.

## Backend deployment (existing Lambda only)

The deployed function now uses `@aws-sdk/lib-dynamodb` and the S3 presigner, so the dependencies must be packaged with the Lambda code.

```powershell
cd .\\backend\\scripts
.\\deploy-lambda.ps1
```

The script updates only the existing `winteraid-health` Lambda. It does not create a function, table, role or stack.

Then add the authenticated API Gateway routes to the existing integration:

```powershell
.\\create-api-routes.ps1
```

Existing route IDs/configuration are reused: API `0ktr31biv2`, JWT authorizer `84wocp`, integration `iuv0mq8`. `/health` remains public; application routes require Cognito JWT authentication.

## Lambda execution-role permissions — important

The existing Lambda role previously had access only to `WinterAid-Users`. The expanded API needs the additional DynamoDB and S3 actions listed in `backend/scripts/lambda-role-policy.json`. Add those statements to the existing execution role's inline policy before expecting inventory, requests, deliveries, tasks, audit logs or proof uploads to work. This changes permissions only; it does not create AWS resources. Without it, those endpoints will return server errors with `AccessDeniedException` in CloudWatch.

## Core API routes

|Area|Routes|
|-|-|
|Account|`GET /api/v1/me`, `POST /api/v1/users`, `POST /api/v1/volunteers`, `GET /api/v1/workspaces`|
|Organisations|`POST /api/v1/organisations`, `GET /api/v1/admin/organisations`, `PATCH /api/v1/admin/organisations/verify`|
|Inventory|`GET/POST /api/v1/inventory`, `PATCH /api/v1/inventory/adjust`|
|Shelter requests|`GET/POST /api/v1/requests`|
|Allocation \& bulk delivery|`POST /api/v1/allocations`, `POST /api/v1/deliveries/dispatch`, `POST /api/v1/deliveries/receipt`|
|Volunteer tasks|`GET/POST /api/v1/tasks`, `POST /api/v1/tasks/claim`, `GET /api/v1/assignments`, `PATCH /api/v1/assignments/status`|
|Last-mile proof|`POST /api/v1/proofs/upload-url`, `POST /api/v1/proofs`, `GET /api/v1/proofs`, `PATCH /api/v1/proofs/review`|
|Admin|`GET /api/v1/admin/proofs`, `PATCH /api/v1/admin/proofs/review`, `GET /api/v1/admin/audit-logs`|

## Onboarding and access rules

* One Cognito identity is the personal login. Volunteer and organisation workspaces are attached to that identity.
* \- Volunteer registration is saved with `PENDING\_VERIFICATION`. SMS OTP is not implemented. For the hackathon demo, the backend temporarily allows volunteers with a registered volunteer profile to browse and claim tasks without phone verification. This is a demo-only bypass and must be removed before production. Phone-number uniqueness is not yet guaranteed because it must be enforced as part of the real verification flow.
* Shelter and collection-centre applications are saved as `PENDING\_EMAIL\_VERIFICATION`; the current Cognito pool has not been confirmed to send organisation-email OTP. An admin can verify the organisation only after checking the email outside this MVP. This is not automated email verification.
* Admin accounts are manually provisioned. The public app has no admin self-registration. Admin API access checks Cognito group or custom-role claims (`ADMIN`, `SUPER\_ADMIN`, `VERIFICATION\_ADMIN`, `OPERATIONS\_ADMIN`, `AUDIT\_ADMIN`) and restricts selected operations by level.
* Shelter/collection operations require a verified organisation and an active membership.

## Safety and MVP limitations (read before demo)

* Authentication, profile, volunteer onboarding, organisation application, inventory, shelter requests, allocations, dispatch/receipt, volunteer task/assignment/proof and organisation/proof/audit admin routes are connected to the API service layer. Dashboard summary cards and the donations, volunteer-management, admin-user and discrepancy screens remain prototype/placeholder views; do not present their sample metrics as live database data.
* No real SMS OTP flow is implemented. Do not claim volunteer phone verification is complete.
* Organisation email verification is a manual-review placeholder, not an automated email OTP flow.
* Volunteer task claiming is conditional and enforces the volunteer's configured kg capacity, but this MVP assigns one volunteer to one task; it does not split a large task across multiple volunteers.
* The proof upload uses a short-lived presigned S3 PUT URL. GPS coordinates are submitted by the client and are not tamper-proof; GPS spoof detection and server-side image inspection are future work. Do not upload beneficiary faces or sensitive personal information.
* The proof review endpoint and append-only audit table are included. Some cross-record workflows need additional concurrency testing under load before production use.
* Do not expose the S3 bucket publicly or put AWS credentials in frontend code.

## Tomorrow's validation order

1. `npm run build` in `frontend`.
2. Verify `GET /health`.
3. Sign in with the already-created Cognito account; confirm `/api/v1/me` returns the existing volunteer profile.
4. Confirm `/volunteer/dashboard` and `/volunteer/profile` load and other roles are denied.

5. Test organisation application, admin verification, inventory, request, allocation, dispatch, receipt, task and proof endpoints using test organisations/users.
6. Check CloudWatch logs after each failed API request. Never paste access tokens, refresh tokens, auth codes or AWS secrets into chat.

This is a hackathon MVP codebase, not a production-certified relief-management system. Test with non-sensitive dummy data first.

