'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Users,
  Radar,
  Briefcase,
  Search,
  FlaskConical,
  ChevronRight,
  Zap,
} from 'lucide-react';

const navItems = [
  {
    href: '/hr/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Workforce overview',
  },
  {
    href: '/hr/employees',
    label: 'Employees',
    icon: Users,
    description: 'Directory & profiles',
  },
  {
    href: '/hr/talent-radar',
    label: 'Talent Radar',
    icon: Radar,
    description: 'Hidden capabilities',
  },
  {
    href: '/hr/roles',
    label: 'Internal Roles',
    icon: Briefcase,
    description: 'Open opportunities',
  },
  {
    href: '/hr/talent-search',
    label: 'Talent Search',
    icon: Search,
    description: 'Find the right talent',
  },
  {
    href: '/hr/scenario-simulator',
    label: 'Scenario Simulator',
    icon: FlaskConical,
    description: 'Team planning',
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white flex flex-col z-40">
      {/* Logo / Brand */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-700/60">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white leading-tight">Workforce</p>
          <p className="text-xs text-slate-400 leading-tight">Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon, description }) => {
          const isActive =
            pathname === href ||
            (href !== '/hr/dashboard' && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors group',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon
                className={clsx(
                  'h-4 w-4 flex-shrink-0',
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium leading-tight">{label}</p>
                <p
                  className={clsx(
                    'text-xs leading-tight mt-0.5 truncate',
                    isActive ? 'text-blue-200' : 'text-slate-500 group-hover:text-slate-400'
                  )}
                >
                  {description}
                </p>
              </div>
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-300 flex-shrink-0" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-700/60">
        <div className="rounded-lg bg-slate-800 px-3 py-2.5">
          <p className="text-xs font-medium text-slate-300">AI-Assisted Demo</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Matching scores are heuristic estimates, not validated predictions.
          </p>
        </div>
      </div>
    </aside>
  );
}
