'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, X, Plus, Info, ChevronDown, ChevronUp, ArrowRight, AlertTriangle } from 'lucide-react';
import { mockRoles, getRoleById } from '@/lib/mock-data/roles';
import { searchTalent } from '@/lib/services/talent-search';
import { ProfileAvatar } from '@/components/hr/shared/ProfileAvatar';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';
import { AvailabilityBadge } from '@/components/hr/shared/AvailabilityBadge';
import type { TalentMatch, AvailabilityStatus } from '@/types/hr';

const availabilityOptions: { value: AvailabilityStatus; label: string }[] = [
  { value: 'available', label: 'Available Now' },
  { value: 'partially_available', label: 'Partially Available' },
  { value: 'available_soon', label: 'Available Soon' },
  { value: 'fully_allocated', label: 'Fully Allocated' },
];

function TalentMatchCard({
  match,
  selected,
  onClick,
}: {
  match: TalentMatch;
  selected: boolean;
  onClick: () => void;
}) {
  const { employee, skillMatchScore, availabilityScore, matchedSkills, missingSkills, preferredMatches, experienceCompatibility } = match;

  const scoreColor = skillMatchScore >= 80 ? 'text-green-700 bg-green-50 border-green-200' :
    skillMatchScore >= 60 ? 'text-amber-700 bg-amber-50 border-amber-200' :
    'text-red-700 bg-red-50 border-red-200';

  return (
    <button
      onClick={onClick}
      className={`text-left w-full rounded-xl border p-4 transition-all ${
        selected ? 'border-blue-400 bg-blue-50 shadow-md' : 'border-slate-200 bg-white hover:shadow-md hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <ProfileAvatar name={employee.name} size="md" />
          <div>
            <p className="text-sm font-semibold text-slate-900">{employee.name}</p>
            <p className="text-xs text-slate-500">{employee.currentRole}</p>
            <p className="text-xs text-slate-400">{employee.department}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreColor}`}>
            {skillMatchScore}% match
          </span>
          <AvailabilityBadge status={employee.availability.status} size="sm" />
        </div>
      </div>

      {/* Score bars */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-24 text-slate-500 flex-shrink-0">Skill Match</span>
          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${skillMatchScore >= 80 ? 'bg-green-500' : skillMatchScore >= 60 ? 'bg-amber-500' : 'bg-red-400'}`}
              style={{ width: `${skillMatchScore}%` }}
            />
          </div>
          <span className="text-slate-700 font-medium w-8 text-right">{skillMatchScore}%</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-24 text-slate-500 flex-shrink-0">Availability</span>
          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${availabilityScore >= 80 ? 'bg-green-500' : availabilityScore >= 50 ? 'bg-amber-500' : 'bg-red-400'}`}
              style={{ width: `${availabilityScore}%` }}
            />
          </div>
          <span className="text-slate-700 font-medium w-8 text-right">{availabilityScore}%</span>
        </div>
      </div>

      {/* Matched skills */}
      <div className="space-y-1.5">
        {matchedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {matchedSkills.slice(0, 4).map((s) => (
              <SkillBadge key={s} name={s} variant="matched" />
            ))}
            {matchedSkills.length > 4 && <span className="text-xs text-green-600">+{matchedSkills.length - 4}</span>}
          </div>
        )}
        {missingSkills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {missingSkills.slice(0, 3).map((s) => (
              <SkillBadge key={s} name={s} variant="missing" />
            ))}
            {missingSkills.length > 3 && <span className="text-xs text-red-500">+{missingSkills.length - 3} missing</span>}
          </div>
        )}
      </div>

      {/* Current commitments */}
      <div className="mt-3 border-t border-slate-100 pt-2.5 space-y-1 text-xs">
        {employee.currentProjects[0] && (
          <div className="flex items-center gap-1.5 text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Current: {employee.currentProjects[0].name} ({employee.currentProjects[0].allocation}%)
          </div>
        )}
        {employee.upcomingProjects[0] && (
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
            Upcoming: {employee.upcomingProjects[0].name}
          </div>
        )}
      </div>
    </button>
  );
}

