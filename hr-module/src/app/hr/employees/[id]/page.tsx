import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Zap,
  BookOpen,
  Award,
  ChevronRight,
  Lightbulb,
  TrendingUp,
  Search,
} from 'lucide-react';
import { getEmployeeById } from '@/lib/mock-data/employees';
import { ProfileAvatar } from '@/components/hr/shared/ProfileAvatar';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';
import { AvailabilityBadge } from '@/components/hr/shared/AvailabilityBadge';
import type { Project, Skill, HiddenCapability } from '@/types/hr';

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', day: 'numeric' });
}

function AllocationBar({ value, label, color = 'bg-blue-500' }: { value: number; label: string; color?: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-600 mb-1">
        <span>{label}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function ProjectCard({ project, type }: { project: Project; type: 'completed' | 'current' | 'upcoming' }) {
  const config = {
    completed: { dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600 border-slate-200', label: 'Completed', dateLabel: 'Completed' },
    current: { dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700 border-blue-200', label: 'In Progress', dateLabel: 'Expected End' },
    upcoming: { dot: 'bg-purple-500', badge: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Upcoming', dateLabel: 'Planned Start' },
  }[type];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className={`mt-1.5 h-2 w-2 rounded-full flex-shrink-0 ${config.dot}`} />
          <div>
            <h4 className="text-sm font-semibold text-slate-900">{project.name}</h4>
            <p className="text-xs text-slate-500">{project.role}</p>
          </div>
        </div>
        <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium flex-shrink-0 ${config.badge}`}>
          {config.label}
        </span>
      </div>

      <p className="text-xs text-slate-600 leading-relaxed pl-4">{project.description}</p>

      <div className="pl-4 flex flex-wrap gap-3 text-xs text-slate-500">
        {type !== 'completed' && (
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <strong>{project.allocation}%</strong> allocation
          </span>
        )}
        {project.teamSize && (
          <span>{project.teamSize} team members</span>
        )}
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {type === 'upcoming' ? formatDate(project.startDate) : formatDate(project.expectedEndDate)}
        </span>
      </div>

      {project.achievements && project.achievements.length > 0 && (
        <div className="pl-4 space-y-1">
          {project.achievements.map((a) => (
            <div key={a} className="flex items-start gap-1.5 text-xs text-green-700">
              <CheckCircle2 className="h-3 w-3 flex-shrink-0 mt-0.5" />
              {a}
            </div>
          ))}
        </div>
      )}

      <div className="pl-4 flex flex-wrap gap-1">
        {project.skills.map((s) => (
          <SkillBadge key={s} name={s} />
        ))}
      </div>
    </div>
  );
}

function SkillRow({ skill }: { skill: Skill }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SkillBadge name={skill.name} category={skill.category} />
          <span className="text-xs text-slate-400 capitalize">{skill.category}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>Proficiency: <strong className="text-slate-700">{skill.proficiency}%</strong></span>
          <span>Confidence: <strong className="text-slate-700">{skill.confidence}%</strong></span>
        </div>
      </div>
      <div className="flex gap-3">
        <div className="flex-1">
          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full rounded-full bg-blue-500" style={{ width: `${skill.proficiency}%` }} />
          </div>
        </div>
      </div>
      {skill.evidence && (
        <p className="text-xs text-slate-500 italic">"{skill.evidence}"</p>
      )}
    </div>
  );
}

function CapabilityCard({ cap, label }: { cap: HiddenCapability; label: string }) {
  const typeConfig = {
    hidden: { badge: 'bg-amber-50 text-amber-700 border-amber-200', bg: 'bg-amber-50 border-amber-200' },
    transferable: { badge: 'bg-violet-50 text-violet-700 border-violet-200', bg: 'bg-violet-50 border-violet-200' },
    potential: { badge: 'bg-teal-50 text-teal-700 border-teal-200', bg: 'bg-teal-50 border-teal-200' },
    explicit: { badge: 'bg-blue-50 text-blue-700 border-blue-200', bg: 'bg-blue-50 border-blue-200' },
  }[cap.type];

  return (
    <div className={`rounded-lg border p-3 space-y-2 ${typeConfig.bg}`}>
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900">{cap.name}</h4>
        <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${typeConfig.badge}`}>
          {label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Confidence:</span>
        <div className="flex-1 h-1.5 rounded-full bg-white/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-slate-400"
            style={{ width: `${cap.confidence}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-slate-700">{cap.confidence}%</span>
      </div>
      {cap.evidence && (
        <div className="flex items-start gap-1.5">
          <Zap className="h-3 w-3 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-600 italic">"{cap.evidence}"</p>
        </div>
      )}
    </div>
  );
}

export default async function EmployeeProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = getEmployeeById(id);
  if (!employee) notFound();

  const { availability } = employee;

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link href="/hr/employees" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Directory
      </Link>

      {/* Hero Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-5">
          <ProfileAvatar name={employee.name} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{employee.name}</h1>
                <p className="text-slate-600">{employee.currentRole}</p>
                <p className="text-sm text-slate-400">{employee.department} · {employee.experienceYears} years exp.</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <AvailabilityBadge status={availability.status} />
                <span className="text-xs text-slate-500">
                  Profile Strength: <strong>{employee.profileStrength}%</strong>
                </span>
              </div>
            </div>

            {/* Availability Bars */}
            <div className="mt-4 grid grid-cols-3 gap-4">
              <AllocationBar value={availability.currentAllocation} label="Current Allocation" color="bg-blue-500" />
              <AllocationBar value={availability.upcomingAllocation} label="Upcoming Allocation" color="bg-purple-500" />
              <AllocationBar value={availability.availableCapacity} label="Available Capacity" color="bg-green-500" />
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              * Estimated availability — based on current and upcoming project commitments. Demo data.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/hr/talent-search?skill=${employee.skills[0]?.name}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Search className="h-3.5 w-3.5" /> Find Similar Talent
          </Link>
          <Link
            href="/hr/talent-search"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Match to Role
          </Link>
        </div>
      </div>

      {/* Capability Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Capability Summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
              Explicit Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {employee.skills.slice(0, 5).map((s) => (
                <SkillBadge key={s.name} name={s.name} category={s.category} />
              ))}
              {employee.skills.length > 5 && (
                <span className="text-xs text-slate-400 self-center">+{employee.skills.length - 5}</span>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
              Transferable Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {employee.transferableSkills.length > 0 ? (
                employee.transferableSkills.map((s) => (
                  <SkillBadge key={s.name} name={s.name} variant="transferable" />
                ))
              ) : (
                <span className="text-xs text-slate-400">None identified</span>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
              Hidden Capabilities
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {employee.hiddenCapabilities.length > 0 ? (
                employee.hiddenCapabilities.map((s) => (
                  <SkillBadge key={s.name} name={s.name} variant="hidden" />
                ))
              ) : (
                <span className="text-xs text-slate-400">None identified</span>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
              Potential Capabilities
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {employee.potentialCapabilities.length > 0 ? (
                employee.potentialCapabilities.map((s) => (
                  <SkillBadge key={s.name} name={s.name} variant="transferable" />
                ))
              ) : (
                <span className="text-xs text-slate-400">None identified</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Skills Detail */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Skill Profile</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {employee.skills.map((skill) => (
            <SkillRow key={skill.name} skill={skill} />
          ))}
        </div>
      </div>

      {/* Hidden Capabilities Detail */}
      {(employee.hiddenCapabilities.length > 0 ||
        employee.transferableSkills.length > 0 ||
        employee.potentialCapabilities.length > 0) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-semibold text-slate-900">Hidden & Transferable Capabilities</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            All capabilities below are inferred from documented project history, work evidence, and responsibilities — not invented.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {employee.hiddenCapabilities.map((cap) => (
              <CapabilityCard key={cap.name} cap={cap} label="Hidden" />
            ))}
            {employee.transferableSkills.map((cap) => (
              <CapabilityCard key={cap.name} cap={cap} label="Transferable" />
            ))}
            {employee.potentialCapabilities.map((cap) => (
              <CapabilityCard key={cap.name} cap={cap} label="Potential" />
            ))}
          </div>
        </div>
      )}

      {/* Project History — Completed */}
      {employee.completedProjects.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">Completed Projects</h2>
            <span className="ml-auto text-xs text-slate-400">{employee.completedProjects.length} project{employee.completedProjects.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="space-y-3">
            {employee.completedProjects.map((p) => (
              <ProjectCard key={p.id} project={p} type="completed" />
            ))}
          </div>
        </div>
      )}

      {/* Project History — Current */}
      {employee.currentProjects.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-blue-500" />
            <h2 className="text-base font-semibold text-slate-900">Current Projects</h2>
            <span className="ml-2 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-xs font-medium text-blue-700">Active</span>
          </div>
          <div className="space-y-3">
            {employee.currentProjects.map((p) => (
              <ProjectCard key={p.id} project={p} type="current" />
            ))}
          </div>
        </div>
      )}

      {/* Project History — Upcoming */}
      {employee.upcomingProjects.length > 0 && (
        <div className="rounded-xl border border-purple-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-4 w-4 text-purple-500" />
            <h2 className="text-base font-semibold text-slate-900">Upcoming Projects</h2>
            <span className="ml-2 rounded-full bg-purple-50 border border-purple-200 px-2 py-0.5 text-xs font-medium text-purple-700">Committed</span>
          </div>
          <div className="space-y-3">
            {employee.upcomingProjects.map((p) => (
              <ProjectCard key={p.id} project={p} type="upcoming" />
            ))}
          </div>
        </div>
      )}

      {/* Certifications & Learning */}
      {(employee.certifications.length > 0 || employee.learningActivities.length > 0) && (
        <div className="grid gap-6 sm:grid-cols-2">
          {employee.certifications.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Award className="h-4 w-4 text-amber-500" />
                <h2 className="text-base font-semibold text-slate-900">Certifications</h2>
              </div>
              <div className="space-y-3">
                {employee.certifications.map((cert) => (
                  <div key={cert.name} className="rounded-lg border border-slate-100 p-3">
                    <p className="text-sm font-medium text-slate-900">{cert.name}</p>
                    <p className="text-xs text-slate-500">{cert.issuer} · {formatDate(cert.issuedDate)}</p>
                    {cert.expiryDate && (
                      <p className="text-xs text-slate-400">Expires: {formatDate(cert.expiryDate)}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {cert.skills.map((s) => (
                        <SkillBadge key={s} name={s} variant="sm" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {employee.learningActivities.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-4 w-4 text-blue-500" />
                <h2 className="text-base font-semibold text-slate-900">Learning Activities</h2>
              </div>
              <div className="space-y-3">
                {employee.learningActivities.map((act) => (
                  <div key={act.title} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-medium text-slate-900">{act.title}</p>
                      {act.inProgress && (
                        <span className="rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-xs text-blue-700">In Progress</span>
                      )}
                    </div>
                    {act.provider && <p className="text-xs text-slate-500">{act.provider}</p>}
                    {act.completedDate && <p className="text-xs text-slate-400">Completed: {formatDate(act.completedDate)}</p>}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {act.skills.map((s) => (
                        <SkillBadge key={s} name={s} variant="sm" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
