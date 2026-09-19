'use client';

import React, { useState } from 'react';
import { FlaskConical, Plus, X, CheckCircle2, AlertTriangle, Users, TrendingUp, Info, ArrowRight, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { runScenarioSimulation } from '@/lib/services/scenario-simulator';
import { ProfileAvatar } from '@/components/hr/shared/ProfileAvatar';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';
import { AvailabilityBadge } from '@/components/hr/shared/AvailabilityBadge';
import type { Scenario, ScenarioResult, ScenarioTeamMember } from '@/types/hr';

// Pre-built example scenarios
const exampleScenarios: Partial<Scenario>[] = [
  {
    projectName: 'AI Customer Support Platform',
    projectDescription: 'Build an AI-powered customer support platform with LLM-based routing, knowledge retrieval, and human escalation.',
    department: 'Engineering',
    startDate: '2026-10-01',
    endDate: '2026-12-31',
    requiredSkills: ['Python', 'LLM Integration', 'React', 'AWS', 'FastAPI'],
    preferredSkills: ['Vector Search', 'MLOps', 'TypeScript'],
    requiredCapabilities: ['Technical Leadership', 'Product Thinking'],
    preferredCapabilities: ['Mentoring'],
    desiredTeamSize: 4,
  },
  {
    projectName: 'MLOps Pipeline Build-out',
    projectDescription: 'Build a production-grade MLOps platform including model registry, CI/CD for ML, monitoring, and feature store.',
    department: 'AI & Data',
    startDate: '2026-11-01',
    endDate: '2027-04-30',
    requiredSkills: ['Python', 'Docker', 'Kubernetes', 'MLOps', 'CI/CD'],
    preferredSkills: ['AWS', 'Machine Learning', 'Terraform'],
    requiredCapabilities: ['ML Infrastructure'],
    preferredCapabilities: ['ML Pipeline Engineering'],
    desiredTeamSize: 3,
  },
];

function recommendationIcon(type: string) {
  switch (type) {
    case 'upskill': return '📈';
    case 'internal_mentor': return '🎓';
    case 'external_hire': return '🌐';
    default: return '🔍';
  }
}

export default function ScenarioSimulatorPage() {
  const [form, setForm] = useState<Partial<Scenario>>({
    projectName: '',
    projectDescription: '',
    department: '',
    startDate: '',
    endDate: '',
    requiredSkills: [],
    preferredSkills: [],
    requiredCapabilities: [],
    preferredCapabilities: [],
    desiredTeamSize: 4,
  });

  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [inputs, setInputs] = useState({ reqSkill: '', prefSkill: '', reqCap: '', prefCap: '' });

  function addTag(field: keyof typeof inputs, formKey: keyof Scenario) {
    const val = inputs[field].trim();
    if (!val) return;
    const arr = (form[formKey] as string[]) || [];
    if (!arr.includes(val)) {
      setForm({ ...form, [formKey]: [...arr, val] });
    }
    setInputs({ ...inputs, [field]: '' });
  }

  function removeTag(formKey: keyof Scenario, val: string) {
    setForm({ ...form, [formKey]: ((form[formKey] as string[]) || []).filter((x) => x !== val) });
  }

  function loadExample(ex: Partial<Scenario>) {
    setForm({ ...ex, id: 'custom' });
    setResult(null);
    setErrors({});
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.projectName?.trim()) errs.projectName = 'Project name is required.';
    if (!form.startDate) errs.startDate = 'Start date is required.';
    if (!form.endDate) errs.endDate = 'End date is required.';
    if (!form.requiredSkills?.length) errs.requiredSkills = 'At least one required skill is needed.';
    if (!form.desiredTeamSize || form.desiredTeamSize < 1) errs.desiredTeamSize = 'Team size must be at least 1.';
    return errs;
  }

  function handleSimulate() {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    const scenario: Scenario = {
      id: 'sim_' + Date.now(),
      projectName: form.projectName!,
      projectDescription: form.projectDescription || '',
      department: form.department,
      startDate: form.startDate!,
      endDate: form.endDate!,
      requiredSkills: form.requiredSkills || [],
      preferredSkills: form.preferredSkills || [],
      requiredCapabilities: form.requiredCapabilities || [],
      preferredCapabilities: form.preferredCapabilities || [],
      desiredTeamSize: form.desiredTeamSize || 4,
    };

    setResult(runScenarioSimulation(scenario));
  }

  const departments = ['Engineering', 'AI & Data', 'Product', 'Infrastructure', 'Design', 'Operations'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FlaskConical className="h-5 w-5 text-teal-600" />
          <h1 className="text-2xl font-bold text-slate-900">Scenario Simulator</h1>
        </div>
        <p className="text-sm text-slate-500">
          AI-assisted project staffing simulation — assemble an internal team for a future project, accounting for skills, hidden capabilities, and availability.
        </p>
      </div>

      {/* Info Banner */}
      <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 flex items-start gap-2">
        <Info className="h-4 w-4 text-teal-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-teal-700">
          <strong>Demo simulation</strong> — Results are heuristic estimates based on skill matching, hidden capability discovery, and availability analysis. Not scientifically validated workforce planning.
        </p>
      </div>

      {/* Example scenarios */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Load Example Scenario</p>
        <div className="flex flex-wrap gap-2">
          {exampleScenarios.map((ex) => (
            <button
              key={ex.projectName}
              onClick={() => loadExample(ex)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300"
            >
              {ex.projectName}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-6 ${result ? 'lg:grid-cols-2' : ''}`}>
        {/* Form */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Project Details</h2>

          {/* Project Name */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Project Name *</label>
            <input
              type="text"
              value={form.projectName}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              placeholder="e.g. AI Customer Support Platform"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            />
            {errors.projectName && <p className="text-xs text-red-600 mt-1">{errors.projectName}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Project Description</label>
            <textarea
              value={form.projectDescription}
              onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
              rows={3}
              placeholder="Describe the project goals and context…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none focus:border-blue-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              >
                <option value="">Any</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Team Size *</label>
              <input
                type="number"
                min={1} max={12}
                value={form.desiredTeamSize}
                onChange={(e) => setForm({ ...form, desiredTeamSize: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              />
              {errors.desiredTeamSize && <p className="text-xs text-red-600 mt-1">{errors.desiredTeamSize}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Start Date *</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              />
              {errors.startDate && <p className="text-xs text-red-600 mt-1">{errors.startDate}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">End Date *</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              />
              {errors.endDate && <p className="text-xs text-red-600 mt-1">{errors.endDate}</p>}
            </div>
          </div>

          {/* Required Skills */}
          {[
            { label: 'Required Skills *', inputKey: 'reqSkill' as const, formKey: 'requiredSkills' as keyof Scenario, variant: 'matched' as const, errorKey: 'requiredSkills' },
            { label: 'Preferred Skills', inputKey: 'prefSkill' as const, formKey: 'preferredSkills' as keyof Scenario, variant: 'sm' as const },
            { label: 'Required Capabilities', inputKey: 'reqCap' as const, formKey: 'requiredCapabilities' as keyof Scenario, variant: 'hidden' as const },
            { label: 'Preferred Capabilities', inputKey: 'prefCap' as const, formKey: 'preferredCapabilities' as keyof Scenario, variant: 'transferable' as const },
          ].map(({ label, inputKey, formKey, variant, errorKey }) => (
            <div key={label}>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={inputs[inputKey]}
                  onChange={(e) => setInputs({ ...inputs, [inputKey]: e.target.value })}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(inputKey, formKey); } }}
                  placeholder="Type and press Enter…"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                />
                <button onClick={() => addTag(inputKey, formKey)} className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600 hover:bg-slate-200">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {errorKey && errors[errorKey] && <p className="text-xs text-red-600 mb-1">{errors[errorKey]}</p>}
              <div className="flex flex-wrap gap-1.5">
                {((form[formKey] as string[]) || []).map((val) => (
                  <span key={val} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    variant === 'matched' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                    variant === 'hidden' ? 'border-amber-200 bg-amber-50 text-amber-700' :
                    variant === 'transferable' ? 'border-violet-200 bg-violet-50 text-violet-700' :
                    'border-slate-200 bg-slate-100 text-slate-600'
                  }`}>
                    {val}
                    <button onClick={() => removeTag(formKey, val)}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={handleSimulate}
            className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <FlaskConical className="h-4 w-4 inline mr-1.5" />
            Run Simulation
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-4">
            {/* Summary */}
            <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
              <h2 className="text-base font-semibold text-teal-900 mb-1">Simulation: {result.scenario.projectName}</h2>
              <p className="text-xs text-teal-600 mb-3">AI-assisted project staffing simulation · Demo data</p>
              <div className="flex gap-4 mb-3">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${result.coveragePercentage >= 80 ? 'text-green-700' : result.coveragePercentage >= 60 ? 'text-amber-700' : 'text-red-700'}`}>
                    {result.coveragePercentage}%
                  </p>
                  <p className="text-xs text-teal-700">Team Coverage</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-700">{result.recommendedTeam.length}</p>
                  <p className="text-xs text-teal-700">Team Members</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{result.skillGaps.length}</p>
                  <p className="text-xs text-teal-700">Skill Gaps</p>
                </div>
              </div>

              {/* Insights */}
              <div className="space-y-1.5">
                {result.insights.map((insight, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-teal-800">
                    <ChevronRight className="h-3 w-3 flex-shrink-0 mt-0.5" />
                    {insight}
                  </div>
                ))}
              </div>
            </div>

            {/* Team Members */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-500" />
                Recommended Team
              </h3>
              <div className="space-y-3">
                {result.recommendedTeam.map((member, idx) => (
                  <TeamMemberCard key={member.employee.id} member={member} rank={idx + 1} />
                ))}
              </div>
            </div>

            {/* Skill Coverage */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Team Skill Coverage</h3>
              <div className="grid grid-cols-2 gap-2">
                {result.teamSkillCoverage.map((cov) => (
                  <div key={cov.skill} className={`flex items-center gap-2 rounded-lg p-2 text-xs ${cov.covered ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                    {cov.covered ? <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" /> : <X className="h-3.5 w-3.5 flex-shrink-0" />}
                    <span className="font-medium">{cov.skill}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Recommended Actions</h3>
                <div className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
                      <span className="text-lg">{recommendationIcon(rec.type)}</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{rec.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{rec.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/hr/talent-search" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    Find More Internal Talent <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TeamMemberCard({ member, rank }: { member: ScenarioTeamMember; rank: number }) {
  const { employee, contributionScore } = member;

  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
      <div className="flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 w-4">#{rank}</span>
          <ProfileAvatar name={employee.name} size="sm" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/hr/employees/${employee.id}`} className="text-sm font-semibold text-slate-900 hover:text-blue-600">
              {employee.name}
            </Link>
            <p className="text-xs text-slate-500">{employee.currentRole}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`text-sm font-bold ${contributionScore >= 80 ? 'text-green-700' : contributionScore >= 60 ? 'text-amber-700' : 'text-slate-700'}`}>
              {contributionScore}%
            </span>
            <AvailabilityBadge status={employee.availability.status} size="sm" />
          </div>
        </div>

        <p className="text-xs text-slate-600 mt-1 mb-1.5 italic">{member.recommendedContribution}</p>

        <div className="flex flex-wrap gap-1">
          {member.matchedSkills.slice(0, 3).map((s) => (
            <SkillBadge key={s} name={s} variant="matched" />
          ))}
        </div>

        {member.currentCommitment && (
          <p className="text-xs text-amber-600 mt-1.5">
            ⚠ Currently: {member.currentCommitment}
          </p>
        )}
        {member.upcomingCommitment && (
          <p className="text-xs text-purple-600 mt-0.5">
            → Upcoming: {member.upcomingCommitment}
          </p>
        )}
      </div>
    </div>
  );
}
