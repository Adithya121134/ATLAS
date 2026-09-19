import React from 'react';
import Link from 'next/link';
import { Plus, ArrowRight, Calendar, Users } from 'lucide-react';
import { mockRoles } from '@/lib/mock-data/roles';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  open: { label: 'Open', dot: 'bg-green-500', badge: 'text-green-700 bg-green-50 border-green-200' },
  on_hold: { label: 'On Hold', dot: 'bg-amber-500', badge: 'text-amber-700 bg-amber-50 border-amber-200' },
  filled: { label: 'Filled', dot: 'bg-slate-400', badge: 'text-slate-600 bg-slate-100 border-slate-200' },
  closed: { label: 'Closed', dot: 'bg-slate-300', badge: 'text-slate-500 bg-slate-50 border-slate-200' },
};

export default function RolesPage() {
  const openRoles = mockRoles.filter((r) => r.status === 'open');
  const otherRoles = mockRoles.filter((r) => r.status !== 'open');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Internal Roles</h1>
          <p className="mt-1 text-sm text-slate-500">
            Open internal opportunities — find internal talent before going external.
          </p>
        </div>
        <Link
          href="/hr/roles/create"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" /> Create Role
        </Link>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        {[
          { label: 'Open Roles', value: openRoles.length, color: 'text-green-700 bg-green-50' },
          { label: 'On Hold', value: otherRoles.filter((r) => r.status === 'on_hold').length, color: 'text-amber-700 bg-amber-50' },
          { label: 'Total Roles', value: mockRoles.length, color: 'text-blue-700 bg-blue-50' },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-lg border border-slate-200 px-4 py-2.5 ${stat.color.split(' ')[1]}`}>
            <p className={`text-lg font-bold ${stat.color.split(' ')[0]}`}>{stat.value}</p>
            <p className="text-xs text-slate-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Open Roles */}
      {openRoles.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-3">Open Roles</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {openRoles.map((role) => {
              const cfg = statusConfig[role.status];
              return (
                <div key={role.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <Link href={`/hr/roles/${role.id}`} className="text-base font-semibold text-slate-900 hover:text-blue-600">
                        {role.title}
                      </Link>
                      <p className="text-sm text-slate-500">{role.department}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">{role.description}</p>

                  <div className="mb-3">
                    <p className="text-xs font-medium text-slate-500 mb-1.5">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {role.requiredSkills.map((s) => (
                        <SkillBadge key={s} name={s} />
                      ))}
                    </div>
                  </div>

                  {role.preferredSkills.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium text-slate-400 mb-1.5">Preferred</p>
                      <div className="flex flex-wrap gap-1.5">
                        {role.preferredSkills.slice(0, 3).map((s) => (
                          <SkillBadge key={s} name={s} variant="sm" />
                        ))}
                        {role.preferredSkills.length > 3 && (
                          <span className="text-xs text-slate-400">+{role.preferredSkills.length - 3}</span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 border-t border-slate-100 pt-3 mt-3">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {role.minExperienceYears}+ years
                    </span>
                    {role.startDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Starts {new Date(role.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                    {role.potentialMatches !== undefined && (
                      <span className="ml-auto font-medium text-blue-600">
                        {role.potentialMatches} potential match{role.potentialMatches !== 1 ? 'es' : ''}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Link
                      href={`/hr/talent-search?roleId=${role.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                    >
                      Find Internal Talent <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href={`/hr/roles/${role.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Other Roles */}
      {otherRoles.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-3">Other Roles</h2>
          <div className="space-y-2">
            {otherRoles.map((role) => {
              const cfg = statusConfig[role.status];
              return (
                <div key={role.id} className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <span className={`h-2 w-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                  <div className="flex-1 min-w-0">
                    <Link href={`/hr/roles/${role.id}`} className="text-sm font-medium text-slate-900 hover:text-blue-600">
                      {role.title}
                    </Link>
                    <span className="text-xs text-slate-400 ml-2">{role.department}</span>
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
