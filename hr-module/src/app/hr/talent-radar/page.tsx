'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Radar, Users, Zap, ChevronRight, X, Info, Search } from 'lucide-react';
import { buildTalentRadar } from '@/lib/services/talent-radar';
import { ProfileAvatar } from '@/components/hr/shared/ProfileAvatar';
import { AvailabilityBadge } from '@/components/hr/shared/AvailabilityBadge';
import type { TalentRadarCapability, TalentRadarEmployee, AvailabilityStatus } from '@/types/hr';

const availabilityOptions: { value: AvailabilityStatus; label: string }[] = [
  { value: 'available', label: 'Available Now' },
  { value: 'partially_available', label: 'Partially Available' },
  { value: 'available_soon', label: 'Available Soon' },
  { value: 'fully_allocated', label: 'Fully Allocated' },
];

function CapabilityCard({
  cap,
  onClick,
  selected,
}: {
  cap: TalentRadarCapability;
  onClick: () => void;
  selected: boolean;
}) {
  const confidenceColor =
    cap.averageConfidence >= 80
      ? 'text-green-700'
      : cap.averageConfidence >= 65
      ? 'text-amber-700'
      : 'text-slate-600';

  return (
    <button
      onClick={onClick}
      className={`text-left w-full rounded-xl border p-4 transition-all hover:shadow-md ${
        selected
          ? 'border-blue-400 bg-blue-50 shadow-md'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-lg p-1.5 ${
              selected ? 'bg-blue-100' : 'bg-amber-50'
            }`}
          >
            <Zap className={`h-3.5 w-3.5 ${selected ? 'text-blue-600' : 'text-amber-600'}`} />
          </span>
          <h3 className="text-sm font-semibold text-slate-900">{cap.name}</h3>
        </div>
        {selected ? (
          <ChevronRight className="h-4 w-4 text-blue-500 rotate-90" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-400" />
        )}
      </div>

      <div className="flex items-center gap-4 mb-2">
        <span className="flex items-center gap-1 text-xs text-slate-600">
          <Users className="h-3 w-3" />
          <strong>{cap.employeeCount}</strong> employees
        </span>
        <span className={`text-xs font-medium ${confidenceColor}`}>
          Avg. confidence: {cap.averageConfidence}%
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{cap.description}</p>
    </button>
  );
}

