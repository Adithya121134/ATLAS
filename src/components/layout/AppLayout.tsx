import React, { useState, useRef, useEffect } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { useValidation } from '../../context/ValidationContext';
import { useAuth } from '../../context/AuthContext';
import { AppRoute } from '../../types/employee';
import {
  Home,
  User,
  Sparkles,
  Layers,
  ShieldCheck,
  Briefcase,
  Compass,
  Menu,
  X,
  RotateCcw,
  LogOut,
  ChevronRight,
  ChevronDown,
  Search,
  Users,
  Radar,
  FlaskConical,
  Plus,
  ArrowLeftRight,
  Bot,
  Video,
} from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { currentRoute, navigate, profile, clearAllProfileData } = useEmployee();
  const { activeSession } = useValidation();
  const { user, signOut, activeWorkspace, switchWorkspace } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isHR = currentRoute.startsWith('/hr') || activeWorkspace === 'hr';

  interface NavItem {
    label: string;
    route: AppRoute;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }

  interface NavSection {
    title: string;
    items: NavItem[];
  }

  const employeeNavSections: NavSection[] = [
    {
      title: 'WORKSPACE',
      items: [
        { label: 'Home', route: '/employee/dashboard' as AppRoute, icon: Home },
        { label: 'Profile', route: '/employee/profile' as AppRoute, icon: User },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { label: 'Capabilities', route: '/employee/skills' as AppRoute, icon: Sparkles },
        { label: 'Evidence', route: '/employee/evidence' as AppRoute, icon: Layers },
        {
          label: 'Validation Lab',
          route: '/employee/validation' as AppRoute,
          icon: ShieldCheck,
        },
        {
          label: '3D Mock Interview',
          route: '/employee/interview' as AppRoute,
          icon: Bot,
          badge: activeSession && activeSession.status === 'in_progress' ? 'Live' : '3D AI',
        },
      ],
    },
    {
      title: 'CAREER',
      items: [
        { label: 'Opportunities', route: '/employee/opportunities' as AppRoute, icon: Briefcase },
        { label: 'Roadmap', route: '/employee/roadmap' as AppRoute, icon: Compass },
      ],
    },
  ];

  const hrNavSections: NavSection[] = [
    {
      title: 'WORKFORCE',
      items: [
        { label: 'Dashboard', route: '/hr/dashboard' as AppRoute, icon: Home },
        { label: 'Talent Directory', route: '/hr/talent' as AppRoute, icon: Users },
        { label: 'Internal Roles', route: '/hr/roles' as AppRoute, icon: Briefcase },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { label: 'Talent Search', route: '/hr/talent-search' as AppRoute, icon: Search },
        { label: 'Talent Radar', route: '/hr/talent-radar' as AppRoute, icon: Radar },
        { label: 'Staffing Simulator', route: '/hr/scenario-simulator' as AppRoute, icon: FlaskConical },
      ],
    },
  ];

  const navSections: NavSection[] = isHR ? hrNavSections : employeeNavSections;

  const handleNavClick = (route: AppRoute) => {
    navigate(route);
    setMobileDrawerOpen(false);
  };

  const handleToggleWorkspace = () => {
    if (isHR) {
      switchWorkspace('employee');
      navigate('/employee/dashboard');
    } else {
      switchWorkspace('hr');
      navigate('/hr/dashboard');
    }
  };

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
    navigate('/login');
  };

  const getBreadcrumb = () => {
    if (currentRoute === '/employee/dashboard') return { section: 'Workspace', title: 'Home' };
    if (currentRoute === '/employee/profile') return { section: 'Workspace', title: 'Professional Profile' };
    if (currentRoute === '/employee/skills') return { section: 'Intelligence', title: 'Capability Intelligence' };
    if (currentRoute === '/employee/evidence') return { section: 'Intelligence', title: 'Evidence Timeline' };
    if (currentRoute === '/employee/validation') return { section: 'Intelligence', title: 'Validation Lab' };
    if (currentRoute === '/employee/interview') return { section: 'Intelligence', title: 'AI Validation Room' };
    if (currentRoute === '/employee/opportunities') return { section: 'Career', title: 'Internal Opportunities' };
    if (currentRoute === '/employee/roadmap') return { section: 'Career', title: 'Career Roadmap' };

    if (currentRoute === '/hr/dashboard') return { section: 'Workforce', title: 'Executive Overview' };
    if (currentRoute === '/hr/talent') return { section: 'Workforce', title: 'Talent Directory' };
    if (currentRoute.startsWith('/hr/talent/')) return { section: 'Workforce', title: 'Employee Talent Profile' };
    if (currentRoute === '/hr/roles') return { section: 'Workforce', title: 'Internal Roles' };
    if (currentRoute === '/hr/roles/create') return { section: 'Workforce', title: 'Create Internal Role' };
    if (currentRoute.startsWith('/hr/roles/')) return { section: 'Workforce', title: 'Role Specifications & Matches' };
    if (currentRoute.startsWith('/hr/talent-search')) return { section: 'Intelligence', title: 'Talent Search & Matching' };
    if (currentRoute === '/hr/talent-radar') return { section: 'Intelligence', title: 'Talent Radar' };
    if (currentRoute === '/hr/scenario-simulator') return { section: 'Intelligence', title: 'Staffing Simulator' };

    return { section: isHR ? 'Workforce' : 'Workspace', title: 'Intelligence Platform' };
  };

  const breadcrumb = getBreadcrumb();
  const fullName = profile.basicInfo.fullName.trim() || user?.name || '';
  const roleName = isHR ? 'HR Workforce Leader' : (profile.basicInfo.currentRole.trim() || 'Software Engineer');
  const initials = fullName
    ? fullName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'TI';

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 flex antialiased">
      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/30 backdrop-blur-xs lg:hidden animate-in fade-in duration-150"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Sidebar Navigation: 230px, Quiet & Elegant */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-[230px] bg-white border-r border-zinc-200/80 flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto py-5 px-3">
          {/* Brand Header */}
          <div className="px-3 pb-5 pt-1 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-zinc-900 flex items-center justify-center text-white text-[11px] font-bold tracking-wider">
                TI
              </div>
              <div>
                <span className="text-xs font-bold tracking-tight text-zinc-900 block leading-tight">
                  Talent Intelligence
                </span>
                <span className="text-[10px] text-zinc-400 block tracking-wide font-medium">
                  {isHR ? 'HR Workforce Portal' : 'Employee Portal'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="lg:hidden p-1 text-zinc-400 hover:text-zinc-600 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Workspace Switcher for Demo / Evaluation */}
          <div className="px-2 pb-4">
            <button
              onClick={handleToggleWorkspace}
              className="w-full py-1.5 px-2.5 rounded-lg border border-zinc-200/90 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-[11px] font-medium flex items-center justify-between transition-colors cursor-pointer"
              title="Toggle between Employee and HR perspectives"
            >
              <div className="flex items-center gap-1.5 truncate">
                <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{isHR ? 'Switch to Employee Portal' : 'Switch to HR Portal'}</span>
              </div>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white text-zinc-600 border border-zinc-200 shrink-0">
                {isHR ? 'HR' : 'EMP'}
              </span>
            </button>
          </div>

          {/* Navigation Groups */}
          <nav className="space-y-6">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-1">
                <div className="px-3 text-[10px] font-bold tracking-wider text-zinc-400 font-mono">
                  {section.title}
                </div>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = currentRoute === item.route;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.route}
                        onClick={() => handleNavClick(item.route)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-zinc-100 text-zinc-900 font-semibold'
                            : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${
                              isActive ? 'text-zinc-900' : 'text-zinc-400'
                            }`}
                          />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer / User Identity */}
        <div className="p-3 border-t border-zinc-100 bg-zinc-50/50">
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-zinc-900 truncate">
                  {fullName || user?.email || (isHR ? 'HR Leader' : 'Employee')}
                </div>
                <div className="text-[11px] text-zinc-400 truncate font-mono">
                  {roleName}
                </div>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              title="Sign out"
              className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[230px]">
        {/* Minimal Top Context Bar: 48px */}
        <header className="sticky top-0 z-30 h-12 bg-white/90 backdrop-blur-md border-b border-zinc-200/70 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-1.5 text-zinc-500 hover:text-zinc-800 rounded-md cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Hierarchy */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span className="font-medium">{breadcrumb.section}</span>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
              <span className="font-semibold text-zinc-900">{breadcrumb.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Quick 3D Mock Interview Launch/Resume Button */}
            <button
              onClick={() => navigate('/employee/interview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer shadow-xs ${
                currentRoute === '/employee/interview'
                  ? 'bg-indigo-600 text-white shadow-indigo-500/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white'
              }`}
              title="Launch 3D AI Skill Validation Interview"
            >
              <Bot className="w-3.5 h-3.5 text-indigo-300" />
              <span>3D Mock Interview</span>
              {activeSession && activeSession.status === 'in_progress' ? (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
              ) : (
                <span className="text-[9px] font-mono bg-indigo-500/30 text-indigo-200 px-1 rounded ml-0.5 hidden sm:inline">
                  3D AI
                </span>
              )}
            </button>

            {/* Perspective Switcher Button in Header */}
            <button
              onClick={handleToggleWorkspace}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3 text-zinc-500" />
              <span>{isHR ? 'View as Employee' : 'View as HR'}</span>
            </button>

            {/* Evidence Status Indicator */}
            <div className="hidden md:flex items-center gap-1.5 text-[11px] text-zinc-500 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Canonical Talent Model</span>
            </div>

            <div className="h-3.5 w-px bg-zinc-200 hidden sm:block"></div>

            {/* User Profile Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                id="btn-user-menu-toggle"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 text-xs font-medium text-zinc-700 hover:text-zinc-900 p-1 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
              >
                <div className="w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] font-bold">
                  {initials}
                </div>
                <span className="hidden md:inline max-w-[130px] truncate text-xs">
                  {fullName || user?.email || 'Account'}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {userMenuOpen && (
                <div
                  id="user-dropdown-menu"
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-zinc-200/90 py-1.5 z-50 animate-in fade-in duration-100"
                >
                  <div className="px-3 py-2 border-b border-zinc-100">
                    <div className="text-xs font-semibold text-zinc-900 truncate">
                      {fullName || (isHR ? 'HR Leader' : 'Employee')}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {user?.email || 'Corporate Account'}
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleToggleWorkspace();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Switch to {isHR ? 'Employee Portal' : 'HR Portal'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/employee/profile');
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Personal Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        clearAllProfileData();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Reset Profile Records</span>
                    </button>
                  </div>

                  <div className="border-t border-zinc-100 pt-1">
                    <button
                      id="btn-user-sign-out"
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic View Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
