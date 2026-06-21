import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.js';
import { useAuth } from './hooks/useAuth.js';
import { useSocket } from './hooks/useSocket.js';
import { Sidebar } from './components/layout/Sidebar.js';
import { Header } from './components/layout/Header.js';
import { ROOMS } from '@instant_foodiev1/shared';

// Pages
import { LoginPage } from './pages/LoginPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { LiveOrdersPage } from './pages/LiveOrdersPage.js';
import { MenuPage } from './pages/MenuPage.js';
import { AnalyticsPage } from './pages/AnalyticsPage.js';
import { ReviewsPage } from './pages/ReviewsPage.js';
import { ProfilePage } from './pages/ProfilePage.js';
import { PayoutsPage } from './pages/PayoutsPage.js';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0b0c10] gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand-primary border-r-transparent border-b-transparent border-l-brand-primary/20" />
        <span className="text-xs font-bold uppercase tracking-widest text-white/30">Loading dashboard...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Main Restaurant Layout
const RestaurantLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const { restaurant } = useAuth();

  // Join the restaurant-specific room for real-time order alerts
  const roomId = restaurant?._id || 'demo';
  const { isConnected } = useSocket([ROOMS.restaurant(roomId)]);

  return (
    <div className="min-h-screen bg-[#0b0c10] flex text-white relative">
      {/* Sidebar Navigation */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main page view */}
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-300 ${
          collapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        <Header
          socketConnected={isConnected}
          onMenuToggle={() => setMobileOpen(!mobileOpen)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />
        <main className="flex-1 flex flex-col overflow-y-auto">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/orders" element={<LiveOrdersPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/payouts" element={<PayoutsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <RestaurantLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
