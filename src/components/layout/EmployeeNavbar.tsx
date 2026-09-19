import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { EmployeeRoute } from '../../types/employee';
import {
  LayoutDashboard,
  UserCheck,
  Award,
  Sparkles,
  RotateCcw,
  Menu,
  X,
  Shield,
  Compass,
  Briefcase,
  User,
} from 'lucide-react';

export function EmployeeNavbar() {
  const {
    currentRoute,
    navigate,
    profile,
    analyzeMyProfile,
    isAnalyzing,
    hasUnsavedChanges,
    clearAllProfileData,
  } = useEmployee();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; route: EmployeeRoute; icon: React.ElementType }[] = [
    { label: 'Dashboard', route: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'Profile & Evidence', route: '/employee/profile', icon: UserCheck },
    { label: 'Skill Intelligence', route: '/employee/skills', icon: Award },
    { label: 'Validation Lab', route: '/employee/validation', icon: Sparkles },
    { label: 'Role Opportunities', route: '/employee/opportunities', icon: Briefcase },
    { label: 'Career Roadmap', route: '/employee/roadmap', icon: Compass },
  ];

  const handleNavClick = (route: EmployeeRoute) => {
    navigate(route);
    setMobileMenuOpen(false);
  };

  const fullName = profile.basicInfo.fullName.trim();
  const initials = fullName
    ? fullName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'EP';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-2xs">
      {/* Top enterprise banner */}
      <div className="bg-slate-900 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
          <Shield className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="truncate">
            <strong className="text-white font-medium">Enterprise Talent Discovery:</strong>{' '}
            Evidence-grounded capability intelligence with course-level verification.
          </span>
          <div className="ml-auto hidden md:flex items-center gap-3 text-slate-400 shrink-0">
            <span>Module: <span className="text-slate-200 font-medium">Employee Portal</span></span>
            <span>•</span>
            <button
              id="btn-nav-clear-data"
              onClick={clearAllProfileData}
              className="inline-flex items-center gap-1 hover:text-white transition-colors text-xs cursor-pointer"
              title="Reset all profile and intelligence records to empty state"
            >
              <RotateCcw className="w-3 h-3" />
              Clear Profile Data
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Module */}
          <div className="flex items-center gap-4">
            <button
              id="brand-logo-btn"
              onClick={() => handleNavClick('/employee/dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden"
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-slate-900 block leading-tight">
                  Talent Intelligence
                </span>
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider block">
                  Employee Portal
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1 ml-6" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    id={`nav-link-${item.route.replace('/employee/', '')}`}
                    onClick={() => handleNavClick(item.route)}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    {item.label}
                    {item.route === '/employee/profile' && hasUnsavedChanges && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 ring-2 ring-white" title="Unanalyzed profile updates" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Header Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Employee Quick Info Badge */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs uppercase">
                {fullName ? initials : <User className="w-3.5 h-3.5 text-slate-500" />}
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-slate-900 leading-tight">
                  {fullName || 'New Employee'}
                </div>
                <div className="text-[11px] text-slate-500 leading-none">
                  {profile.basicInfo.currentRole || 'Profile in setup'}
                </div>
              </div>
            </div>

            {/* Prominent "Analyze My Profile" Button */}
            <button
              id="btn-analyze-my-profile-nav"
              onClick={analyzeMyProfile}
              disabled={isAnalyzing}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-all cursor-pointer ${
                hasUnsavedChanges
                  ? 'bg-indigo-600 hover:bg-indigo-700 ring-2 ring-indigo-300 ring-offset-1'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              title="Run AI evidence correlation and view discoverable skills"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isAnalyzing ? 'Analyzing...' : 'Run Skill Analysis'}
            </button>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              id="btn-analyze-my-profile-mobile-quick"
              onClick={analyzeMyProfile}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Analyze
            </button>
            <button
              id="btn-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
          <div className="py-2 border-b border-slate-100 flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900">
              {fullName || 'New Employee Profile'}
            </div>
            <div className="text-xs text-slate-500">
              {profile.basicInfo.currentRole || 'No role specified'}
            </div>
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                id={`mobile-nav-${item.route.replace('/employee/', '')}`}
                onClick={() => handleNavClick(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span>Profile Data:</span>
            <button
              onClick={() => {
                clearAllProfileData();
                setMobileMenuOpen(false);
              }}
              className="text-rose-600 font-medium hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Clear Profile
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
