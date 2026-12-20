# WinterAid ❄️
### Connecting Collection Centres, Shelters and Volunteers for Winter Relief

WinterAid is an AWS-powered winter-relief coordination platform designed to make the distribution of essential supplies more organised, transparent and efficient.

It connects collection centres that manage available supplies, shelters that request essential resources, and volunteers who can support last-mile delivery.

The goal is simple: **help winter-relief resources reach the people who need them.**

---

## 1. The Problem

During winter, vulnerable communities often need blankets, warm clothing and other essential supplies.

However, relief efforts can face coordination challenges:

- Collection centres may not have a centralised way to manage available inventory.
- Shelters may struggle to communicate their requirements.
- Volunteers and organisations may lack a common system for coordinating deliveries.
- Tracking the movement and receipt of supplies can be difficult.

WinterAid aims to bring these activities together through a single platform.

## 2. Our Solution

WinterAid provides separate workspaces for three main user roles:

### Collection Centres
- Manage available winter-relief inventory.
- Add supplies and update quantities.
- View incoming shelter requests.
- Coordinate supply allocation and dispatch.

### Shelters
- Manage their organisation workspace.
- View available inventory and deliveries.
- Submit requests for essential winter supplies.
- Track the status of their requests.

### Volunteers
- Register for volunteer access.
- Browse available delivery tasks.
- Claim eligible tasks.
- Support last-mile delivery and submit delivery proof.

### Administration
- Manage organisation verification.
- Review submitted delivery proofs.
- Access administrative audit information.
- Support platform operations through role-based permissions.

