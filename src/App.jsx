import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/auth/Login';
import Layout from './components/layout/Layout';
import UserDashboard from './pages/dashboard/UserDashboard';
import { USER_ROLES } from './constants';

/**
 * Protected Route Component
 * Wraps components that require authentication
 */
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/**
 * Dashboard Router Component
 * Routes users to appropriate dashboard based on user_type
 */
const DashboardRouter = () => {
  const { user } = useAuth();

  // Route based on user_type
  if (user?.user_type === 2 || user?.user_type === 3) {
    return <UserDashboard />;
  } else {
    return <Layout />;
  }
};

/**
 * App Routes Component
 * Handles routing with authentication
 */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes - Dynamic Dashboard */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        } 
      />
      
      {/* User Dashboard Route */}
      <Route 
        path="/user-dashboard" 
        element={
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        } 
      />
      
      {/* Admin Dashboard Route */}
      <Route 
        path="/admin-dashboard" 
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        } 
      />
      
      {/* Catch all other routes and redirect to main layout */}
      <Route 
        path="*" 
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

/**
 * Main App Component
 * Uses component-based navigation without address bar changes
 */
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App; 