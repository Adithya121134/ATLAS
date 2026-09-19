import React, { useState } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge, SectionHeader } from '../../common/Primitives';
import { ProfileAvatar } from '../shared/ProfileAvatar';
import { SkillBadge } from '../shared/SkillBadge';
import { AvailabilityBadge } from '../shared/AvailabilityBadge';
import { Scenario, ScenarioResult } from '../../../types/canonical';
import {
  FlaskConical,
  Plus,
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  Users,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export function ScenarioSimulatorView() {
  const { runSimulator, selectEmployee } = useHR();
  const { navigate } = useEmployee();

  const [scenario, setScenario] = useState<Scenario>({
    id: 'scen_01',
    projectName: 'Real-Time Edge Ingestion & ML Pipeline',
    projectDescription: 'High-throughput event streaming architecture with low-latency model inference on edge nodes.',
    department: 'Core Platform Engineering',
    startDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 225 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    requiredSkills: ['Java', 'Kafka', 'Python', 'Docker', 'Kubernetes'],
    preferredSkills: ['Distributed Systems', 'MLOps', 'Redis'],
    requiredCapabilities: ['Technical Leadership'],
    preferredCapabilities: ['System Design'],
    desiredTeamSize: 3,
  });

  const [reqInput, setReqInput] = useState('');
  const [prefInput, setPrefInput] = useState('');
  const [result, setResult] = useState<ScenarioResult | null>(() => runSimulator(scenario));
  const [isSimulating, setIsSimulating] = useState(false);

  const handleAddSkill = (type: 'req' | 'pref') => {
    const input = type === 'req' ? reqInput : prefInput;
    const trimmed = input.trim();
    if (!trimmed) return;

    if (type === 'req' && !scenario.requiredSkills.includes(trimmed)) {
      setScenario((prev) => ({ ...prev, requiredSkills: [...prev.requiredSkills, trimmed] }));
      setReqInput('');
    } else if (type === 'pref' && !scenario.preferredSkills.includes(trimmed)) {
      setScenario((prev) => ({ ...prev, preferredSkills: [...prev.preferredSkills, trimmed] }));
      setPrefInput('');
    }
  };

  const handleRemoveSkill = (type: 'req' | 'pref', skill: string) => {
    if (type === 'req') {
      setScenario((prev) => ({ ...prev, requiredSkills: prev.requiredSkills.filter((s) => s !== skill) }));
    } else {
      setScenario((prev) => ({ ...prev, preferredSkills: prev.preferredSkills.filter((s) => s !== skill) }));
    }
  };

  const handleRunSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const res = runSimulator(scenario);
      setResult(res);
      setIsSimulating(false);
    }, 300);
  };

  return (
    <div id="scenario-simulator-view" className="space-y-8 pb-16">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
            <FlaskConical className="w-4 h-4" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Project Staffing & Team Assembly Simulator
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed mt-1">
          Simulate optimal internal engineering squad composition, evaluate coverage gaps, and surface availability conflicts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Scenario Config Form */}
        <section className="lg:col-span-5 space-y-4">
          <SectionHeader title="Staffing Parameters" />

          <Surface className="p-5 space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">Project Initiative Name</label>
              <input
                type="text"
                value={scenario.projectName}
                onChange={(e) => setScenario({ ...scenario, projectName: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 shadow-2xs"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">Scope & Deliverables</label>
              <textarea
                rows={2}
                value={scenario.projectDescription}
                onChange={(e) => setScenario({ ...scenario, projectDescription: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 shadow-2xs resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">Desired Team Size</label>
              <input
                type="number"
                min={1}
                max={10}
                value={scenario.desiredTeamSize}
                onChange={(e) => setScenario({ ...scenario, desiredTeamSize: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 shadow-2xs"
              />
            </div>

            {/* Required Skills */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-700">Required Skills</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reqInput}
                  onChange={(e) => setReqInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill('req');
                    }
                  }}
                  placeholder="Add skill..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill('req')}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {scenario.requiredSkills.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[11px] font-mono">
                    <span>{s}</span>
                    <button onClick={() => handleRemoveSkill('req', s)} className="cursor-pointer hover:text-zinc-300">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="w-full mt-2 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{isSimulating ? 'Assembling squad...' : 'Execute Simulation'}</span>
            </button>
          </Surface>
        </section>

        {/* Simulation Output Column */}
        <section className="lg:col-span-7 space-y-5">
          <SectionHeader
            title="Recommended Internal Engineering Squad"
            count={result?.recommendedTeam.length || 0}
          />

          {!result || result.recommendedTeam.length === 0 ? (
            <Surface className="p-8 text-center text-zinc-400 space-y-2">
              <Users className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs font-semibold text-zinc-700">No team recommendations available</p>
              <p className="text-[11px] text-zinc-400">Ensure employees are registered in the workforce roster.</p>
            </Surface>
          ) : (
            <div className="space-y-4">
              {/* Coverage KPI Header */}
              <Surface className="p-4 flex items-center justify-between bg-zinc-900 text-white border-zinc-900">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Required Capability Coverage</span>
                  <p className="text-xs text-zinc-300">Coverage across all required deliverables</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold font-mono text-emerald-400">{result.coveragePercentage}%</span>
                </div>
              </Surface>

              {/* Recommended Team Members */}
              <div className="space-y-3">
                {result.recommendedTeam.map((member) => (
                  <Surface
                    key={member.employee.id}
                    className="p-4 space-y-3 hover:border-zinc-300 transition-all cursor-pointer"
                    onClick={() => {
                      selectEmployee(member.employee);
                      navigate(`/hr/talent/${member.employee.id}`);
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ProfileAvatar name={member.employee.name} size="md" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-zinc-900 truncate hover:text-indigo-600">
                            {member.employee.name}
                          </h4>
                          <p className="text-[11px] text-zinc-500 truncate">{member.employee.currentRole} &bull; {member.employee.department}</p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                          {member.contributionScore}% fit
                        </span>
                        <AvailabilityBadge status={member.availability} size="sm" />
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {member.recommendedContribution}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {member.matchedSkills.map((s) => (
                        <SkillBadge key={s} name={s} variant="matched" />
                      ))}
                    </div>
                  </Surface>
                ))}
              </div>

              {/* Skill Gaps & Strategic Recommendations */}
              {result.skillGaps.length > 0 && (
                <Surface className="p-4 space-y-3 border-amber-200 bg-amber-50/50">
                  <div className="flex items-center gap-2 text-amber-800">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-xs font-bold">Uncovered Capability Gaps</span>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    The internal roster is missing verified coverage for: <strong>{result.skillGaps.join(', ')}</strong>.
                  </p>
                </Surface>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