Some of these workflows are implemented at the API level but are not yet fully validated end to end. See [Current Implementation Status](#8-current-implementation-status).

## 3. AWS Architecture

WinterAid uses existing AWS infrastructure and a serverless backend architecture.

### Architecture Overview

```text
                 USERS
                   |
       +-----------+-----------+
       |           |           |
   Collection    Shelter    Volunteer
    Centre
       |           |           |
       +-----------+-----------+
                   |
             React + Vite
               Frontend
                   |
             Amazon Cognito
             Authentication
                   |
            Amazon API Gateway
                   |
              AWS Lambda
               Node.js 22
                   |
          +--------+--------+
          |                 |
     Amazon DynamoDB    Amazon S3
      Application       File Storage
         Data
```

### AWS Services Used

| AWS Service | Purpose |
|---|---|
| Amazon Cognito | User authentication and identity management |
| Amazon API Gateway | HTTP API and frontend-to-backend communication |
| AWS Lambda | Serverless backend execution using Node.js 22 |
| Amazon DynamoDB | Storage of application and operational data |
| Amazon S3 | Private object and file storage |
| AWS IAM | Permissions and access control for AWS resources |
| Amazon CloudWatch | Lambda monitoring and application troubleshooting |

**AWS Region:** `ap-south-1` (Mumbai)

### Existing AWS Infrastructure

The project reuses existing AWS resources:

- One Amazon Cognito User Pool and App Client.
- One API Gateway HTTP API.
- One Lambda function named `winteraid-health`.
- Twelve operational DynamoDB tables and one audit-log table.
- One private Amazon S3 bucket.

No additional DynamoDB tables or Lambda functions are required for the current architecture.

## 4. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- React Router
- Axios
- Lucide React
- Recharts

### Backend
- Node.js 22
- JavaScript ES Modules
- AWS SDK for JavaScript v3
- DynamoDB Document Client
- Amazon S3 Presigned URLs

### Cloud Infrastructure
- Amazon Cognito
- Amazon API Gateway
- AWS Lambda
- Amazon DynamoDB
- Amazon S3
- AWS IAM
- Amazon CloudWatch

## 5. Application Workflows

The intended WinterAid workflow is:

1. Users authenticate through Amazon Cognito.
2. Users access their respective workspaces.
3. Collection centres manage their winter-relief inventory.
4. Shelters submit requests for essential supplies.
5. Collection centres allocate and dispatch available supplies.
6. Shelters confirm receipt of deliveries.
7. Volunteers claim delivery tasks and submit proof of delivery.
8. Administrative users support organisation verification and proof review.

The current MVP implements the foundation for these workflows. Not every step has been fully validated end to end.

## 6. Getting Started

### Prerequisites

- Node.js (compatible with the project dependencies).
- npm.
- Git.
- A configured AWS environment if connecting to your own backend.

### Clone the Repository

```bash
git clone https://github.com/TheWildDawn/WinterAid.git
cd WinterAid
```

### Frontend Setup

Navigate to the frontend directory:

```powershell
cd frontend
```

Create your local environment file:

```powershell
Copy-Item .env.example .env.local
```

Configure the required frontend environment variables using the example file and your own AWS application configuration.

Install dependencies:

```powershell
npm install
```

Build the frontend:

```powershell
npm run build
```

Start the development server:

```powershell
npm run dev
```

Open the local application:

```text
http://localhost:5173
```

The Cognito callback and logout URLs must be configured for the frontend origin.

**Important:** Never commit `.env.local`, AWS credentials, access tokens, refresh tokens or other secrets to GitHub.

## 7. Backend and API Overview

The backend runs on the existing AWS Lambda function:

`winteraid-health`

It uses Node.js 22 and the AWS SDK for JavaScript v3.

The existing API Gateway HTTP API connects the frontend to the Lambda backend.

### Main API Areas

| Area | API Routes |
|---|---|
| Account | `GET /api/v1/me`, `POST /api/v1/users` |
| Volunteer | `POST /api/v1/volunteers` |
| Workspaces | `GET /api/v1/workspaces` |
| Organisations | `POST /api/v1/organisations` |
| Admin Organisations | `GET /api/v1/admin/organisations`, `PATCH /api/v1/admin/organisations/verify` |
| Inventory | `GET/POST /api/v1/inventory`, `PATCH /api/v1/inventory/adjust` |
| Shelter Requests | `GET/POST /api/v1/requests` |
| Allocations | `POST /api/v1/allocations` |
| Deliveries | `POST /api/v1/deliveries/dispatch`, `POST /api/v1/deliveries/receipt` |
| Volunteer Tasks | `GET/POST /api/v1/tasks`, `POST /api/v1/tasks/claim` |
| Assignments | `GET /api/v1/assignments`, `PATCH /api/v1/assignments/status` |
| Delivery Proof | `POST /api/v1/proofs/upload-url`, `POST /api/v1/proofs`, `GET /api/v1/proofs`, `PATCH /api/v1/proofs/review` |
| Admin Proof Review | `GET /api/v1/admin/proofs`, `PATCH /api/v1/admin/proofs/review` |
| Audit Logs | `GET /api/v1/admin/audit-logs` |

The routes listed above describe the API surface; their presence does not imply that every workflow has passed end-to-end testing.

### Backend Deployment

The current backend is already deployed to the existing `winteraid-health` Lambda function.

The deployment package includes the required AWS SDK dependencies and S3 presigner.

The repository contains deployment scripts for maintaining the existing Lambda and API Gateway configuration. Deployment requires the appropriate AWS IAM permissions.

**Do not use the legacy SAM deployment template to create a separate infrastructure stack.** The deployed MVP uses the existing Lambda and AWS resources.

## 8. Current Implementation Status

### Implemented and Demonstrated

- Cognito-based user authentication.
- Organisation-based workspace selection.
- Volunteer registration flow.
- Shelter and collection-centre application flows.
- Collection-centre inventory management.
- Shelter supply request creation.
- Visibility of shelter requests in the collection-centre workspace.
- API-connected shelter and collection-centre dashboards.
- Existing AWS Lambda backend deployment.

### Partially Implemented / Requires Further Validation

- Allocation-to-dispatch integration: allocation creation is implemented, but the subsequent allocation lookup and dispatch workflow has an unresolved issue.
- Shelter delivery receipt confirmation requires further end-to-end testing.
- Volunteer task claiming, assignment status updates and delivery proof submission require complete end-to-end validation.
- Administrative organisation and proof-review workflows require further testing.
- Some dashboard summary cards and secondary screens still contain prototype or placeholder information rather than live database metrics.

### Known Limitations

**Organisation verification**

Shelter and collection-centre applications are recorded with pending verification status. For the hackathon demonstration, pending organisations are temporarily allowed to use selected operational features through a demo-mode exception.

This is not a production-ready verification policy.

**Volunteer verification**

SMS OTP verification is not implemented. A demo-mode exception allows registered volunteers to access selected task functionality without completing phone verification. Phone-number uniqueness also needs to be enforced through a proper verification process.

**Volunteer task allocation**

The current MVP supports one volunteer per task. Splitting larger delivery tasks across multiple volunteers is future work.

**Delivery proof**

The proof-upload design uses short-lived presigned S3 URLs. GPS coordinates are submitted by the client and are not independently verified. GPS spoof detection and server-side image inspection are future improvements.

**Operational reliability**

Cross-record transaction handling, concurrency behaviour and the complete delivery lifecycle require further testing before production use.

## 9. Future Scope

WinterAid can be extended with:

- Automated SMS and organisation-email verification.
- Complete allocation, dispatch and shelter receipt workflows.
- End-to-end volunteer task management and delivery verification.
- Notifications for requests, allocations and delivery updates.
- Advanced administrative dashboards and role-specific controls.
- Distribution analytics and supply-demand visualisation.
- Multi-volunteer task allocation.
- Stronger delivery-proof validation and GPS spoof detection.
- Improved concurrency handling and operational monitoring.

## 10. AI Tools and Development Assistance

AI-assisted tools used during development:

- **Gemini Hydrogen:** Frontend code generation and development assistance.
- **ChatGPT:** Architecture planning, code review, debugging assistance, backend development guidance and documentation.

The project was developed and integrated by the project team with the assistance of these tools.

## 11. Third-Party Libraries and Credits

WinterAid uses open-source libraries and frameworks, including React, Vite, Axios, React Router, Lucide React, Recharts and the AWS SDK for JavaScript.

Their respective licences and notices should be retained in accordance with their distribution terms. Third-party assets and externally sourced code should be credited where applicable.

## 12. Project Disclaimer

WinterAid is a hackathon MVP developed to demonstrate how cloud technology can support winter-relief coordination.

It is not a production-certified relief-management system. The current implementation has known limitations, and all operational workflows must undergo additional testing before real-world deployment.

The application should be tested with dummy data. Do not upload sensitive beneficiary information or expose private storage resources.

---

## Project Repository

**GitHub:** https://github.com/TheWildDawn/WinterAid

**WinterAid — Because winter relief should reach the right people.**