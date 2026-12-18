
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
import VerifyOTP from '../pages/auth/VerifyOTP';
import ForgotPassword from '../pages/auth/ForgotPassword';
import RegisterOrganisation from '../pages/auth/RegisterOrganisation';
import WorkspaceSelection from '../pages/auth/WorkspaceSelection';

// Volunteer Pages
import VolunteerDashboard from '../pages/volunteer/Dashboard';
import FindTasks from '../pages/volunteer/FindTasks';
import TaskDetails from '../pages/volunteer/TaskDetails';
import MyAssignments from '../pages/volunteer/MyAssignments';
import DeliveryProof from '../pages/volunteer/DeliveryProof';
import VolunteerProfile from '../pages/volunteer/Profile';

// Shelter Pages
import ShelterDashboard from '../pages/shelter/Dashboard';
import ShelterInventory from '../pages/shelter/Inventory';
import SupplyRequests from '../pages/shelter/SupplyRequests';
import BulkDeliveries from '../pages/shelter/BulkDeliveries';
import ConfirmReceipt from '../pages/shelter/ConfirmReceipt';
import Distribution from '../pages/shelter/Distribution';
import VolunteerManagement from '../pages/shelter/VolunteerManagement';
import DeliveryProofs from '../pages/shelter/DeliveryProofs';

// Collection Centre Pages
import CollectionDashboard from '../pages/collection/Dashboard';
import CollectionInventory from '../pages/collection/Inventory';
import DonationIntake from '../pages/collection/DonationIntake';
import ShelterRequests from '../pages/collection/ShelterRequests';
import AllocateSupplies from '../pages/collection/AllocateSupplies';
import Dispatches from '../pages/collection/Dispatches';

// Super Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import OrganisationVerification from '../pages/admin/OrganisationVerification';
import OrganisationManagement from '../pages/admin/OrganisationManagement';
import UserManagement from '../pages/admin/UserManagement';
import Discrepancies from '../pages/admin/Discrepancies';
import DeliveryProofReview from '../pages/admin/DeliveryProofReview';
import AuditLogs from '../pages/admin/AuditLogs';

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
          <Route path="verify-otp" element={<VerifyOTP />} />
          <Route path="workspaces" element={<WorkspaceSelection />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="register-organisation" element={<RegisterOrganisation />} />
        </Route>

        {/* Volunteer Routes - Protected */}
        <Route
          path="/volunteer"
          element={
            <ProtectedRoute>
              <DashboardLayout role="volunteer" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<VolunteerDashboard />} />
          <Route path="tasks" element={<FindTasks />} />
          <Route path="tasks/:taskId" element={<TaskDetails />} />
          <Route path="assignments" element={<MyAssignments />} />
          <Route path="proof" element={<DeliveryProof />} />
          <Route path="proof/:assignmentId" element={<DeliveryProof />} />
          <Route path="profile" element={<VolunteerProfile />} />
        </Route>

        {/* Shelter Routes - Protected */}
        <Route
          path="/shelter"
          element={
            <ProtectedRoute>
              <DashboardLayout role="shelter" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ShelterDashboard />} />
          <Route path="inventory" element={<ShelterInventory />} />
          <Route path="requests" element={<SupplyRequests />} />
          <Route path="deliveries" element={<BulkDeliveries />} />
          <Route path="confirm-receipt" element={<ConfirmReceipt />} />
          <Route path="confirm-receipt/:deliveryId" element={<ConfirmReceipt />} />
          <Route path="distribution" element={<Distribution />} />
          <Route path="volunteers" element={<VolunteerManagement />} />
          <Route path="proofs" element={<DeliveryProofs />} />
        </Route>

        {/* Collection Centre Routes - Protected */}
        <Route
          path="/collection"
          element={
            <ProtectedRoute>
              <DashboardLayout role="collection" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CollectionDashboard />} />
          <Route path="inventory" element={<CollectionInventory />} />
          <Route path="donations" element={<DonationIntake />} />
          <Route path="requests" element={<ShelterRequests />} />
          <Route path="allocation" element={<AllocateSupplies />} />
          <Route path="allocation/:requestId" element={<AllocateSupplies />} />
          <Route path="dispatches" element={<Dispatches />} />
        </Route>

        {/* Super Admin Routes - Protected */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <DashboardLayout role="admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="verification" element={<OrganisationVerification />} />
          <Route path="verification/:orgId" element={<OrganisationVerification />} />
          <Route path="organisations" element={<OrganisationManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="discrepancies" element={<Discrepancies />} />
          <Route path="delivery-proof-review" element={<DeliveryProofReview />} />
          <Route path="audit-logs" element={<AuditLogs />} />
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