function EmployeeRadarRow({ emp }: { emp: TalentRadarEmployee }) {
  const confidenceColor =
    emp.confidence >= 80
      ? 'text-green-700'
      : emp.confidence >= 65
      ? 'text-amber-700'
      : 'text-slate-600';

  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <ProfileAvatar name={emp.name} size="sm" />
          <div>
            <Link
              href={`/hr/employees/${emp.employeeId}`}
              className="text-sm font-semibold text-slate-900 hover:text-blue-600"
            >
              {emp.name}
            </Link>
            <p className="text-xs text-slate-500">
              {emp.currentRole} · {emp.department}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <AvailabilityBadge status={emp.availability} size="sm" />
          <span className={`text-xs font-semibold ${confidenceColor}`}>
            {emp.confidence}% confidence
          </span>
        </div>
      </div>

      {/* Confidence bar */}
      <div>
        <div className="h-1.5 rounded-full bg-white overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-400"
            style={{ width: `${emp.confidence}%` }}
          />
        </div>
      </div>

      {/* Evidence */}
      <div className="flex items-start gap-2">
        <Zap className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 italic leading-relaxed">"{emp.evidence}"</p>
      </div>

      {/* Project commitments */}
      <div className="flex flex-wrap gap-2 text-xs">
        {emp.currentProject && (
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-700">
            Current: {emp.currentProject}
          </span>
        )}
        {emp.upcomingProject && (
          <span className="rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-purple-700">
            Upcoming: {emp.upcomingProject}
          </span>
        )}
        {!emp.currentProject && !emp.upcomingProject && (
          <span className="text-green-600">No current commitments</span>
        )}
      </div>

      <Link
        href={`/hr/employees/${emp.employeeId}`}
        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
      >
        View full profile <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

export default function TalentRadarPage() {
  const [selectedCap, setSelectedCap] = useState<TalentRadarCapability | null>(null);
  const [filterAvail, setFilterAvail] = useState<AvailabilityStatus[]>([]);
  const [filterDept, setFilterDept] = useState('');
  const [search, setSearch] = useState('');

  const allCapabilities = buildTalentRadar();

  const filteredCapabilities = useMemo(
    () =>
      allCapabilities.filter((c) =>
        search ? c.name.toLowerCase().includes(search.toLowerCase()) : true
      ),
    [allCapabilities, search]
  );

  const filteredEmployees = useMemo(() => {
    if (!selectedCap) return [];
    return selectedCap.employees.filter((emp) => {
      if (filterAvail.length > 0 && !filterAvail.includes(emp.availability)) return false;
      if (filterDept && emp.department !== filterDept) return false;
      return true;
    });
  }, [selectedCap, filterAvail, filterDept]);

  const allDepts = useMemo(
    () => [...new Set(allCapabilities.flatMap((c) => c.employees.map((e) => e.department)))].sort(),
    [allCapabilities]
  );

  function toggleAvail(v: AvailabilityStatus) {
    setFilterAvail((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Radar className="h-5 w-5 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">Talent Radar</h1>
        </div>
        <p className="text-sm text-slate-500">
          Discover capabilities that are not obvious from an employee&apos;s current job title. All insights are evidence-based.
        </p>
      </div>

      {/* Info Banner */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          <strong>How it works:</strong> The Talent Radar analyzes project history, achievements, responsibilities, and documented work to surface hidden and transferable capabilities across your workforce. Click any capability to explore who has it.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search capabilities…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm placeholder-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex gap-6">
        {/* Capability Cards Grid */}
        <div className={`${selectedCap ? 'w-72 flex-shrink-0' : 'flex-1'}`}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {filteredCapabilities.length} hidden/transferable capabilities identified
            </p>
          </div>
          <div className={`${selectedCap ? 'space-y-2' : 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3'}`}>
            {filteredCapabilities.map((cap) => (
              <CapabilityCard
                key={cap.name}
                cap={cap}
                selected={selectedCap?.name === cap.name}
                onClick={() =>
                  setSelectedCap(selectedCap?.name === cap.name ? null : cap)
                }
              />
            ))}
          </div>
        </div>

        {/* Capability Detail Panel */}
        {selectedCap && (
          <div className="flex-1 min-w-0">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="h-4 w-4 text-amber-500" />
                    <h2 className="text-lg font-bold text-slate-900">{selectedCap.name}</h2>
                  </div>
                  <p className="text-xs text-slate-500">{selectedCap.description}</p>
                </div>
                <button
                  onClick={() => setSelectedCap(null)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex gap-4 mb-4 text-sm">
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-center">
                  <p className="text-xl font-bold text-slate-900">{selectedCap.employeeCount}</p>
                  <p className="text-xs text-slate-500">Employees</p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-center">
                  <p className="text-xl font-bold text-slate-900">{selectedCap.averageConfidence}%</p>
                  <p className="text-xs text-slate-500">Avg. Confidence</p>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2 mb-4">
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:outline-none"
                >
                  <option value="">All Departments</option>
                  {allDepts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {availabilityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => toggleAvail(opt.value)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      filterAvail.includes(opt.value)
                        ? 'border-blue-400 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                {(filterAvail.length > 0 || filterDept) && (
                  <button
                    onClick={() => { setFilterAvail([]); setFilterDept(''); }}
                    className="text-xs text-slate-400 hover:text-red-600 underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-400 mb-3">
                Showing {filteredEmployees.length} of {selectedCap.employees.length} employees
              </p>

              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {filteredEmployees.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <p className="text-sm">No employees match the selected filters.</p>
                  </div>
                ) : (
                  filteredEmployees.map((emp) => (
                    <EmployeeRadarRow key={emp.employeeId} emp={emp} />
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
