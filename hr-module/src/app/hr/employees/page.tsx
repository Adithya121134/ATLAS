'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, X, SlidersHorizontal, ChevronDown, ChevronUp, ArrowRight, Users } from 'lucide-react';
import { mockEmployees, getAllDepartments, getAllRoles, getAllSkills } from '@/lib/mock-data/employees';
import { ProfileAvatar } from '@/components/hr/shared/ProfileAvatar';
import { SkillBadge } from '@/components/hr/shared/SkillBadge';
import { AvailabilityBadge } from '@/components/hr/shared/AvailabilityBadge';
import type { Employee, AvailabilityStatus } from '@/types/hr';

const departments = getAllDepartments();
const roles = getAllRoles();
const allSkillsList = getAllSkills();

const availabilityOptions: { value: AvailabilityStatus; label: string }[] = [
  { value: 'available', label: 'Available Now' },
  { value: 'partially_available', label: 'Partially Available' },
  { value: 'fully_allocated', label: 'Fully Allocated' },
  { value: 'available_soon', label: 'Available Soon' },
];

const experienceRanges = [
  { label: '0–2 years', min: 0, max: 2 },
  { label: '2–5 years', min: 2, max: 5 },
  { label: '5–8 years', min: 5, max: 8 },
  { label: '8+ years', min: 8, max: 99 },
];

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-1 text-xs font-medium">
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:text-blue-900">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function EmployeeCard({ employee }: { employee: Employee }) {
  const topSkills = employee.skills.slice(0, 3);
  const currentProject = employee.currentProjects[0];
  const upcomingProject = employee.upcomingProjects[0];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 hover:shadow-md hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <ProfileAvatar name={employee.name} size="md" />
          <div>
            <Link href={`/hr/employees/${employee.id}`} className="text-sm font-semibold text-slate-900 hover:text-blue-600">
              {employee.name}
            </Link>
            <p className="text-xs text-slate-500">{employee.currentRole}</p>
            <p className="text-xs text-slate-400">{employee.department}</p>
          </div>
        </div>
        <AvailabilityBadge status={employee.availability.status} size="sm" />
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-medium">Experience:</span>
          <span>{employee.experienceYears} yr{employee.experienceYears !== 1 ? 's' : ''}</span>
          <span className="ml-auto text-slate-400">Profile: {employee.profileStrength}%</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {topSkills.map((skill) => (
            <SkillBadge key={skill.name} name={skill.name} category={skill.category} />
          ))}
          {employee.skills.length > 3 && (
            <span className="text-xs text-slate-400 self-center">+{employee.skills.length - 3}</span>
          )}
        </div>

        {employee.hiddenCapabilities.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {employee.hiddenCapabilities.slice(0, 1).map((cap) => (
              <SkillBadge key={cap.name} name={cap.name} variant="hidden" />
            ))}
            <span className="text-xs text-amber-600 self-center">Hidden capability</span>
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
        {currentProject && (
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
            <span className="text-slate-600 truncate">Current: {currentProject.name}</span>
            <span className="text-slate-400 flex-shrink-0 ml-auto">{currentProject.allocation}%</span>
          </div>
        )}
        {upcomingProject && (
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
            <span className="text-slate-400 truncate">Upcoming: {upcomingProject.name}</span>
          </div>
        )}
        {!currentProject && !upcomingProject && (
          <p className="text-xs text-green-600">No current or upcoming commitments</p>
        )}
      </div>

      <Link
        href={`/hr/employees/${employee.id}`}
        className="mt-3 flex items-center justify-center gap-1 w-full rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
      >
        View Profile <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

export default function EmployeesPage() {
  const [search, setSearch] = useState('');
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedAvail, setSelectedAvail] = useState<AvailabilityStatus[]>([]);
  const [selectedExpRange, setSelectedExpRange] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  const [skillSearch, setSkillSearch] = useState('');

  const filteredSkills = allSkillsList.filter((s) =>
    s.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const filteredEmployees = useMemo(() => {
    return mockEmployees.filter((emp) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          emp.name.toLowerCase().includes(q) ||
          emp.currentRole.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.skills.some((s) => s.name.toLowerCase().includes(q)) ||
          emp.currentProjects.some((p) => p.name.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (selectedDepts.length > 0 && !selectedDepts.includes(emp.department)) return false;
      if (selectedRoles.length > 0 && !selectedRoles.includes(emp.currentRole)) return false;
      if (selectedSkills.length > 0) {
        const empSkillNames = [
          ...emp.skills.map((s) => s.name),
          ...emp.transferableSkills.map((s) => s.name),
          ...emp.hiddenCapabilities.map((s) => s.name),
        ];
        if (!selectedSkills.every((s) => empSkillNames.includes(s))) return false;
      }
      if (selectedAvail.length > 0 && !selectedAvail.includes(emp.availability.status)) return false;
      if (selectedExpRange !== null) {
        const range = experienceRanges[selectedExpRange];
        if (emp.experienceYears < range.min || emp.experienceYears > range.max) return false;
      }
      return true;
    });
  }, [search, selectedDepts, selectedRoles, selectedSkills, selectedAvail, selectedExpRange]);

  const activeFilterCount =
    selectedDepts.length + selectedRoles.length + selectedSkills.length +
    selectedAvail.length + (selectedExpRange !== null ? 1 : 0);

  function clearAll() {
    setSelectedDepts([]);
    setSelectedRoles([]);
    setSelectedSkills([]);
    setSelectedAvail([]);
    setSelectedExpRange(null);
    setSearch('');
  }

  function toggleArr<T>(arr: T[], setArr: (v: T[]) => void, val: T) {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Directory</h1>
          <p className="mt-1 text-sm text-slate-500">Search and filter your workforce</p>
        </div>
        <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-sm font-medium text-blue-700">
          {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}
          {activeFilterCount > 0 ? ' match your filters' : ''}
        </span>
      </div>

      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, role, department, skill, or project…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-0.5 rounded-full bg-blue-600 px-1.5 py-0.5 text-xs text-white">{activeFilterCount}</span>
          )}
          {showFilters ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          {selectedDepts.map((d) => (
            <FilterChip key={d} label={d} onRemove={() => toggleArr(selectedDepts, setSelectedDepts, d)} />
          ))}
          {selectedRoles.map((r) => (
            <FilterChip key={r} label={r} onRemove={() => toggleArr(selectedRoles, setSelectedRoles, r)} />
          ))}
          {selectedSkills.map((s) => (
            <FilterChip key={s} label={s} onRemove={() => toggleArr(selectedSkills, setSelectedSkills, s)} />
          ))}
          {selectedAvail.map((a) => (
            <FilterChip key={a} label={availabilityOptions.find((o) => o.value === a)!.label} onRemove={() => toggleArr(selectedAvail, setSelectedAvail, a)} />
          ))}
          {selectedExpRange !== null && (
            <FilterChip label={experienceRanges[selectedExpRange].label} onRemove={() => setSelectedExpRange(null)} />
          )}
          <button onClick={clearAll} className="text-xs text-slate-500 hover:text-red-600 underline ml-1">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Filters Panel */}
        {showFilters && (
          <div className="w-56 flex-shrink-0 space-y-5">
            {/* Department */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Department</h3>
              <div className="space-y-1.5">
                {departments.map((dept) => (
                  <label key={dept} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedDepts.includes(dept)}
                      onChange={() => toggleArr(selectedDepts, setSelectedDepts, dept)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span className="text-sm text-slate-700 group-hover:text-slate-900">{dept}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Availability</h3>
              <div className="space-y-1.5">
                {availabilityOptions.map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedAvail.includes(opt.value)}
                      onChange={() => toggleArr(selectedAvail, setSelectedAvail, opt.value)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span className="text-sm text-slate-700 group-hover:text-slate-900">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Experience</h3>
              <div className="space-y-1.5">
                {experienceRanges.map((range, idx) => (
                  <label key={range.label} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="exp"
                      checked={selectedExpRange === idx}
                      onChange={() => setSelectedExpRange(selectedExpRange === idx ? null : idx)}
                      className="h-3.5 w-3.5 border-slate-300 text-blue-600"
                    />
                    <span className="text-sm text-slate-700 group-hover:text-slate-900">{range.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</h3>
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search skills…"
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  className="w-full rounded-md border border-slate-200 pl-8 pr-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                {filteredSkills.slice(0, 20).map((skill) => (
                  <label key={skill} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedSkills.includes(skill)}
                      onChange={() => toggleArr(selectedSkills, setSelectedSkills, skill)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span className="text-xs text-slate-700 group-hover:text-slate-900">{skill}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Employee Grid */}
        <div className="flex-1">
          {filteredEmployees.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-16">
              <Users className="h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-medium text-slate-500">No employees match your filters</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting or clearing your filters</p>
              <button onClick={clearAll} className="mt-4 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredEmployees.map((emp) => (
                <EmployeeCard key={emp.id} employee={emp} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

