import React, { useMemo } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { SkillBadge } from '../shared/SkillBadge';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { CanonicalEmployee } from '../../../types/canonical';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Zap,
  BookOpen,
  Award,
  Search,
  Briefcase,
  Layers,
  FileCheck,
} from 'lucide-react';

interface EmployeeTalentDetailViewProps {
  employeeId?: string;
}

export function EmployeeTalentDetailView({ employeeId }: EmployeeTalentDetailViewProps) {
  const { employees, selectedEmployee, selectEmployee } = useHR();
  const { navigate, currentRoute } = useEmployee();

  // Extract ID from prop, selectedEmployee, or URL path
  const targetId = useMemo(() => {
    if (employeeId) return employeeId;
    if (selectedEmployee) return selectedEmployee.id;
    if (currentRoute.startsWith('/hr/talent/')) {
      return currentRoute.replace('/hr/talent/', '');
    }
    return '';
  }, [employeeId, selectedEmployee, currentRoute]);

  const employee: CanonicalEmployee | undefined = useMemo(() => {
    return employees.find((e) => e.id === targetId) || selectedEmployee || employees[0];
  }, [employees, targetId, selectedEmployee]);

  if (!employee) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm font-semibold text-zinc-800">Employee talent profile not found</p>
        <button
          onClick={() => navigate('/hr/talent')}
          className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
        >
          &larr; Return to Talent Directory
        </button>
      </div>
    );
  }

  const { availability } = employee;
  const validatedSkills = employee.skills.filter(
    (s) => s.validationStatus === 'assessment_verified' || s.validationStatus === 'outcome_verified'
  );

  return (
    <div id="employee-talent-detail-view" className="space-y-8 pb-16">
      {/* Back to Directory */}
      <div>
        <button
          onClick={() => {
            selectEmployee(null);
            navigate('/hr/talent');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Talent Directory</span>
        </button>
      </div>

      {/* Hero Header Surface */}
      <Surface className="p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <ProfileAvatar name={employee.name} size="xl" />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 truncate">
                {employee.name}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-600 font-medium">{employee.currentRole}</p>
              <p className="text-xs text-zinc-400 font-mono">
                {employee.department} &bull; {employee.experienceYears} years experience &bull; {employee.location || 'Distributed'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <AvailabilityBadge status={availability.status} />
            <span className="text-xs text-zinc-500 font-mono">
              Profile Evidence Strength: <strong className="text-zinc-900">{employee.profileStrength}%</strong>
            </span>
          </div>
        </div>

        {/* Capacity Allocation Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-600">
              <span>Current Allocation</span>
              <span className="font-mono font-bold text-zinc-900">{availability.currentAllocation}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
              <div className="h-full rounded-full bg-zinc-900" style={{ width: `${availability.currentAllocation}%` }} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-600">
              <span>Available Capacity</span>
              <span className="font-mono font-bold text-emerald-700">{availability.availableCapacity}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${availability.availableCapacity}%` }} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-600">
              <span>Verified Signals</span>
              <span className="font-mono font-bold text-indigo-700">{validatedSkills.length} of {employee.skills.length}</span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{ width: `${employee.skills.length > 0 ? (validatedSkills.length / employee.skills.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Action Triggers */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            onClick={() => navigate(`/hr/talent-search?roleId=&skill=${employee.skills[0]?.name || ''}`)}
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Find Roles For {employee.name.split(' ')[0]}</span>
          </button>
          <button
            onClick={() => navigate('/hr/talent-radar')}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-amber-600" />
            <span>Inspect In Talent Radar</span>
          </button>
        </div>
      </Surface>

      {/* Capability Signals Summary */}
      <section className="space-y-4">
        <SectionHeader title="Verified Capability Summary" count={employee.skills.length} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Surface className="p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Explicit Capabilities</span>
            <div className="flex flex-wrap gap-1">
              {employee.skills.slice(0, 6).map((s) => (
                <SkillBadge key={s.name} name={s.name} variant={s.validationStatus === 'assessment_verified' ? 'matched' : 'default'} />
              ))}
            </div>
          </Surface>

          <Surface className="p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Transferable Skills</span>
            <div className="flex flex-wrap gap-1">
              {employee.transferableSkills.length > 0 ? (
                employee.transferableSkills.map((c) => (
                  <SkillBadge key={c.name} name={c.name} variant="transferable" />
                ))
              ) : (
                <span className="text-xs text-zinc-400">None inferred yet</span>
              )}
            </div>
          </Surface>

          <Surface className="p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Hidden Capabilities</span>
            <div className="flex flex-wrap gap-1">
              {employee.hiddenCapabilities.length > 0 ? (
                employee.hiddenCapabilities.map((c) => (
                  <SkillBadge key={c.name} name={c.name} variant="hidden" />
                ))
              ) : (
                <span className="text-xs text-zinc-400">None inferred yet</span>
              )}
            </div>
          </Surface>

          <Surface className="p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Career Aspirations</span>
            <div className="space-y-1 text-xs text-zinc-700">
              {employee.careerInterests?.desiredRoles?.length > 0 ? (
                employee.careerInterests.desiredRoles.map((role) => (
                  <p key={role} className="font-semibold text-zinc-900">&bull; {role}</p>
                ))
              ) : (
                <span className="text-zinc-400">Not specified</span>
              )}
            </div>
          </Surface>
        </div>
      </section>

      {/* Detailed Evidence-Grounded Skill Profile */}
      <section className="space-y-4">
        <SectionHeader title="Evidence-Based Capability Breakdown" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {employee.skills.map((skill) => {
            const isVerified = skill.validationStatus === 'assessment_verified' || skill.validationStatus === 'outcome_verified';
            const evidenceTypes = skill.evidence.map((e) => e.type);

            return (
              <Surface key={skill.id || skill.name} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-zinc-900">{skill.name}</h4>
                    <p className="text-[11px] text-zinc-400 capitalize">{skill.category} capability</p>
                  </div>
                  <PillBadge
                    label={isVerified ? 'Verified Evidence' : 'Documented'}
                    variant={isVerified ? 'success' : 'neutral'}
                    size="sm"
                  />
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">
                  {skill.interpretation || 'Derived from documented project contributions and professional records.'}
                </p>

                {/* Evidence Checklist Indicators (No arbitrary percentages) */}
                <div className="pt-2 border-t border-zinc-100 flex flex-wrap gap-2 text-[10px] font-mono text-zinc-500">
                  <span className={evidenceTypes.includes('learning') ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}>
                    Learning {evidenceTypes.includes('learning') ? '✓' : '—'}
                  </span>
                  <span className={evidenceTypes.includes('project') ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}>
                    Project {evidenceTypes.includes('project') ? '✓' : '—'}
                  </span>
                  <span className={evidenceTypes.includes('work_experience') ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}>
                    Experience {evidenceTypes.includes('work_experience') ? '✓' : '—'}
                  </span>
                  <span className={evidenceTypes.includes('assessment') ? 'text-emerald-700 font-bold' : 'text-zinc-300'}>
                    Assessment Lab {evidenceTypes.includes('assessment') ? '✓' : '—'}
                  </span>
                </div>
              </Surface>
            );
          })}
        </div>
      </section>

      {/* Project Deliverables & Work History */}
      <section className="space-y-4">
        <SectionHeader title="Enterprise Deliverables & Projects" count={employee.projects.length} />

        {employee.projects.length === 0 ? (
          <Surface className="p-6 text-center text-xs text-zinc-400">
            No project deliverables recorded yet.
          </Surface>
        ) : (
          <div className="space-y-3">
            {employee.projects.map((proj) => (
              <Surface key={proj.id || proj.projectName} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">{proj.projectName}</h4>
                    <p className="text-[11px] text-zinc-500">{proj.employeeContribution || 'Contributor'}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 font-medium">
                    Deliverable
                  </span>
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed">{proj.description}</p>

                {proj.outcomeAchievement && (
                  <div className="flex items-start gap-1.5 text-xs text-emerald-800 bg-emerald-50/60 p-2 rounded-md border border-emerald-100">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{proj.outcomeAchievement}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1 pt-1">
                  {proj.technologies.map((t) => (
                    <span key={t} className="px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-700 text-[10px] font-mono">
                      {t}
                    </span>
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
