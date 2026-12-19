
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';

// Public Pages
import Home from '../pages/public/Home';
import About from '../pages/public/About';
import HowItWorks from '../pages/public/HowItWorks';
import Impact from '../pages/public/Impact';

// Authentication Pages
import SignIn from '../pages/auth/SignIn';
import SignUp from '../pages/auth/SignUp';
import ProfileCompletion from '../pages/auth/ProfileCompletion';
import VerifyOTP from '../pages/auth/VerifyOTP';
import ForgotPassword from '../pages/auth/ForgotPassword';
import RegisterOrganisation from '../pages/auth/RegisterOrganisation';
import RegisterVolunteer from '../pages/auth/RegisterVolunteer';
import WorkspaceSelection from '../pages/auth/WorkspaceSelection';
import AdminLogin from '../pages/auth/AdminLogin';
import OperationalPage from '../components/operations/OperationalPage';

// Volunteer Pages
import VolunteerDashboard from '../pages/volunteer/Dashboard';
import VolunteerProfile from '../pages/volunteer/Profile';

// Shelter Pages
import ShelterDashboard from '../pages/shelter/Dashboard';

// Collection Centre Pages
import CollectionDashboard from '../pages/collection/Dashboard';

// Super Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/impact" element={<Impact />} />
        </Route>

        {/* Authentication Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route index element={<Navigate to="sign-in" replace />} />

          <Route path="sign-in" element={<SignIn />} />
          <Route path="sign-up" element={<SignUp />} />
          <Route path="complete-profile" element={<ProfileCompletion />} />
          <Route path="verify-otp" element={<VerifyOTP />} />
          <Route path="workspaces" element={<WorkspaceSelection />} />
          <Route path="forgot-password" element={<ForgotPassword />} />

          {/* Volunteer and Organisation Registration */}
          <Route path="register-volunteer" element={<RegisterVolunteer />} />
          <Route path="register-organisation" element={<RegisterOrganisation />} />
        </Route>

        {/* Volunteer Routes - Protected */}
        <Route
          path="/volunteer"
          element={
            <ProtectedRoute requiredRole="volunteer">
              <DashboardLayout role="volunteer" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<VolunteerDashboard />} />
          <Route path="tasks" element={<ProtectedRoute requiredRole="verified_volunteer"><OperationalPage mode="tasks" /></ProtectedRoute>} />
          <Route path="tasks/:taskId" element={<ProtectedRoute requiredRole="verified_volunteer"><OperationalPage mode="tasks" /></ProtectedRoute>} />
          <Route path="assignments" element={<ProtectedRoute requiredRole="verified_volunteer"><OperationalPage mode="assignments" /></ProtectedRoute>} />
          <Route path="proof" element={<ProtectedRoute requiredRole="verified_volunteer"><OperationalPage mode="proof" /></ProtectedRoute>} />
          <Route path="proof/:assignmentId" element={<ProtectedRoute requiredRole="verified_volunteer"><OperationalPage mode="proof" /></ProtectedRoute>} />
          <Route path="profile" element={<VolunteerProfile />} />
        </Route>

        {/* Shelter Routes - Protected */}
        <Route
          path="/shelter"
          element={
            <ProtectedRoute requiredRole="shelter">
              <DashboardLayout role="shelter" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ShelterDashboard />} />
          <Route path="inventory" element={<OperationalPage mode="shelterInventory" />} />
          <Route path="requests" element={<OperationalPage mode="shelterRequests" />} />
          <Route path="deliveries" element={<OperationalPage mode="deliveries" />} />
          <Route path="confirm-receipt" element={<OperationalPage mode="receipt" />} />
          <Route path="confirm-receipt/:deliveryId" element={<OperationalPage mode="receipt" />} />
          <Route path="distribution" element={<OperationalPage mode="distribution" />} />
          <Route path="volunteers" element={<OperationalPage mode="volunteerManagement" />} />
          <Route path="proofs" element={<OperationalPage mode="shelterProofs" />} />
        </Route>

        {/* Collection Centre Routes - Protected */}
        <Route
          path="/collection"
          element={
            <ProtectedRoute requiredRole="collection">
              <DashboardLayout role="collection" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CollectionDashboard />} />
          <Route path="inventory" element={<OperationalPage mode="collectionInventory" />} />
          <Route path="donations" element={<OperationalPage mode="donations" />} />
          <Route path="requests" element={<OperationalPage mode="collectionRequests" />} />
          <Route path="allocation" element={<OperationalPage mode="allocation" />} />
          <Route path="allocation/:requestId" element={<OperationalPage mode="allocation" />} />
          <Route path="dispatches" element={<OperationalPage mode="dispatches" />} />
        </Route>

        {/* Separate admin sign-in portal; no public admin registration */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Super Admin Routes - Protected */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="verification" element={<OperationalPage mode="organisations" />} />
          <Route path="verification/:orgId" element={<OperationalPage mode="organisations" />} />
          <Route path="organisations" element={<OperationalPage mode="organisations" />} />
          <Route path="users" element={<OperationalPage mode="adminUsers" />} />
          <Route path="discrepancies" element={<OperationalPage mode="discrepancies" />} />
          <Route path="delivery-proof-review" element={<OperationalPage mode="adminProofs" />} />
          <Route path="audit-logs" element={<OperationalPage mode="audit" />} />
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
