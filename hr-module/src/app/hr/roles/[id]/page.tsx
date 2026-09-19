import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Users, Clock, CheckCircle2 } from 'lucide-react';
import { getRoleById } from '@/lib/mock-data/roles';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';

const statusConfig: Record<string, { label: string; badge: string }> = {
  open: { label: 'Open', badge: 'text-green-700 bg-green-50 border-green-200' },
  on_hold: { label: 'On Hold', badge: 'text-amber-700 bg-amber-50 border-amber-200' },
  filled: { label: 'Filled', badge: 'text-slate-600 bg-slate-100 border-slate-200' },
  closed: { label: 'Closed', badge: 'text-slate-500 bg-slate-50 border-slate-200' },
};

export default async function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const role = getRoleById(id);
  if (!role) notFound();

  const cfg = statusConfig[role.status];

  return (
    <div className="space-y-6 max-w-3xl">
      <Link href="/hr/roles" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Roles
      </Link>

      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{role.title}</h1>
            <p className="text-slate-500">{role.department}</p>
          </div>
          <span className={`rounded-full border px-3 py-1 text-sm font-medium ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed mb-4">{role.description}</p>

        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Experience</p>
            <p className="font-medium text-slate-900">{role.minExperienceYears}+ years</p>
          </div>
          {role.startDate && (
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Start Date</p>
              <p className="font-medium text-slate-900">
                {new Date(role.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          )}
          {role.duration && (
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Duration</p>
              <p className="font-medium text-slate-900">{role.duration}</p>
            </div>
          )}
          {role.allocationRequired && (
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Allocation</p>
              <p className="font-medium text-slate-900">{role.allocationRequired}%</p>
            </div>
          )}
        </div>

        {role.potentialMatches !== undefined && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <p className="text-sm text-blue-800">
                <strong>{role.potentialMatches} potential internal match{role.potentialMatches !== 1 ? 'es' : ''}</strong> found in the workforce
              </p>
            </div>
            <Link
              href={`/hr/talent-search?roleId=${role.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              Find Talent <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Required Skills */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Required Skills</h2>
        <div className="flex flex-wrap gap-2">
          {role.requiredSkills.map((s) => (
            <SkillBadge key={s} name={s} />
          ))}
        </div>
      </div>

      {role.preferredSkills.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Preferred Skills</h2>
          <div className="flex flex-wrap gap-2">
            {role.preferredSkills.map((s) => (
              <SkillBadge key={s} name={s} variant="sm" />
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      {role.status === 'open' && (
        <div className="flex gap-3">
          <Link
            href={`/hr/talent-search?roleId=${role.id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Find Internal Talent <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/hr/scenario-simulator"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Run Scenario Simulation
          </Link>
        </div>
      )}
    </div>
  );
}
