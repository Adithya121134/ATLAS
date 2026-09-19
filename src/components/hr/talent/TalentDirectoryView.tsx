import React, { useState, useMemo } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { SkillBadge } from '../shared/SkillBadge';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { CanonicalEmployee, AvailabilityStatus } from '../../../types/canonical';
import {
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Users,
  Briefcase,
  Sparkles,
} from 'lucide-react';

const AVAILABILITY_OPTIONS: { value: AvailabilityStatus; label: string }[] = [
  { value: 'available', label: 'Available Now' },
  { value: 'partially_available', label: 'Partially Available' },
  { value: 'available_soon', label: 'Available Soon' },
  { value: 'fully_allocated', label: 'Fully Allocated' },
];

const EXPERIENCE_RANGES = [
  { label: '0–2 years', min: 0, max: 2 },
  { label: '2–5 years', min: 2, max: 5 },
  { label: '5–8 years', min: 5, max: 8 },
  { label: '8+ years', min: 8, max: 99 },
];

export function TalentDirectoryView() {
  const { employees, selectEmployee, loadDemoWorkforceRoster } = useHR();
  const { navigate } = useEmployee();

  const [search, setSearch] = useState('');
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
  const [selectedAvail, setSelectedAvail] = useState<AvailabilityStatus[]>([]);
  const [selectedExpRange, setSelectedExpRange] = useState<number | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(true);

  // Extract unique departments & skills from workforce
  const allDepartments = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.department).filter(Boolean))).sort();
  }, [employees]);

  const allSkills = useMemo(() => {
    const set = new Set<string>();
    employees.forEach((e) => {
      e.skills.forEach((s) => set.add(s.name));
    });
    return Array.from(set).sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          emp.name.toLowerCase().includes(q) ||
          emp.currentRole.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.skills.some((s) => s.name.toLowerCase().includes(q)) ||
          emp.projects.some((p) => p.projectName.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (selectedDepts.length > 0 && !selectedDepts.includes(emp.department)) return false;
      if (selectedAvail.length > 0 && !selectedAvail.includes(emp.availability.status)) return false;
      if (selectedExpRange !== null) {
        const range = EXPERIENCE_RANGES[selectedExpRange];
        if (emp.experienceYears < range.min || emp.experienceYears > range.max) return false;
      }
      if (selectedSkills.length > 0) {
        const empSkillNames = emp.skills.map((s) => s.name.toLowerCase());
        if (!selectedSkills.every((s) => empSkillNames.includes(s.toLowerCase()))) return false;
      }
      return true;
    });
  }, [employees, search, selectedDepts, selectedAvail, selectedExpRange, selectedSkills]);

  const activeFilterCount =
    selectedDepts.length + selectedAvail.length + (selectedExpRange !== null ? 1 : 0) + selectedSkills.length;

  const handleOpenDetail = (emp: CanonicalEmployee) => {
    selectEmployee(emp);
    navigate(`/hr/talent/${emp.id}`);
  };

  const toggleDept = (dept: string) => {
    setSelectedDepts((prev) => (prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]));
  };

  const toggleAvail = (avail: AvailabilityStatus) => {
    setSelectedAvail((prev) => (prev.includes(avail) ? prev.filter((a) => a !== avail) : [...prev, avail]));
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const clearAllFilters = () => {
    setSearch('');
    setSelectedDepts([]);
    setSelectedAvail([]);
    setSelectedExpRange(null);
    setSelectedSkills([]);
  };

  return (
    <div id="talent-directory-view" className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Workforce Talent Directory
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed mt-1">
            Search verified capabilities, explore project deliverables, and track availability across the engineering organization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 font-semibold border border-zinc-200">
            {filteredEmployees.length} of {employees.length} talent profiles
          </span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by name, role, department, verified capability, or project deliverable..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-2xs ${
            activeFilterCount > 0 ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-white text-zinc-900 text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          {selectedDepts.map((d) => (
            <span key={d} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 text-[11px] font-mono border border-zinc-200">
              {d}
              <button onClick={() => toggleDept(d)} className="cursor-pointer hover:text-rose-600"><X className="w-3 h-3" /></button>
            </span>
          ))}
          {selectedAvail.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 text-[11px] font-mono border border-zinc-200">
              {AVAILABILITY_OPTIONS.find((o) => o.value === a)?.label}
              <button onClick={() => toggleAvail(a)} className="cursor-pointer hover:text-rose-600"><X className="w-3 h-3" /></button>
            </span>
          ))}
          {selectedSkills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-mono border border-indigo-200">
              {s}
              <button onClick={() => toggleSkill(s)} className="cursor-pointer hover:text-rose-600"><X className="w-3 h-3" /></button>
            </span>
          ))}
          <button onClick={clearAllFilters} className="text-xs text-zinc-400 hover:text-rose-600 underline cursor-pointer ml-2">
            Clear all
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Filters Sidebar */}
        {showFilters && (
          <aside className="w-full lg:w-60 space-y-6 shrink-0 bg-white p-4 rounded-xl border border-zinc-200/80">
            {/* Department */}
            {allDepartments.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Department</span>
                <div className="space-y-1">
                  {allDepartments.map((dept) => (
                    <label key={dept} className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-900">
                      <input
                        type="checkbox"
                        checked={selectedDepts.includes(dept)}
                        onChange={() => toggleDept(dept)}
                        className="rounded border-zinc-300 text-zinc-900"
                      />
                      <span>{dept}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Availability</span>
              <div className="space-y-1">
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-900">
                    <input
                      type="checkbox"
                      checked={selectedAvail.includes(opt.value)}
                      onChange={() => toggleAvail(opt.value)}
                      className="rounded border-zinc-300 text-zinc-900"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Experience</span>
              <div className="space-y-1">
                {EXPERIENCE_RANGES.map((range, idx) => (
                  <label key={range.label} className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-900">
                    <input
                      type="radio"
                      name="expRange"
                      checked={selectedExpRange === idx}
                      onChange={() => setSelectedExpRange(selectedExpRange === idx ? null : idx)}
                      className="border-zinc-300 text-zinc-900"
                    />
                    <span>{range.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Top Skills */}
            {allSkills.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Capabilities</span>
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                  {allSkills.slice(0, 15).map((skill) => (
                    <label key={skill} className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-900">
                      <input
                        type="checkbox"
                        checked={selectedSkills.includes(skill)}
                        onChange={() => toggleSkill(skill)}
                        className="rounded border-zinc-300 text-zinc-900"
                      />
                      <span>{skill}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Talent Grid */}
        <div className="flex-1 w-full min-w-0">
          {filteredEmployees.length === 0 ? (
            <Surface className="p-12 text-center text-zinc-400 space-y-3">
              <Users className="w-10 h-10 text-zinc-300 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-zinc-800">No matching employees found</p>
                <p className="text-xs text-zinc-500">
                  {employees.length === 0
                    ? 'Workforce intelligence will populate as employees join the platform and document evidence.'
                    : 'Try clearing your search query or adjusting your filters.'}
                </p>
              </div>
              {employees.length === 0 && (
                <button
                  onClick={loadDemoWorkforceRoster}
                  className="mt-3 px-3.5 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-zinc-800"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Populate Demo Workforce Roster</span>
                </button>
              )}
            </Surface>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredEmployees.map((emp) => {
                const currentProj = emp.currentProjects[0];
                const validatedSkills = emp.skills.filter(
                  (s) => s.validationStatus === 'assessment_verified' || s.validationStatus === 'outcome_verified'
                );

                return (
                  <Surface
                    key={emp.id}
                    className="p-4 hover:border-zinc-300 transition-all cursor-pointer flex flex-col justify-between space-y-4"
                    onClick={() => handleOpenDetail(emp)}
                  >
                    {/* Top Identity */}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <ProfileAvatar name={emp.name} size="md" />
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-zinc-900 truncate hover:text-indigo-600">
                              {emp.name}
                            </h3>
                            <p className="text-[11px] text-zinc-500 truncate">{emp.currentRole}</p>
                            <p className="text-[10px] text-zinc-400 truncate">{emp.department}</p>
                          </div>
                        </div>
                        <AvailabilityBadge status={emp.availability.status} size="sm" />
                      </div>

                      {/* Experience & Verified Count */}
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono border-t border-zinc-100 pt-2">
                        <span>{emp.experienceYears} yrs experience</span>
                        <span className="font-semibold text-emerald-700">
                          {validatedSkills.length} verified signal{validatedSkills.length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Capabilities */}
                      <div className="flex flex-wrap gap-1">
                        {emp.skills.slice(0, 3).map((s) => (
                          <SkillBadge
                            key={s.name}
                            name={s.name}
                            variant={s.validationStatus === 'assessment_verified' ? 'matched' : 'default'}
                          />
                        ))}
                        {emp.skills.length > 3 && (
                          <span className="text-[10px] text-zinc-400 font-mono self-center">
                            +{emp.skills.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Hidden Signals */}
                      {emp.hiddenCapabilities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {emp.hiddenCapabilities.slice(0, 1).map((c) => (
                            <SkillBadge key={c.name} name={c.name} variant="hidden" />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Deliverable Commitment */}
                    <div className="border-t border-zinc-100 pt-2.5 space-y-1.5 text-[11px]">
                      {currentProj ? (
                        <div className="flex items-center justify-between text-zinc-600">
                          <span className="truncate">Active: {currentProj.name}</span>
                          <span className="font-mono text-zinc-400 shrink-0 ml-2">{currentProj.allocation}%</span>
                        </div>
                      ) : (
                        <span className="text-emerald-600 font-medium">Immediate capacity available</span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(emp);
                        }}
                        className="w-full mt-2 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Inspect Talent Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Surface>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
