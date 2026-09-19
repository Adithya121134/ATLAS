import React, { useState, useMemo } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { TalentRadarCapability } from '../../../types/canonical';
import {
  Radar,
  Zap,
  ChevronRight,
  X,
  Search,
  Users,
  Info,
} from 'lucide-react';

export function TalentRadarView() {
  const { talentRadar, selectEmployee, employees } = useHR();
  const { navigate } = useEmployee();

  const [selectedCap, setSelectedCap] = useState<TalentRadarCapability | null>(null);
  const [search, setSearch] = useState('');

  const filteredCapabilities = useMemo(() => {
    return talentRadar.filter((c) =>
      search ? c.name.toLowerCase().includes(search.toLowerCase()) : true
    );
  }, [talentRadar, search]);

  return (
    <div id="talent-radar-view" className="space-y-8 pb-16">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
            <Radar className="w-4 h-4" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Workforce Talent Radar
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed mt-1">
          Surfaces transferable and hidden capabilities inferred from actual project deliverables and technical achievements across your organization.
        </p>
      </div>

      {/* Info Banner */}
      <Surface className="p-3.5 flex items-start gap-2.5 bg-zinc-900 text-white border-zinc-900">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-300 leading-relaxed">
          <strong className="text-white">Evidence-Grounded Discovery:</strong> Capabilities displayed here are not claimed on a resume — they are derived from verified engineering responsibilities and peer deliverables.
        </p>
      </Surface>

      {/* Search Filter */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Search hidden & transferable capability signals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Layout Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Capability Signals Column */}
        <div className={`w-full ${selectedCap ? 'lg:w-80 shrink-0' : 'flex-1'}`}>
          <SectionHeader
            title="Discovered Capabilities"
            count={filteredCapabilities.length}
          />

          {filteredCapabilities.length === 0 ? (
            <Surface className="p-8 text-center text-zinc-400 space-y-2 mt-4">
              <Zap className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs font-semibold text-zinc-700">No hidden signals discovered yet</p>
              <p className="text-[11px] text-zinc-400">
                Signals will appear automatically as employees document detailed project deliverables.
              </p>
            </Surface>
          ) : (
            <div className={`mt-4 ${selectedCap ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'}`}>
              {filteredCapabilities.map((cap) => {
                const isSelected = selectedCap?.name === cap.name;
                return (
                  <Surface
                    key={cap.name}
                    onClick={() => setSelectedCap(isSelected ? null : cap)}
                    className={`p-4 transition-all cursor-pointer space-y-3 ${
                      isSelected ? 'border-zinc-900 ring-1 ring-zinc-900 bg-zinc-50/50' : 'hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                        <h3 className="text-xs font-bold text-zinc-900 truncate">{cap.name}</h3>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-zinc-400 transition-transform ${isSelected ? 'rotate-90 text-zinc-900' : ''}`} />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                      <span>{cap.employeeCount} colleagues</span>
                      <span className="font-semibold text-zinc-800">{cap.averageConfidence}% confidence</span>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                      {cap.description}
                    </p>
                  </Surface>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Capability Details Drawer */}
        {selectedCap && (
          <div className="flex-1 w-full min-w-0 space-y-4">
            <Surface className="p-6 space-y-6">
              <div className="flex items-start justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-600" />
                    <h2 className="text-lg font-bold text-zinc-900">{selectedCap.name}</h2>
                  </div>
                  <p className="text-xs text-zinc-500">{selectedCap.description}</p>
                </div>

                <button
                  onClick={() => setSelectedCap(null)}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Roster with verified evidence citations */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                  Colleagues with Demonstrated Evidence ({selectedCap.employees.length})
                </span>

                <div className="space-y-3">
                  {selectedCap.employees.map((emp) => (
                    <Surface
                      key={emp.employeeId}
                      className="p-4 hover:border-zinc-300 transition-all cursor-pointer space-y-3 bg-zinc-50/40"
                      onClick={() => {
                        const fullEmp = employees.find((e) => e.id === emp.employeeId);
                        if (fullEmp) selectEmployee(fullEmp);
                        navigate(`/hr/talent/${emp.employeeId}`);
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <ProfileAvatar name={emp.name} size="sm" />
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-zinc-900 truncate hover:text-indigo-600">
                              {emp.name}
                            </h4>
                            <p className="text-[11px] text-zinc-500 truncate">{emp.currentRole} &bull; {emp.department}</p>
                          </div>
                        </div>
                        <AvailabilityBadge status={emp.availability} size="sm" />
                      </div>

                      {/* Evidence citation excerpt */}
                      <div className="p-2.5 rounded-md bg-white border border-zinc-200/80 text-xs text-zinc-700 italic space-y-1">
                        <p className="font-mono text-[10px] text-zinc-400 not-italic uppercase font-semibold">Supporting Deliverable Evidence</p>
                        <p>&ldquo;{emp.evidence}&rdquo;</p>
                      </div>

                      <div className="flex justify-end text-xs">
                        <span className="text-zinc-600 hover:text-zinc-900 font-semibold flex items-center gap-1">
                          <span>Inspect Full Talent Profile</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Surface>
                  ))}
                </div>
              </div>
            </Surface>
          </div>
        )}
      </div>
    </div>
  );
}
