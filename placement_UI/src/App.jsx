import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { api } from './services/api';

// Views
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import StudentsView from './views/StudentsView';
import DepartmentsView from './views/DepartmentsView';
import TrainingBatchesView from './views/TrainingBatchesView';
import AttendanceView from './views/AttendanceView';
import PerformanceView from './views/PerformanceView';
import CompaniesView from './views/CompaniesView';
import CompanyEligibilityView from './views/CompanyEligibilityView'; // Used when configuring rules
import PlacementDrivesView from './views/PlacementDrivesView';
import ShortlistView from './views/ShortlistView';
import ApplicationsView from './views/ApplicationsView';
import PlacementStatusView from './views/PlacementStatusView';
import OfferHistoryView from './views/OfferHistoryView';
import ReportsView from './views/ReportsView';
import ProfileView from './views/ProfileView';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [profile, setProfile] = useState(null);

  // Check existing token on load
  useEffect(() => {
    const token = localStorage.getItem('pm_token');
    if (token) {
      setIsAuthenticated(true);
      api.getProfile().then(data => setProfile(data));
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setIsAuthenticated(true);
    setProfile(user);
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setProfile(null);
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'students':
        return <StudentsView />;
      case 'departments':
        return <DepartmentsView />;
      case 'batches':
        return <TrainingBatchesView />;
      case 'attendance':
        return <AttendanceView />;
      case 'performance':
        return <PerformanceView />;
      case 'companies':
        return <CompaniesView onNavigate={setActiveView} />;
      case 'drives':
        return <PlacementDrivesView />;
      case 'shortlist':
        return <ShortlistView />;
      case 'applications':
        return <ApplicationsView />;
      case 'placement_status':
        return <PlacementStatusView />;
      case 'offers':
        return <OfferHistoryView />;
      case 'reports':
        return <ReportsView />;
      case 'profile':
        return <ProfileView onProfileUpdate={setProfile} />;
      default:
        return <DashboardView />;
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Left Sidebar navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        onLogout={handleLogout} 
      />
      
      {/* Right Scrollable content */}
      <main className="main-content">
        <Header 
          activeView={activeView} 
          profile={profile} 
          onNavigate={setActiveView} 
          onLogout={handleLogout} 
        />
        
        {/* Render selected views page */}
        {renderActiveView()}
      </main>
    </div>
  );
}