function MatchDetailPanel({ match, onClose }: { match: TalentMatch; onClose: () => void }) {
  const { employee } = match;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">Match Details</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Employee header */}
        <div className="flex items-center gap-3">
          <ProfileAvatar name={employee.name} size="lg" />
          <div>
            <Link href={`/hr/employees/${employee.id}`} className="text-base font-bold text-slate-900 hover:text-blue-600">
              {employee.name}
            </Link>
            <p className="text-sm text-slate-500">{employee.currentRole} · {employee.department}</p>
            <p className="text-xs text-slate-400">{employee.experienceYears} years experience</p>
          </div>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
            <p className={`text-2xl font-bold ${match.skillMatchScore >= 80 ? 'text-green-700' : match.skillMatchScore >= 60 ? 'text-amber-700' : 'text-red-700'}`}>
              {match.skillMatchScore}%
            </p>
            <p className="text-xs text-slate-500">Skill Match</p>
            <p className="text-xs text-slate-400 mt-0.5">AI-Assisted Score</p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
            <AvailabilityBadge status={employee.availability.status} />
            <p className="text-xs text-slate-500 mt-1">Availability</p>
            <p className="text-xs text-slate-400">{employee.availability.availableCapacity}% capacity free</p>
          </div>
        </div>

        {/* Why recommended */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Why Recommended</h4>
          <p className="text-sm text-slate-700 leading-relaxed">{match.explanation}</p>
        </div>

        {/* Strengths */}
        {match.strengths.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Strengths</h4>
            <div className="space-y-1.5">
              {match.strengths.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-green-700">
                  <span className="mt-0.5 flex-shrink-0">✓</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gaps */}
        {match.gaps.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Gaps & Considerations</h4>
            <div className="space-y-1.5">
              {match.gaps.map((g, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-amber-700">
                  <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span>{g}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skill comparison */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Skill Comparison</h4>
          <div className="space-y-1.5">
            {match.matchedSkills.map((s) => (
              <div key={s} className="flex items-center justify-between text-xs">
                <span className="text-slate-700">{s}</span>
                <span className="text-green-700 font-medium">✓ Match</span>
              </div>
            ))}
            {match.missingSkills.map((s) => (
              <div key={s} className="flex items-center justify-between text-xs">
                <span className="text-slate-700">{s}</span>
                <span className="text-red-600 font-medium">△ Gap</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project commitments */}
        {(employee.currentProjects.length > 0 || employee.upcomingProjects.length > 0) && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Project Commitments</h4>
            <div className="space-y-2">
              {employee.currentProjects.map((p) => (
                <div key={p.id} className="rounded-lg border border-blue-200 bg-blue-50 p-2.5 text-xs">
                  <p className="font-medium text-blue-900">{p.name}</p>
                  <p className="text-blue-700">{p.role} · {p.allocation}% until {new Date(p.expectedEndDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
                </div>
              ))}
              {employee.upcomingProjects.map((p) => (
                <div key={p.id} className="rounded-lg border border-purple-200 bg-purple-50 p-2.5 text-xs">
                  <p className="font-medium text-purple-900">{p.name}</p>
                  <p className="text-purple-700">{p.role} · {p.allocation}% from {new Date(p.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex gap-2">
          <Link href={`/hr/employees/${employee.id}`} className="flex-1 text-center rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700">
            View Full Profile
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TalentSearchContent() {
  const searchParams = useSearchParams();
  const roleId = searchParams.get('roleId');

  const [selectedRole, setSelectedRole] = useState(roleId || '');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>([]);
  const [minExp, setMinExp] = useState(0);
  const [selectedAvail, setSelectedAvail] = useState<AvailabilityStatus[]>([]);
  const [reqInput, setReqInput] = useState('');
  const [prefInput, setPrefInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<TalentMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<TalentMatch | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  // Preload from role
  useEffect(() => {
    if (roleId) {
      const role = getRoleById(roleId);
      if (role) {
        setRequiredSkills(role.requiredSkills);
        setPreferredSkills(role.preferredSkills);
        setMinExp(role.minExperienceYears);
        setSelectedRole(roleId);
        handleSearch(role.requiredSkills, role.preferredSkills, role.minExperienceYears, []);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId]);

  function handleSearch(
    req = requiredSkills,
    pref = preferredSkills,
    exp = minExp,
    avail = selectedAvail
  ) {
    const r = searchTalent({
      roleId: selectedRole || undefined,
      requiredSkills: req,
      preferredSkills: pref,
      minExperienceYears: exp,
      availability: avail.length > 0 ? avail : undefined,
    });
    setResults(r);
    setSearched(true);
    setSelectedMatch(null);
  }

  function addSkill(type: 'req' | 'pref') {
    const input = type === 'req' ? reqInput : prefInput;
    if (!input.trim()) return;
    if (type === 'req' && !requiredSkills.includes(input.trim())) {
      setRequiredSkills([...requiredSkills, input.trim()]);
    } else if (type === 'pref' && !preferredSkills.includes(input.trim())) {
      setPreferredSkills([...preferredSkills, input.trim()]);
    }
    type === 'req' ? setReqInput('') : setPrefInput('');
  }

  function toggleAvail(v: AvailabilityStatus) {
    setSelectedAvail((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  }

  const preloadedRole = selectedRole ? getRoleById(selectedRole) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Talent Search</h1>
        <p className="mt-1 text-sm text-slate-500">
          Find the right internal talent for a role or project.
        </p>
      </div>

      {/* Info */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 flex items-start gap-2">
        <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          <strong>AI-Assisted Talent Match Score</strong> — Skill match and availability are shown separately. A high skill match does not automatically mean the employee is practically available for the role.
        </p>
      </div>

      {/* Role Preload */}
      {preloadedRole && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 flex items-center gap-2">
          <span className="text-xs text-green-700">
            ✓ Loaded requirements from: <strong>{preloadedRole.title}</strong> ({preloadedRole.department})
          </span>
          <button
            onClick={() => {
              setSelectedRole('');
              setRequiredSkills([]);
              setPreferredSkills([]);
              setMinExp(0);
              setSearched(false);
            }}
            className="ml-auto text-xs text-green-600 hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {/* Search Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Search Criteria</h2>
          <button onClick={() => setShowFilters(!showFilters)} className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1">
            {showFilters ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {showFilters ? 'Collapse' : 'Expand'}
          </button>
        </div>

        {showFilters && (
          <div className="space-y-4">
            {/* Role preload */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Load from existing role (optional)</label>
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  if (e.target.value) {
                    const role = getRoleById(e.target.value);
                    if (role) {
                      setRequiredSkills(role.requiredSkills);
                      setPreferredSkills(role.preferredSkills);
                      setMinExp(role.minExperienceYears);
                    }
                  }
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:border-blue-400 focus:outline-none"
              >
                <option value="">Custom requirements…</option>
                {mockRoles.map((r) => (
                  <option key={r.id} value={r.id}>{r.title} ({r.department})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Required Skills */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Required Skills (70% weight)</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={reqInput}
                    onChange={(e) => setReqInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill('req'); } }}
                    placeholder="Add required skill…"
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                  />
                  <button onClick={() => addSkill('req')} className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600 hover:bg-slate-200">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {requiredSkills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      {s}
                      <button onClick={() => setRequiredSkills(requiredSkills.filter((x) => x !== s))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Preferred Skills */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Preferred Skills (20% weight)</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={prefInput}
                    onChange={(e) => setPrefInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill('pref'); } }}
                    placeholder="Add preferred skill…"
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                  />
                  <button onClick={() => addSkill('pref')} className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600 hover:bg-slate-200">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {preferredSkills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {s}
                      <button onClick={() => setPreferredSkills(preferredSkills.filter((x) => x !== s))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Min Experience */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Min. Experience (years · 10% weight)</label>
                <input
                  type="number"
                  min={0}
                  value={minExp}
                  onChange={(e) => setMinExp(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>

              {/* Availability */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Availability Filter</label>
                <div className="flex flex-wrap gap-1.5">
                  {availabilityOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => toggleAvail(opt.value)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedAvail.includes(opt.value)
                          ? 'border-blue-400 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-3">
          <button
            onClick={() => handleSearch()}
            disabled={requiredSkills.length === 0}
            className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Search className="h-4 w-4 inline mr-1.5" />
            Search Talent
          </button>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <div className="flex gap-5">
          <div className={`${selectedMatch ? 'flex-1 min-w-0' : 'flex-1'}`}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">
                {results.length} candidate{results.length !== 1 ? 's' : ''} found
                {results.length > 0 && ' · Sorted by skill match score'}
              </p>
            </div>

            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
                <Search className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No matching candidates found.</p>
                <p className="text-xs text-slate-400 mt-1">Try adjusting your required skills or availability filters.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {results.map((match) => (
                  <TalentMatchCard
                    key={match.employee.id}
                    match={match}
                    selected={selectedMatch?.employee.id === match.employee.id}
                    onClick={() => setSelectedMatch(selectedMatch?.employee.id === match.employee.id ? null : match)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selectedMatch && (
            <div className="w-80 flex-shrink-0">
              <MatchDetailPanel match={selectedMatch} onClose={() => setSelectedMatch(null)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TalentSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <div className="text-slate-400 text-sm">Loading talent search…</div>
        </div>
      }
    >
      <TalentSearchContent />
    </Suspense>
  );
}
