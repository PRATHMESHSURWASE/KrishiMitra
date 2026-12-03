import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoadingSkeleton } from './components/Common';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/AuthPages';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CropRecommendationPage } from './pages/CropRecommendationPage';
import { SoilFertilizerPage } from './pages/SoilFertilizerPage';
import { CropDiseasePage } from './pages/CropDiseasePage';
import { MandiPricesPage } from './pages/MandiPricesPage';
import { ProfitOptimizerPage } from './pages/ProfitOptimizerPage';
import { WeatherPage } from './pages/WeatherPage';
import { LandIntelligencePage } from './pages/LandIntelligencePage';
import { AssistantPage } from './pages/AssistantPage';
import { SchemesPage } from './pages/SchemesPage';
import { CalendarPage } from './pages/CalendarPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { CommunityPage } from './pages/CommunityPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProfilePage } from './pages/ProfilePage';

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function ProtectedBare({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedBare>
                <OnboardingPage />
              </ProtectedBare>
            }
          />
          <Route path="/dashboard" element={<ProtectedShell><DashboardPage /></ProtectedShell>} />
          <Route path="/crops" element={<ProtectedShell><CropRecommendationPage /></ProtectedShell>} />
          <Route path="/soil" element={<ProtectedShell><SoilFertilizerPage /></ProtectedShell>} />
          <Route path="/disease" element={<ProtectedShell><CropDiseasePage /></ProtectedShell>} />
          <Route path="/mandi" element={<ProtectedShell><MandiPricesPage /></ProtectedShell>} />
          <Route path="/profit-optimizer" element={<ProtectedShell><ProfitOptimizerPage /></ProtectedShell>} />
          <Route path="/weather" element={<ProtectedShell><WeatherPage /></ProtectedShell>} />
          <Route path="/land-intelligence" element={<ProtectedShell><LandIntelligencePage /></ProtectedShell>} />
          <Route path="/assistant" element={<ProtectedShell><AssistantPage /></ProtectedShell>} />
          <Route path="/schemes" element={<ProtectedShell><SchemesPage /></ProtectedShell>} />
          <Route path="/calendar" element={<ProtectedShell><CalendarPage /></ProtectedShell>} />
          <Route path="/expenses" element={<ProtectedShell><ExpensesPage /></ProtectedShell>} />
          <Route path="/community" element={<ProtectedShell><CommunityPage /></ProtectedShell>} />
          <Route path="/services" element={<ProtectedShell><ServicesPage /></ProtectedShell>} />
          <Route path="/profile" element={<ProtectedShell><ProfilePage /></ProtectedShell>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
