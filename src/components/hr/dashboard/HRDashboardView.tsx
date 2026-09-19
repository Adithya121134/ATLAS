import React from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import {
  Users,
  Layers,
  Briefcase,
  AlertTriangle,
  Search,
  Plus,
  Radar,
  FlaskConical,
  ArrowRight,
  Info,
  ChevronRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const SEVERITY_CONFIG = {
  critical: { label: 'Critical', bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-200', bar: 'bg-rose-500' },
  high: { label: 'High', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', bar: 'bg-amber-500' },
  medium: { label: 'Medium', bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-200', bar: 'bg-indigo-500' },
  low: { label: 'Low', bg: 'bg-zinc-50', text: 'text-zinc-700', border: 'border-zinc-200', bar: 'bg-zinc-400' },
};

export function HRDashboardView() {
  const { dashboardStats, roles, employees, loadDemoWorkforceRoster, clearWorkforceRoster } = useHR();
  const { navigate } = useEmployee();

  const recentRoles = roles.slice(0, 4);
  const hasEmployees = employees.length > 0;

  return (
    <div id="hr-dashboard-view" className="space-y-10 pb-16">
      {/* 1. Header & Workforce Overview */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
              Workforce Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed">
              Real-time talent capability discovery, evidence verification stream, and predictive internal staffing.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate('/hr/talent-search')}
              className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Find Talent</span>
            </button>
            <button
              onClick={() => navigate('/hr/roles/create')}
              className="px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Role</span>
            </button>
          </div>
        </div>

        {/* Dataset Controls Bar for Judges */}
        <div className="pt-2 flex items-center justify-between border-t border-zinc-200/70 text-xs">
          <div className="flex items-center gap-2 text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-[11px]">
              {hasEmployees ? `${employees.length} employees active in talent database` : 'Clean workforce state (empty)'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!hasEmployees ? (
              <button
                onClick={loadDemoWorkforceRoster}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Populate Demo Workforce Roster</span>
              </button>
            ) : (
              <button
                onClick={clearWorkforceRoster}
                className="text-[11px] text-zinc-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Clean State</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Primary KPI Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Workforce Roster', value: dashboardStats.totalEmployees, sub: 'Active talent profiles', icon: Users },
          { label: 'Verified Capabilities', value: dashboardStats.skillsIdentified, sub: 'Evidence-backed skills', icon: Layers },
          { label: 'Open Internal Roles', value: dashboardStats.openInternalRoles, sub: 'Active staffing opportunities', icon: Briefcase },
          { label: 'Critical Skill Gaps', value: dashboardStats.criticalSkillGaps, sub: 'Action required', icon: AlertTriangle },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Surface key={kpi.label} className="p-4 space-y-2">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">{kpi.label}</span>
                <Icon className="w-4 h-4 text-zinc-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 font-mono">
                {kpi.value}
              </p>
              <p className="text-[11px] text-zinc-500">{kpi.sub}</p>
            </Surface>
          );
        })}
      </section>

      {/* 3. Skill Distribution & Top Capabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Top Workforce Skills Distribution */}
        <section className="lg:col-span-7 space-y-4">
          <SectionHeader
            title="Workforce Capability Distribution"
            action={
              <button
                onClick={() => navigate('/hr/talent-radar')}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>View Talent Radar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          {!hasEmployees ? (
            <Surface className="p-8 text-center text-zinc-400 space-y-2">
              <Layers className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs font-semibold text-zinc-700">No workforce capabilities indexed yet</p>
              <p className="text-[11px] text-zinc-400 max-w-sm mx-auto">
                Capabilities will appear automatically as employees complete profile onboarding, log projects, and pass AI validation.
              </p>
            </Surface>
          ) : (
            <Surface className="p-5 space-y-4">
              <div className="space-y-3">
                {dashboardStats.topSkills.map((stat, idx) => {
                  const maxVal = dashboardStats.topSkills[0]?.employeeCount || 1;
                  const pct = Math.round((stat.employeeCount / maxVal) * 100);

                  return (
                    <div key={stat.skill} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-900">{stat.skill}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">{stat.employeeCount} colleagues</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            idx === 0 ? 'bg-zinc-900' : idx === 1 ? 'bg-zinc-700' : 'bg-zinc-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Surface>
          )}
        </section>

        {/* Emerging & Critical Skill Gaps */}
        <section className="lg:col-span-5 space-y-4">
          <SectionHeader title="Emerging & Critical Skill Gaps" />

          <div className="space-y-3">
            {dashboardStats.emergingGaps.map((gap) => {
              const cfg = SEVERITY_CONFIG[gap.severity];
              const cov = gap.requiredCount > 0 ? Math.round((gap.currentCount / gap.requiredCount) * 100) : 0;

              return (
                <Surface key={gap.skill} className={`p-4 space-y-2.5 border ${cfg.border} ${cfg.bg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`text-xs font-bold ${cfg.text}`}>{gap.skill}</h3>
                    <PillBadge label={cfg.label} variant="neutral" size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-600 font-mono">
                    <span>Current: {gap.currentCount}</span>
                    <span>Target: {gap.requiredCount}</span>
                    <span className="font-bold text-rose-700">Gap: {gap.gap}</span>
                  </div>

                  <div className="h-1 w-full rounded-full bg-white/70 overflow-hidden">
                    <div className={`h-full rounded-full ${cfg.bar}`} style={{ width: `${cov}%` }} />
                  </div>

                  <p className="text-[11px] text-zinc-600 leading-relaxed">
                    <span className="font-semibold">Recommended: </span>
                    {gap.suggestedAction}
                  </p>
                </Surface>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. AI Strategic Insight & Active Internal Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Strategic Insight Box */}
        <section className="lg:col-span-5 space-y-4">
          <SectionHeader title="Workforce Strategic Insight" />

          <Surface className="p-5 space-y-4 bg-zinc-900 text-white border-zinc-900">
            <div className="flex items-center gap-2 text-indigo-400">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider">AI Intelligence Synthesis</span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {dashboardStats.workforceInsight}
            </p>

            <div className="pt-2 flex flex-col gap-2 border-t border-zinc-800 text-xs">
              <button
                onClick={() => navigate('/hr/talent-radar')}
                className="text-left text-zinc-300 hover:text-white flex items-center justify-between cursor-pointer py-1 font-medium"
              >
                <span>Discover hidden capabilities on Talent Radar</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
              </button>
              <button
                onClick={() => navigate('/hr/scenario-simulator')}
                className="text-left text-zinc-300 hover:text-white flex items-center justify-between cursor-pointer py-1 font-medium"
              >
                <span>Run AI Team Staffing Simulator</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            </div>
          </Surface>
        </section>

        {/* Recent Open Internal Roles */}
        <section className="lg:col-span-7 space-y-4">
          <SectionHeader
            title="Active Enterprise Roles"
            count={roles.length}
            action={
              <button
                onClick={() => navigate('/hr/roles')}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>View all roles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          <Surface className="divide-y divide-zinc-100">
            {recentRoles.map((role) => (
              <div key={role.id} className="p-4 flex items-center justify-between hover:bg-zinc-50/50 transition-colors">
                <div className="space-y-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-900 truncate">{role.title}</span>
                    <PillBadge label={role.status === 'open' ? 'Open' : 'On Hold'} variant={role.status === 'open' ? 'success' : 'neutral'} size="sm" />
                  </div>
                  <p className="text-[11px] text-zinc-500">{role.department} &bull; {role.minExperienceYears}+ yrs</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {role.requiredSkills.slice(0, 3).map((s) => (
                      <span key={s} className="px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-700 text-[10px] font-mono">
                        {s}
                      </span>
                    ))}
                    {role.requiredSkills.length > 3 && (
                      <span className="text-[10px] text-zinc-400 font-mono">+{role.requiredSkills.length - 3}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/hr/talent-search?roleId=${role.id}`)}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Match</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </Surface>
        </section>
      </div>

      {/* 5. Quick Nav Modules */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[
          { label: 'Talent Directory', route: '/hr/talent', icon: Users, desc: 'Search entire workforce' },
          { label: 'Talent Search', route: '/hr/talent-search', icon: Search, desc: 'AI role candidate matching' },
          { label: 'Talent Radar', route: '/hr/talent-radar', icon: Radar, desc: 'Surface hidden signals' },
          { label: 'Staffing Simulator', route: '/hr/scenario-simulator', icon: FlaskConical, desc: 'Project team assembly' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Surface
              key={item.label}
              onClick={() => navigate(item.route)}
              className="p-4 hover:border-zinc-300 transition-all cursor-pointer flex flex-col justify-between space-y-3"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900">{item.label}</p>
                <p className="text-[11px] text-zinc-400">{item.desc}</p>
              </div>
            </Surface>
          );
        })}
      </section>
    </div>
  );
}
