import React from 'react';
import Link from 'next/link';
import {
  Users,
  Layers,
  Briefcase,
  AlertTriangle,
  TrendingUp,
  Search,
  Plus,
  Radar,
  FlaskConical,
  ArrowRight,
  Info,
  ChevronRight,
} from 'lucide-react';
import { workforceDashboardStats } from '@/lib/mock-data/dashboard';
import { mockRoles } from '@/lib/mock-data/roles';
import { SkillDistributionChart } from '@/components/hr/dashboard/SkillDistributionChart';

const SKILL_COLORS = [
  '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b',
  '#ef4444', '#6366f1', '#14b8a6', '#f97316', '#84cc16',
];

const severityConfig = {
  critical: { label: 'Critical', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', bar: 'bg-red-400' },
  high: { label: 'High', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500', bar: 'bg-orange-400' },
  medium: { label: 'Medium', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', bar: 'bg-amber-400' },
  low: { label: 'Low', bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', dot: 'bg-slate-400', bar: 'bg-slate-400' },
};

const roleStatusConfig: Record<string, { label: string; className: string }> = {
  open: { label: 'Open', className: 'text-green-700 bg-green-50 border border-green-200' },
  on_hold: { label: 'On Hold', className: 'text-amber-700 bg-amber-50 border border-amber-200' },
  filled: { label: 'Filled', className: 'text-slate-600 bg-slate-100 border border-slate-200' },
  closed: { label: 'Closed', className: 'text-slate-500 bg-slate-50 border border-slate-200' },
};

const kpiCards = [
  { label: 'Total Employees', value: '250', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', sub: '+12 this quarter' },
  { label: 'Skills Identified', value: '1,680', icon: Layers, color: 'text-purple-600', bg: 'bg-purple-50', sub: 'Across all employees' },
  { label: 'Open Internal Roles', value: '18', icon: Briefcase, color: 'text-green-600', bg: 'bg-green-50', sub: '6 with strong matches' },
  { label: 'Critical Skill Gaps', value: '6', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50', sub: 'Action required' },
];

export default function DashboardPage() {
  const stats = workforceDashboardStats;
  const recentRoles = mockRoles.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workforce Intelligence</h1>
          <p className="mt-1 text-slate-500 text-sm">
            Discover internal talent, understand workforce capabilities, and plan future talent needs.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/hr/talent-search" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            <Search className="h-4 w-4" /> Find Talent
          </Link>
          <Link href="/hr/roles/create" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            <Plus className="h-4 w-4" /> Create Role
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-500">{card.label}</span>
                <div className={`rounded-lg ${card.bg} p-2`}>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Skill Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Workforce Skill Distribution</h2>
              <p className="text-xs text-slate-400 mt-0.5">Employees per skill area</p>
            </div>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <div className="h-56">
            <SkillDistributionChart data={stats.skillDistribution} />
          </div>
        </div>

        {/* Top Skills */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Top Workforce Skills</h2>
            <p className="text-xs text-slate-400 mt-0.5">Most common skills by employee count</p>
          </div>
          <div className="space-y-3">
            {stats.topSkills.slice(0, 8).map((skill, idx) => {
              const maxCount = stats.topSkills[0].employeeCount;
              const pct = Math.round((skill.employeeCount / maxCount) * 100);
              return (
                <div key={skill.skill} className="flex items-center gap-3">
                  <span className="w-36 truncate text-sm text-slate-700 flex-shrink-0">{skill.skill}</span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: SKILL_COLORS[idx % SKILL_COLORS.length] }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-20 text-right flex-shrink-0">
                    {skill.employeeCount} emp.
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Skill Gaps */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Emerging & Critical Skill Gaps</h2>
            <p className="text-xs text-slate-400 mt-0.5">Skills where current workforce coverage is below required levels</p>
          </div>
          <AlertTriangle className="h-4 w-4 text-red-400" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {stats.emergingGaps.map((gap) => {
            const cfg = severityConfig[gap.severity];
            const coveragePct = Math.round((gap.currentCount / gap.requiredCount) * 100);
            return (
              <div key={gap.skill} className={`rounded-lg border p-4 ${cfg.bg} ${cfg.border}`}>
                <div className="flex items-start justify-between mb-2">
                  <h3 className={`font-semibold text-sm ${cfg.text}`}>{gap.skill}</h3>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </span>
                </div>
                <div className="flex gap-4 text-xs mb-2">
                  <span className="text-slate-600">Current: <strong>{gap.currentCount}</strong></span>
                  <span className="text-slate-600">Required: <strong>{gap.requiredCount}</strong></span>
                  <span className={`font-semibold ${cfg.text}`}>Gap: {gap.gap}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/70 overflow-hidden mb-3">
                  <div className={`h-full rounded-full ${cfg.bar}`} style={{ width: `${coveragePct}%` }} />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium">Suggested: </span>{gap.suggestedAction}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insight + Recent Roles */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 rounded-xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
          <div className="flex items-start gap-3 mb-3">
            <div className="rounded-lg bg-blue-600 p-2 flex-shrink-0">
              <Info className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-blue-900">Workforce Insight</h2>
              <p className="text-xs text-blue-500 mt-0.5">AI-generated · Demo data</p>
            </div>
          </div>
          <p className="text-sm text-blue-800 leading-relaxed">{stats.workforceInsight}</p>
          <div className="mt-4 flex flex-col gap-1.5">
            <Link href="/hr/talent-radar" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
              <Radar className="h-3 w-3" /> View Talent Radar →
            </Link>
            <Link href="/hr/scenario-simulator" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
              <FlaskConical className="h-3 w-3" /> Run Simulation →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Internal Roles</h2>
            <Link href="/hr/roles" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentRoles.map((role) => {
              const statusCfg = roleStatusConfig[role.status];
              return (
                <div key={role.id} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Link href={`/hr/roles/${role.id}`} className="text-sm font-medium text-slate-900 hover:text-blue-600 truncate">
                        {role.title}
                      </Link>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusCfg.className}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-1.5">{role.department} · {role.minExperienceYears}+ yrs</p>
                    <div className="flex flex-wrap gap-1">
                      {role.requiredSkills.slice(0, 3).map((s) => (
                        <span key={s} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600">{s}</span>
                      ))}
                      {role.requiredSkills.length > 3 && (
                        <span className="text-xs text-slate-400">+{role.requiredSkills.length - 3}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className="text-xs text-slate-400">{role.potentialMatches} matches</span>
                    <Link href={`/hr/talent-search?roleId=${role.id}`} className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors">
                      Find <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { href: '/hr/talent-search', icon: Search, label: 'Find Talent', textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
          { href: '/hr/roles/create', icon: Plus, label: 'Create Role', textColor: 'text-green-600', bgColor: 'bg-green-50' },
          { href: '/hr/employees', icon: Users, label: 'Employees', textColor: 'text-purple-600', bgColor: 'bg-purple-50' },
          { href: '/hr/talent-radar', icon: Radar, label: 'Talent Radar', textColor: 'text-orange-600', bgColor: 'bg-orange-50' },
          { href: '/hr/scenario-simulator', icon: FlaskConical, label: 'Simulator', textColor: 'text-teal-600', bgColor: 'bg-teal-50' },
        ].map(({ href, icon: Icon, label, textColor, bgColor }) => (
          <Link key={href} href={href} className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center hover:bg-slate-50 hover:border-slate-300 transition-colors">
            <div className={`rounded-lg p-2.5 ${bgColor}`}>
              <Icon className={`h-5 w-5 ${textColor}`} />
            </div>
            <span className="text-xs font-medium text-slate-700">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
