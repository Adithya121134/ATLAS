import React from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { SkillBadge } from '../shared/SkillBadge';
import { CanonicalRole } from '../../../types/canonical';
import {
  Plus,
  ArrowRight,
  Briefcase,
  Users,
  Calendar,
  Search,
} from 'lucide-react';

export function RolesManagementView() {
  const { roles, selectRole } = useHR();
  const { navigate } = useEmployee();

  const openRoles = roles.filter((r) => r.status === 'open');
  const otherRoles = roles.filter((r) => r.status !== 'open');

  const handleInspectRole = (role: CanonicalRole) => {
    selectRole(role);
    navigate(`/hr/roles/${role.id}`);
  };

  return (
    <div id="roles-management-view" className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Internal Enterprise Roles
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed mt-1">
            Active organizational staffing opportunities. Match verified internal talent before opening external requisitions.
          </p>
        </div>

        <button
          onClick={() => navigate('/hr/roles/create')}
          className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create New Role</span>
        </button>
      </div>

      {/* Role Metrics */}
      <div className="flex flex-wrap gap-4">
        {[
          { label: 'Open Roles', count: openRoles.length, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'On Hold', count: otherRoles.filter((r) => r.status === 'on_hold').length, color: 'text-amber-700 bg-amber-50' },
          { label: 'Total Catalog', count: roles.length, color: 'text-zinc-700 bg-zinc-100' },
        ].map((stat) => (
          <Surface key={stat.label} className="px-4 py-2.5 flex items-center gap-3">
            <span className={`text-base font-bold font-mono px-2 py-0.5 rounded-md ${stat.color}`}>
              {stat.count}
            </span>
            <span className="text-xs text-zinc-600 font-medium">{stat.label}</span>
          </Surface>
        ))}
      </div>

      {/* Open Roles Grid */}
      <section className="space-y-4">
        <SectionHeader title="Active Open Roles" count={openRoles.length} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {openRoles.map((role) => (
            <Surface
              key={role.id}
              className="p-5 hover:border-zinc-300 transition-all cursor-pointer flex flex-col justify-between space-y-4"
              onClick={() => handleInspectRole(role)}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 hover:text-indigo-600 transition-colors">
                      {role.title}
                    </h3>
                    <p className="text-xs text-zinc-500 font-medium">{role.department}</p>
                  </div>
                  <PillBadge label="Open Role" variant="success" size="sm" />
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                  {role.description}
                </p>

                {/* Required Skills */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Required Skills</span>
                  <div className="flex flex-wrap gap-1">
                    {role.requiredSkills.map((s) => (
                      <SkillBadge key={s} name={s} variant="default" />
                    ))}
                  </div>
                </div>

                {role.preferredSkills.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Preferred</span>
                    <div className="flex flex-wrap gap-1">
                      {role.preferredSkills.slice(0, 3).map((s) => (
                        <SkillBadge key={s} name={s} variant="sm" />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Meta & Actions */}
              <div className="border-t border-zinc-100 pt-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-zinc-500 font-mono text-[11px]">
                  <Users className="w-3.5 h-3.5" />
                  <span>{role.minExperienceYears}+ yrs exp</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/hr/talent-search?roleId=${role.id}`);
                    }}
                    className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Search className="w-3 h-3" />
                    <span>Find Candidates</span>
                  </button>
                </div>
              </div>
            </Surface>
          ))}
        </div>
      </section>

      {/* On Hold / Closed Roles */}
      {otherRoles.length > 0 && (
        <section className="space-y-3">
          <SectionHeader title="Archived & On-Hold Roles" count={otherRoles.length} />
          <Surface className="divide-y divide-zinc-100">
            {otherRoles.map((role) => (
              <div
                key={role.id}
                onClick={() => handleInspectRole(role)}
                className="p-3.5 flex items-center justify-between hover:bg-zinc-50/50 transition-colors cursor-pointer"
              >
                <div>
                  <span className="text-xs font-bold text-zinc-900">{role.title}</span>
                  <span className="text-[11px] text-zinc-400 ml-2 font-mono">({role.department})</span>
                </div>
                <PillBadge label={role.status} variant="neutral" size="sm" />
              </div>
            ))}
          </Surface>
        </section>
      )}
    </div>
  );
}
