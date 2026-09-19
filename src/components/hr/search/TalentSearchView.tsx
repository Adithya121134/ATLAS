import React, { useState, useEffect, useMemo } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { SkillBadge } from '../shared/SkillBadge';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { CanonicalTalentMatch, AvailabilityStatus } from '../../../types/canonical';
import {
  Search,
  X,
  Plus,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Users,
} from 'lucide-react';

const AVAILABILITY_OPTIONS: { value: AvailabilityStatus; label: string }[] = [
  { value: 'available', label: 'Available Now' },
  { value: 'partially_available', label: 'Partially Available' },
  { value: 'available_soon', label: 'Available Soon' },
  { value: 'fully_allocated', label: 'Fully Allocated' },
];

export function TalentSearchView() {
  const { roles, searchTalent, selectEmployee, employees } = useHR();
  const { navigate } = useEmployee();

  // Parse query string if present
  const roleIdFromUrl = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('roleId') || '';
  }, []);

  const [selectedRole, setSelectedRole] = useState(roleIdFromUrl);
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>([]);
  const [minExp, setMinExp] = useState(0);
  const [selectedAvail, setSelectedAvail] = useState<AvailabilityStatus[]>([]);
  const [reqInput, setReqInput] = useState('');
  const [prefInput, setPrefInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<CanonicalTalentMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<CanonicalTalentMatch | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  // Preload from role
  useEffect(() => {
    if (selectedRole) {
      const role = roles.find((r) => r.id === selectedRole);
      if (role) {
        setRequiredSkills(role.requiredSkills);
        setPreferredSkills(role.preferredSkills);
        setMinExp(role.minExperienceYears);
        const res = searchTalent({
          roleId: role.id,
          requiredSkills: role.requiredSkills,
          preferredSkills: role.preferredSkills,
          minExperienceYears: role.minExperienceYears,
        });
        setResults(res);
        setSearched(true);
      }
    }
  }, [selectedRole, roles, searchTalent]);

  const handleSearch = () => {
    const res = searchTalent({
      roleId: selectedRole || undefined,
      requiredSkills,
      preferredSkills,
      minExperienceYears: minExp,
      availability: selectedAvail.length > 0 ? selectedAvail : undefined,
    });
    setResults(res);
    setSearched(true);
    setSelectedMatch(null);
  };

  const addSkill = (type: 'req' | 'pref') => {
    const input = type === 'req' ? reqInput : prefInput;
    const trimmed = input.trim();
    if (!trimmed) return;

    if (type === 'req' && !requiredSkills.includes(trimmed)) {
      setRequiredSkills([...requiredSkills, trimmed]);
      setReqInput('');
    } else if (type === 'pref' && !preferredSkills.includes(trimmed)) {
      setPreferredSkills([...preferredSkills, trimmed]);
      setPrefInput('');
    }
  };

  const toggleAvail = (v: AvailabilityStatus) => {
    setSelectedAvail((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  };

  return (
    <div id="talent-search-view" className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
          AI Talent Search & Candidate Matching
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed mt-1">
          Evidence-grounded candidate discovery. Scores separate verified skill capability from physical availability.
        </p>
      </div>

      {/* Info Banner */}
      <Surface className="p-3.5 flex items-start gap-2.5 bg-zinc-900 text-white border-zinc-900">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-300 leading-relaxed">
          <strong className="text-white">Evidence-First Matching:</strong> Candidates are evaluated on documented project outcomes, verified coursework, and AI skill validation rather than self-reported keywords.
        </p>
      </Surface>

      {/* Search Criteria Form */}
      <Surface className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900">Role & Skill Requirements</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-xs text-zinc-500 hover:text-zinc-800 flex items-center gap-1 cursor-pointer font-medium"
          >
            {showFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showFilters ? 'Collapse Criteria' : 'Expand Criteria'}</span>
          </button>
        </div>

        {showFilters && (
          <div className="space-y-5">
            {/* Load from role */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">
                Load requirements from active role (optional)
              </label>
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  if (!e.target.value) {
                    setRequiredSkills([]);
                    setPreferredSkills([]);
                    setMinExp(0);
                    setSearched(false);
                  }
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
              >
                <option value="">Custom criteria...</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.title} ({r.department})</option>
                ))}
              </select>
            </div>

            {/* Required & Preferred Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Required */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-700">
                  Required Capabilities (70% weight)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reqInput}
                    onChange={(e) => setReqInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill('req');
                      }
                    }}
                    placeholder="Add required skill (e.g. Java, Python)..."
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => addSkill('req')}
                    className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {requiredSkills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[11px] font-mono">
                      <span>{s}</span>
                      <button onClick={() => setRequiredSkills(requiredSkills.filter((x) => x !== s))} className="cursor-pointer hover:text-zinc-300">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Preferred */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-700">
                  Preferred Capabilities (20% weight)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prefInput}
                    onChange={(e) => setPrefInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill('pref');
                      }
                    }}
                    placeholder="Add preferred skill..."
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => addSkill('pref')}
                    className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {preferredSkills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 text-[11px] font-mono border border-zinc-200">
                      <span>{s}</span>
                      <button onClick={() => setPreferredSkills(preferredSkills.filter((x) => x !== s))} className="cursor-pointer hover:text-rose-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Experience & Availability Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-100">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700">Minimum Experience (years)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={minExp}
                  onChange={(e) => setMinExp(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 shadow-2xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700">Filter By Availability</label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleAvail(opt.value)}
                      className={`px-2.5 py-1 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
                        selectedAvail.includes(opt.value)
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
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

        {/* Submit */}
        <div className="pt-2">
          <button
            onClick={handleSearch}
            disabled={requiredSkills.length === 0}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
          >
            <Search className="w-4 h-4" />
            <span>Search Internal Talent</span>
          </button>
        </div>
      </Surface>

      {/* Results Stream */}
      {searched && (
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Candidates Column */}
          <div className="flex-1 w-full min-w-0 space-y-4">
            <SectionHeader
              title="Matched Candidates"
              count={results.length}
              action={<span className="text-[11px] text-zinc-400 font-mono">Ranked by capability & availability</span>}
            />

            {results.length === 0 ? (
              <Surface className="p-8 text-center text-zinc-400 space-y-2">
                <Search className="w-8 h-8 text-zinc-300 mx-auto" />
                <p className="text-xs font-semibold text-zinc-700">No matching candidates discovered</p>
                <p className="text-[11px] text-zinc-400">Try broadening your required skills or clearing availability constraints.</p>
              </Surface>
            ) : (
              <div className="space-y-3">
                {results.map((match) => (
                  <Surface
                    key={match.employee.id}
                    onClick={() => setSelectedMatch(selectedMatch?.employee.id === match.employee.id ? null : match)}
                    className={`p-4 transition-all cursor-pointer space-y-3 ${
                      selectedMatch?.employee.id === match.employee.id
                        ? 'border-zinc-900 ring-1 ring-zinc-900 bg-zinc-50/50'
                        : 'hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ProfileAvatar name={match.employee.name} size="md" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-zinc-900 truncate">{match.employee.name}</h4>
                          <p className="text-[11px] text-zinc-500 truncate">{match.employee.currentRole} &bull; {match.employee.department}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          match.skillMatchScore >= 80 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                        }`}>
                          {match.skillMatchScore}% match
                        </span>
                        <AvailabilityBadge status={match.availabilityStatus} size="sm" />
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed">{match.explanation}</p>

                    {/* Matched vs Missing Badges */}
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
          </div>

          {/* Detailed Candidate Inspector Panel */}
          {selectedMatch && (
            <aside className="w-full lg:w-96 shrink-0 space-y-4">
              <Surface className="p-5 space-y-5">
                <div className="flex items-start justify-between border-b border-zinc-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900">{selectedMatch.employee.name}</h3>
                    <p className="text-xs text-zinc-500">{selectedMatch.employee.currentRole}</p>
                  </div>
                  <button onClick={() => setSelectedMatch(null)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Score Indicators */}
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                    <span className="text-2xl font-bold font-mono text-zinc-900">{selectedMatch.skillMatchScore}%</span>
                    <p className="text-[10px] text-zinc-400 font-mono uppercase">Skill Evidence Score</p>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                    <span className="text-2xl font-bold font-mono text-emerald-700">{selectedMatch.availabilityScore}%</span>
                    <p className="text-[10px] text-zinc-400 font-mono uppercase">Capacity Readiness</p>
                  </div>
                </div>

                {/* Strengths */}
                {selectedMatch.strengths.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">Demonstrated Strengths</span>
                    <div className="space-y-1 text-xs text-emerald-900">
                      {selectedMatch.strengths.map((s, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gaps */}
                {selectedMatch.gaps.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700">Gaps & Considerations</span>
                    <div className="space-y-1 text-xs text-zinc-700">
                      {selectedMatch.gaps.map((g, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-zinc-600">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span>{g}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    selectEmployee(selectedMatch.employee);
                    navigate(`/hr/talent/${selectedMatch.employee.id}`);
                  }}
                  className="w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  View Full Talent Profile
                </button>
              </Surface>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
