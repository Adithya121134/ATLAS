import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EmployeeProvider, useEmployee } from './context/EmployeeContext';
import { ValidationProvider } from './context/ValidationContext';
import { HRProvider } from './context/HRContext';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './components/auth/LoginPage';
import { SignUpPage } from './components/auth/SignUpPage';

// Employee Views
import { EmployeeDashboardView } from './components/dashboard/EmployeeDashboardView';
import { EmployeeProfileForm } from './components/profile/EmployeeProfileForm';
import { SkillProfileView } from './components/skills/SkillProfileView';
import { EvidenceTimelineView } from './components/validation/EvidenceTimelineView';
import { ValidationLabView } from './components/validation/ValidationLabView';
import { InterviewRoomView } from './components/validation/InterviewRoomView';
import { RoleOpportunitiesView } from './components/opportunities/RoleOpportunitiesView';
import { RoleOpportunityDetailView } from './components/opportunities/RoleOpportunityDetailView';
import { CareerRoadmapView } from './components/roadmap/CareerRoadmapView';

// HR Views
import { HRDashboardView } from './components/hr/dashboard/HRDashboardView';
import { TalentDirectoryView } from './components/hr/talent/TalentDirectoryView';
import { EmployeeTalentDetailView } from './components/hr/talent/EmployeeTalentDetailView';
import { RolesManagementView } from './components/hr/roles/RolesManagementView';
import { CreateRoleView } from './components/hr/roles/CreateRoleView';
import { RoleDetailView } from './components/hr/roles/RoleDetailView';
import { TalentSearchView } from './components/hr/search/TalentSearchView';
import { TalentRadarView } from './components/hr/radar/TalentRadarView';
import { ScenarioSimulatorView } from './components/hr/simulator/ScenarioSimulatorView';

// Common Components
import { NotificationToast } from './components/common/NotificationToast';
import { AnalysisModal } from './components/common/AnalysisModal';
import { MobileInterviewCompanion } from './components/MobileInterviewCompanion';
import { Loader2 } from 'lucide-react';

function TalentPlatformContent() {
  const { currentRoute, navigate } = useEmployee();
  const { isAuthenticated, status, intendedDestination, setIntendedDestination, activeWorkspace } = useAuth();

  useEffect(() => {
    if (status === 'loading') return;

    if (!isAuthenticated) {
      if (currentRoute !== '/login' && currentRoute !== '/signup') {
        if (currentRoute.startsWith('/employee') || currentRoute.startsWith('/hr')) {
          setIntendedDestination(currentRoute);
        }
        navigate('/login');
      }
    } else {
      if (currentRoute === '/login' || currentRoute === '/signup') {
        const destination = intendedDestination || (activeWorkspace === 'hr' ? '/hr/dashboard' : '/employee/dashboard');
        setIntendedDestination(null);
        navigate(destination as any);
      }
    }
  }, [isAuthenticated, status, currentRoute, navigate, intendedDestination, setIntendedDestination, activeWorkspace]);

  // Loading session verification
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-zinc-600 font-mono">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-900" />
          <span>Initializing Talent Intelligence Platform...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated routes
  if (!isAuthenticated) {
    if (currentRoute === '/signup') {
      return <SignUpPage />;
    }
    return <LoginPage />;
  }

  // Fallback for transitions
  if (currentRoute === '/login') return <LoginPage />;
  if (currentRoute === '/signup') return <SignUpPage />;

  // Render view depending on route
  const renderCurrentView = () => {
    // Employee Routes
    if (currentRoute === '/employee/dashboard') return <EmployeeDashboardView />;
    if (currentRoute === '/employee/profile') return <EmployeeProfileForm />;
    if (currentRoute === '/employee/skills') return <SkillProfileView />;
    if (currentRoute === '/employee/evidence') return <EvidenceTimelineView />;
    if (currentRoute === '/employee/validation') return <ValidationLabView />;
    if (currentRoute === '/employee/interview') return <InterviewRoomView />;
    if (currentRoute === '/employee/opportunities') return <RoleOpportunitiesView />;
    if (currentRoute.startsWith('/employee/opportunities/')) {
      const parts = currentRoute.split('/');
      const roleId = parts[3] || '';
      return <RoleOpportunityDetailView roleId={roleId} />;
    }
    if (currentRoute.startsWith('/employee/roadmap')) return <CareerRoadmapView />;

    // HR Routes
    if (currentRoute === '/hr/dashboard') return <HRDashboardView />;
    if (currentRoute === '/hr/talent') return <TalentDirectoryView />;
    if (currentRoute.startsWith('/hr/talent/')) return <EmployeeTalentDetailView />;
    if (currentRoute === '/hr/roles') return <RolesManagementView />;
    if (currentRoute === '/hr/roles/create') return <CreateRoleView />;
    if (currentRoute.startsWith('/hr/roles/')) return <RoleDetailView />;
    if (currentRoute.startsWith('/hr/talent-search')) return <TalentSearchView />;
    if (currentRoute === '/hr/talent-radar') return <TalentRadarView />;
    if (currentRoute === '/hr/scenario-simulator') return <ScenarioSimulatorView />;

    // Default fallback based on active workspace
    return activeWorkspace === 'hr' ? <HRDashboardView /> : <EmployeeDashboardView />;
  };

  return (
    <AppLayout>
      {renderCurrentView()}

      {/* Global Modals & Notifications */}
      <AnalysisModal />
      <NotificationToast />
    </AppLayout>
  );
}

export default function App() {
  // Check if this request is from mobile QR companion scan
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const isMobile = params.get('mobileInterview') === '1' || params.get('mobileInterview') === 'true';
    const sessionId = params.get('session');
    const pairToken = params.get('token');

    if (isMobile && sessionId && pairToken) {
      return <MobileInterviewCompanion sessionId={sessionId} pairToken={pairToken} />;
    }
  }

  return (
    <AuthProvider>
      <EmployeeProvider>
        <ValidationProvider>
          <HRProvider>
            <TalentPlatformContent />
          </HRProvider>
        </ValidationProvider>
      </EmployeeProvider>
    </AuthProvider>
  );
}
