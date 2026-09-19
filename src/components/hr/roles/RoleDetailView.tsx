import React, { useMemo } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { SkillBadge } from '../shared/SkillBadge';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { CanonicalRole } from '../../../types/canonical';
import {
  ArrowLeft,
  Search,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface RoleDetailViewProps {
  roleId?: string;
}

export function RoleDetailView({ roleId }: RoleDetailViewProps) {
  const { roles, selectedRole, searchTalent, selectEmployee } = useHR();
  const { navigate, currentRoute } = useEmployee();

  const targetId = useMemo(() => {
    if (roleId) return roleId;
    if (selectedRole) return selectedRole.id;
    if (currentRoute.startsWith('/hr/roles/')) {
      return currentRoute.replace('/hr/roles/', '');
    }
    return '';
  }, [roleId, selectedRole, currentRoute]);

  const role: CanonicalRole | undefined = useMemo(() => {
    return roles.find((r) => r.id === targetId) || selectedRole || roles[0];
  }, [roles, targetId, selectedRole]);

  // Candidates matching this role
  const matches = useMemo(() => {
    if (!role) return [];
    return searchTalent({
      roleId: role.id,
      requiredSkills: role.requiredSkills,
      preferredSkills: role.preferredSkills,
      minExperienceYears: role.minExperienceYears,
    });
  }, [role, searchTalent]);

  if (!role) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm font-semibold text-zinc-800">Role not found</p>
        <button
          onClick={() => navigate('/hr/roles')}
          className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
        >
          &larr; Return to Roles
        </button>
      </div>
    );
  }

  return (
    <div id="role-detail-view" className="space-y-8 pb-16">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate('/hr/roles')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roles</span>
        </button>
      </div>

      {/* Role Hero Surface */}
      <Surface className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                {role.title}
              </h1>
              <PillBadge label={role.status === 'open' ? 'Active Requisition' : role.status} variant={role.status === 'open' ? 'success' : 'neutral'} size="sm" />
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 font-medium">{role.department} &bull; {role.location}</p>
          </div>

          <button
            onClick={() => navigate(`/hr/talent-search?roleId=${role.id}`)}
            className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Launch Talent Search</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
          {role.description}
        </p>

        {/* Skills Requirements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Required Capabilities (70% Weight)</span>
            <div className="flex flex-wrap gap-1.5">
              {role.requiredSkills.map((s) => (
                <SkillBadge key={s} name={s} variant="default" />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Preferred Capabilities (20% Weight)</span>
            <div className="flex flex-wrap gap-1.5">
              {role.preferredSkills.length > 0 ? (
                role.preferredSkills.map((s) => (
                  <SkillBadge key={s} name={s} variant="sm" />
                ))
              ) : (
                <span className="text-xs text-zinc-400">None specified</span>
              )}
            </div>
          </div>
        </div>

        {/* Meta Stats */}
        <div className="flex flex-wrap gap-6 text-xs text-zinc-500 font-mono pt-3 border-t border-zinc-100">
          <span>Min. Experience: <strong className="text-zinc-900">{role.minExperienceYears} yrs</strong></span>
          <span>Target Start: <strong className="text-zinc-900">{role.startDate || 'Immediate'}</strong></span>
          <span>Duration: <strong className="text-zinc-900">{role.duration || 'Full-time'}</strong></span>
        </div>
      </Surface>

      {/* Matched Internal Candidates */}
      <section className="space-y-4">
        <SectionHeader title="Matched Internal Workforce Talent" count={matches.length} />

        {matches.length === 0 ? (
          <Surface className="p-8 text-center text-zinc-400 space-y-2">
            <Users className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-xs font-semibold text-zinc-700">No matching internal candidates discovered</p>
            <p className="text-[11px] text-zinc-400">
              Try adjusting the required skills or check Talent Radar for transferable capability signals.
            </p>
          </Surface>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match) => (
              <Surface
                key={match.employee.id}
                className="p-4 hover:border-zinc-300 transition-all cursor-pointer space-y-3"
                onClick={() => {
                  selectEmployee(match.employee);
                  navigate(`/hr/talent/${match.employee.id}`);
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProfileAvatar name={match.employee.name} size="md" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-zinc-900 truncate hover:text-indigo-600">
                        {match.employee.name}
                      </h4>
                      <p className="text-[11px] text-zinc-500 truncate">{match.employee.currentRole}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                      match.skillMatchScore >= 80 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                    }`}>
                      {match.skillMatchScore}% match
                    </span>
                    <AvailabilityBadge status={match.availabilityStatus} size="sm" />
                  </div>
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  {match.explanation}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {match.matchedSkills.map((s) => (
                    <SkillBadge key={s} name={s} variant="matched" />
                  ))}
                  {match.missingSkills.map((s) => (
                    <SkillBadge key={s} name={s} variant="missing" />
                  ))}
                </div>
              </Surface>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
