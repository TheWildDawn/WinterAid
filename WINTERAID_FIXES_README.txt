WINTERAID FRONTEND CORRECTION PACKAGE

Apply:
1. Stop Vite with Ctrl+C.
2. Back up your current frontend/src folder.
3. Extract this ZIP into your project root:
   C:\Users\sayan\Desktop\WinterAid
   Merge folders and replace files when prompted.
4. In PowerShell:
   cd C:\Users\sayan\Desktop\WinterAid\frontend
   npm run build
5. If build succeeds:
   npm run dev
6. Sign in using the same Cognito account that already has the volunteer record.
7. Open /auth/workspaces. Your existing Volunteer Dashboard should be listed.
8. Open Volunteer Dashboard, then Profile. Values should be loaded from /api/v1/me.

Files replaced:
- frontend/src/context/AuthContext.jsx
- frontend/src/components/auth/ProtectedRoute.jsx
- frontend/src/pages/auth/RegisterVolunteer.jsx
- frontend/src/pages/auth/WorkspaceSelection.jsx
- frontend/src/pages/auth/SignIn.jsx
- frontend/src/pages/volunteer/Profile.jsx
- frontend/src/pages/volunteer/Dashboard.jsx
- frontend/src/components/navigation/Navbar.jsx
- frontend/src/routes/AppRoutes.jsx

Important:
- This package changes frontend code only. No AWS resources, database records, or Lambda code are changed.
- The existing backend /api/v1/me returns volunteerProfile, but it does not yet return organisation memberships or admin roles. Shelter, Collection Centre, and Admin routes will therefore be denied until their backend membership/role data is implemented.
- Phone OTP is not implemented. Pending volunteers can view their dashboard/profile, but task, assignment, and delivery-proof routes are blocked until phone verification.
- Frontend guards are not a substitute for backend authorization. Every operational API must enforce permissions server-side.
- The package does not include .env.local, credentials, node_modules, or build output.
