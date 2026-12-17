import {
  LayoutDashboard, Package, ClipboardList, Truck, Users,
  CheckSquare, ShieldAlert, FileText, MapPin, History, User
} from 'lucide-react';

export const SIDEBAR_NAV = {
  volunteer: [
    { label: 'Dashboard', path: '/volunteer/dashboard', icon: LayoutDashboard },
    { label: 'Find Tasks', path: '/volunteer/tasks', icon: MapPin },
    { label: 'My Assignments', path: '/volunteer/assignments', icon: Truck },
    { label: 'Delivery Proof', path: '/volunteer/proof', icon: CheckSquare },
    { label: 'Profile', path: '/volunteer/profile', icon: User },
  ],
  shelter: [
    { label: 'Dashboard', path: '/shelter/dashboard', icon: LayoutDashboard },
    { label: 'Inventory', path: '/shelter/inventory', icon: Package },
    { label: 'Supply Requests', path: '/shelter/requests', icon: ClipboardList },
    { label: 'Bulk Deliveries', path: '/shelter/deliveries', icon: Truck },
    { label: 'Distribution', path: '/shelter/distribution', icon: MapPin },
    { label: 'Volunteers', path: '/shelter/volunteers', icon: Users },
    { label: 'Delivery Proofs', path: '/shelter/proofs', icon: CheckSquare },
  ],
  collection: [
    { label: 'Dashboard', path: '/collection/dashboard', icon: LayoutDashboard },
    { label: 'Inventory', path: '/collection/inventory', icon: Package },
    { label: 'Donation Intake', path: '/collection/donations', icon: ClipboardList },
    { label: 'Incoming Requests', path: '/collection/requests', icon: FileText },
    { label: 'Dispatches', path: '/collection/dispatches', icon: Truck },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Verification Queue', path: '/admin/verification', icon: CheckSquare },
    { label: 'Organisations', path: '/admin/organisations', icon: Package },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Discrepancies', path: '/admin/discrepancies', icon: ShieldAlert },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: History },
  ],
};