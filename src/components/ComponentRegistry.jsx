import { lazy, Suspense } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PERMISSIONS } from '../constants';

/**
 * Component Registry
 * Manages component loading and access control
 */

// Lazy load components for better performance
const Dashboard = lazy(() => import('../components/dashboard/Dashboard'));
const UserManagement = lazy(() => import('../components/admin/UserManagement'));
const CardManagement = lazy(() => import('../components/admin/CardManagement'));
const SessionManagement = lazy(() => import('../components/admin/SessionManagement'));
const ZoneManagement = lazy(() => import('../components/admin/ZoneManagement'));
const PaymentManagement = lazy(() => import('../components/admin/PaymentManagement'));
const Reports = lazy(() => import('../components/admin/Reports'));
const SystemSettings = lazy(() => import('../components/admin/SystemSettings'));

// Professional scanner components
const VehicleScanner = lazy(() => import('../components/scanner/VehicleScanner'));
const CameraManagement = lazy(() => import('../components/scanner/CameraManagement'));
const ScannerReports = lazy(() => import('../components/scanner/ScannerReports'));

/**
 * Loading component
 */
const LoadingComponent = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

/**
 * Access Denied component
 */
const AccessDenied = () => (
  <div className="flex items-center justify-center h-64">
    <div className="text-center">
      <div className="text-6xl mb-4">🚫</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">دسترسی محدود</h2>
      <p className="text-gray-600">شما مجوز دسترسی به این بخش را ندارید.</p>
    </div>
  </div>
);

/**
 * Component Registry
 * Maps component names to their actual components with access control
 */
const COMPONENT_REGISTRY = {
  Dashboard: {
    component: Dashboard,
    permissions: [],
    title: 'داشبورد',
    icon: 'dashboard'
  },
  UserManagement: {
    component: UserManagement,
    permissions: [PERMISSIONS.VIEW_USERS],
    title: 'مدیریت کاربران',
    icon: 'users'
  },
  CardManagement: {
    component: CardManagement,
    permissions: [PERMISSIONS.VIEW_CARDS],
    title: 'مدیریت پارکینگ',
    icon: 'parking'
  },
  SessionManagement: {
    component: SessionManagement,
    permissions: [PERMISSIONS.VIEW_SESSIONS],
    title: 'مدیریت کتکوری موتر ها',
    icon: 'category'
  },
  ZoneManagement: {
    component: ZoneManagement,
    permissions: [PERMISSIONS.VIEW_ZONES],
    title: 'مدیریت نرخ کتکوری ها',
    icon: 'rates'
  },
  PaymentManagement: {
    component: PaymentManagement,
    permissions: [PERMISSIONS.VIEW_PAYMENTS],
    title: 'عواید',
    icon: 'revenue'
  },
  Reports: {
    component: Reports,
    permissions: [PERMISSIONS.VIEW_REPORTS],
    title: 'گزارشات',
    icon: 'reports'
  },
  SystemSettings: {
    component: SystemSettings,
    permissions: [PERMISSIONS.MANAGE_SYSTEM],
    title: 'تنظیمات',
    icon: 'settings'
  },
  // Professional scanner components
  VehicleScanner: {
    component: VehicleScanner,
    permissions: [PERMISSIONS.VIEW_CAR_SCANNER],
    title: 'اسکنر موتر',
    icon: 'camera'
  },
  CameraManagement: {
    component: CameraManagement,
    permissions: [PERMISSIONS.CONTROL_CAMERA_1, PERMISSIONS.CONTROL_CAMERA_2],
    title: 'کنترل کمره',
    icon: 'camera-control'
  },
  ScannerReports: {
    component: ScannerReports,
    permissions: [PERMISSIONS.VIEW_REPORTS],
    title: 'گزارشات',
    icon: 'reports'
  }
};

/**
 * Component Renderer
 * Renders components with access control and error boundaries
 */
export const ComponentRenderer = ({ componentName }) => {
  const { user, hasPermission } = useAuth();
  
  // Get component info from registry
  const componentInfo = COMPONENT_REGISTRY[componentName];
  
  if (!componentInfo) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-6xl mb-4">❓</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">کامپوننت یافت نشد</h2>
          <p className="text-gray-600">کامپوننت "{componentName}" وجود ندارد.</p>
        </div>
      </div>
    );
  }

  // Check permissions
  const hasAccess = componentInfo.permissions.length === 0 || 
    componentInfo.permissions.some(permission => hasPermission(permission));

  if (!hasAccess) {
    return <AccessDenied />;
  }

  const Component = componentInfo.component;

  return (
    <Suspense fallback={<LoadingComponent />}>
      <Component />
    </Suspense>
  );
};

/**
 * Get component info
 * @param {string} componentName - Name of the component
 * @returns {Object} Component information
 */
export const getComponentInfo = (componentName) => {
  return COMPONENT_REGISTRY[componentName] || null;
};

/**
 * Get all available components for a user
 * @param {Object} user - User object
 * @param {Function} hasPermission - Permission check function
 * @returns {Array} Available components
 */
export const getAvailableComponents = (user, hasPermission) => {
  if (!user) return [];

  return Object.entries(COMPONENT_REGISTRY)
    .filter(([_, componentInfo]) => {
      return componentInfo.permissions.length === 0 || 
        componentInfo.permissions.some(permission => hasPermission(permission));
    })
    .map(([componentName, componentInfo]) => ({
      name: componentName,
      title: componentInfo.title,
      icon: componentInfo.icon,
      permissions: componentInfo.permissions
    }));
};

export default ComponentRenderer; 