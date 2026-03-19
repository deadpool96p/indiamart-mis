import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { SettingsPage } from './pages/Settings';
import { ProfilePage } from './pages/Profile';

import AboutPage from './pages/About';
import CalendarView from './pages/Calendar';
import CommunicationsView from './pages/Communications';

import { Operational, Tactical, Strategic, Sales, Marketing, SupplierDash, Support as SupportDash, Financial as FinancialDash, ITPlatform as OperationsDash, DSSForecast, EISSummary, SupplierAnalytics, BuyerInsights, RevenueAssurance } from './pages/Dashboards';
import { LeadsPage, SuppliersPage, SubscriptionsPage, ExpensesPage, StandardTicketsPage } from './pages/DataPages';
import { UsersPage } from './pages/Users';

const DashboardHome = () => <Operational />;

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/operational" element={<Operational />} />
          <Route path="/tactical" element={<Tactical />} />
          <Route path="/strategic" element={<Strategic />} />
          
          <Route path="/sales" element={<Sales />} />
          <Route path="/marketing" element={<Marketing />} />
          <Route path="/supplier" element={<SupplierDash />} />
          <Route path="/support" element={<SupportDash />} />
          <Route path="/financial" element={<FinancialDash />} />
          <Route path="/operations" element={<OperationsDash />} />
          
          <Route path="/dss" element={<DSSForecast />} />
          <Route path="/eis" element={<EISSummary />} />

          {/* Core Analytics Phase 6 */}
          <Route path="/analytics/supplier" element={<SupplierAnalytics />} />
          <Route path="/analytics/buyer" element={<BuyerInsights />} />
          <Route path="/analytics/revenue" element={<RevenueAssurance />} />

          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/suppliers-list" element={<SuppliersPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/tickets" element={<StandardTicketsPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          
          {/* New Advanced Features */}
          <Route path="/calendar" element={<CalendarView />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/communications" element={
            <ProtectedRoute allowedRoles={['admin', 'manager', 'it_support']}>
              <CommunicationsView />
            </ProtectedRoute>
          } />
          
          {/* User & Settings */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UsersPage />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
