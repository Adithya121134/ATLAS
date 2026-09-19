import React, { useState, useEffect } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { useAuth } from '../../context/AuthContext';
import {
  careerIntelligenceService,
  CareerIntelligenceEvaluationResult,
} from '../../services/career/careerIntelligenceService';
import { talentStorageService } from '../../services/storage/talentStorageService';
import { CanonicalRole } from '../../types/canonical';
import { PageHeader, Surface, EmptyState, PillBadge } from '../common/Primitives';
import {
  Compass,
  ArrowRight,
  Target,
  Sparkles,
  CheckCircle2,
  Milestone,
  RefreshCw,
  Loader2,
  ShieldCheck,
  AlertCircle,
  FolderGit2,
  BookOpen,
  Briefcase,
} from 'lucide-react';

export function CareerRoadmapView() {
  const { profile, skillsResult, navigate } = useEmployee();
  const { user } = useAuth();

  const [roles, setRoles] = useState<CanonicalRole[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [evaluation, setEvaluation] = useState<CareerIntelligenceEvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Load available roles
  useEffect(() => {
    const canonicalRoles = talentStorageService.getRoles().filter((r) => r.status === 'open');
    setRoles(canonicalRoles);
    if (canonicalRoles.length > 0 && !selectedRoleId) {
      // Find role matching desired roles if any, else default to first
      const desired = profile.careerInterests?.desiredRoles?.[0]?.toLowerCase();
      const matched = canonicalRoles.find(
        (r) => desired && r.title.toLowerCase().includes(desired)
      );
      setSelectedRoleId(matched ? matched.id : canonicalRoles[0].id);
    }
  }, [profile.careerInterests]);

  // Evaluate roadmap for selected role
  const loadRoadmap = async (roleId: string, forceRefresh = false) => {
    if (!user || !roleId) return;
    try {
      if (forceRefresh) {
        setIsRefreshing(true);
        careerIntelligenceService.invalidateCache(user.id);
      } else {
        setIsLoading(true);
      }

      const result = await careerIntelligenceService.evaluateRole(user.id, roleId, {
        profileOverride: profile,
        skillsOverride: skillsResult.skills,
        forceRefresh,
      });

      setEvaluation(result);
    } catch (err) {
      console.error('Failed to load career roadmap evaluation:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (selectedRoleId) {
      loadRoadmap(selectedRoleId);
    }
  }, [selectedRoleId, user?.id, profile.lastUpdated]);

  const roadmap = evaluation?.careerRoadmapResult;
  const isDegraded = evaluation?.status === 'unavailable' || !roadmap;

  const phaseBadgeVariant = {
    foundation: 'neutral' as const,
    evidence_building: 'accent' as const,
    validation: 'success' as const,
    mobility: 'success' as const,
  };

  return (
    <div id="career-roadmap-view" className="space-y-8 pb-20 max-w-5xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Dynamic Career Trajectory Roadmap"
        description="Sequential evidence-generating milestones to bridge verified capability gaps toward your target internal career role."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/employee/profile')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Career Trajectory</span>
            </button>
            <button
              onClick={() => loadRoadmap(selectedRoleId, true)}
              disabled={isRefreshing || isLoading || !selectedRoleId}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Re-Evaluating...' : 'Re-Evaluate Trajectory'}</span>
            </button>
          </div>
        }
      />

      {/* Target Role Selector & Trajectory Summary */}
      <Surface className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-zinc-400">
              Active Career Trajectory Focus:
            </span>
            <div className="flex items-center gap-3 flex-wrap">
              <select
                id="select-target-role"
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                className="text-sm font-bold text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-900 cursor-pointer"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    Target: {r.title} ({r.department})
                  </option>
                ))}
              </select>

              {!isDegraded && evaluation?.roleMatchResult && (
                <PillBadge
                  label={evaluation.roleMatchResult.readinessTier.replace(/_/g, ' ')}
                  variant="accent"
                  size="sm"
                />
              )}
            </div>
          </div>

          <div className="text-xs font-mono text-zinc-500">
            {roadmap ? `${roadmap.milestones.length} Sequential Milestones` : 'Evaluating Trajectory...'}
          </div>
        </div>

        {roadmap && (
          <p className="text-xs text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
            {roadmap.narrativeOverview}
          </p>
        )}
      </Surface>

      {/* AI Unavailable State */}
      {isDegraded && !isLoading && (
        <Surface className="p-5 border-dashed border-amber-200 bg-amber-50/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-900 uppercase font-mono tracking-wider">
                AI Career Intelligence Unavailable
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed">
                {evaluation?.error ||
                  'AI Career Intelligence is temporarily unavailable. Your existing profile and evidence remain unchanged.'}
              </p>
            </div>
          </div>
        </Surface>
      )}

      {/* Next Best Action Spotlight */}
      {!isDegraded && roadmap && (
        <Surface className="p-5 sm:p-6 bg-zinc-900 text-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400">
              <Target className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                Next Best Evidence-Building Action
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">
              Produces: {roadmap.nextBestAction.expectedEvidenceType} deliverable
            </span>
          </div>
          <h3 className="text-base font-bold text-white tracking-tight">
            {roadmap.nextBestAction.actionTitle}
          </h3>
          <p className="text-xs text-zinc-300 leading-relaxed">
            {roadmap.nextBestAction.explanation}
          </p>
          <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
            <span className="text-[11px] font-mono text-zinc-400">
              Target Capability: <strong>{roadmap.nextBestAction.targetCapability}</strong>
            </span>
            <button
              onClick={() => navigate('/employee/validation')}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 font-semibold cursor-pointer"
            >
              Open AI Validation Lab
            </button>
          </div>
        </Surface>
      )}

      {/* Loading state */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-zinc-900" />
          <p className="text-xs font-mono text-zinc-500 font-semibold">
            Generating grounded milestone progression sequence...
          </p>
        </div>
      ) : !roadmap || roadmap.milestones.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No milestones generated"
          description="Log desired career targets in your profile to synthesize a personalized career roadmap."
          action={
            <button
              onClick={() => navigate('/employee/profile')}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
            >
              Update Career Interests
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-zinc-100">
            <span className="text-xs font-bold uppercase font-mono tracking-wider text-zinc-500">
              Milestone Progression Sequence ({roadmap.milestones.length})
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              Action &rarr; Deliverable &rarr; Verification Condition
            </span>
          </div>

          {/* Sequential Milestones */}
          <div className="space-y-4">
            {roadmap.milestones.map((ms, idx) => {
              const variant = phaseBadgeVariant[ms.phase] || 'neutral';

              return (
                <Surface key={ms.id} className="p-5 sm:p-6 space-y-4 hover:border-zinc-300 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-zinc-100 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center font-mono shrink-0">
                        {idx + 1}
                      </span>
                      <div className="space-y-0.5">
                        <h4 className="text-base font-bold text-zinc-900">{ms.title}</h4>
                        <span className="text-xs text-zinc-500 font-medium">
                          Target Capability: <strong className="text-zinc-800">{ms.targetCapability}</strong>
                        </span>
                      </div>
                    </div>
                    <PillBadge label={ms.phase.replace(/_/g, ' ')} variant={variant} size="sm" />
                  </div>

                  <p className="text-xs text-zinc-700 leading-relaxed">{ms.explanation}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/70 space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                        Evidence Gap Addressed:
                      </span>
                      <p className="text-zinc-800">{ms.gapAddressed}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200/70 space-y-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-800 font-bold block">
                        Verification Condition:
                      </span>
                      <p className="text-emerald-950 font-medium">{ms.verificationCondition}</p>
                    </div>
                  </div>

                  {/* Concrete Actions */}
                  {ms.actions.length > 0 && (
                    <div className="pt-2 border-t border-zinc-100 space-y-2">
                      <span className="text-[10px] font-mono uppercase text-zinc-400 font-semibold block">
                        Concrete Development Actions:
                      </span>
                      <div className="space-y-2">
                        {ms.actions.map((act) => (
                          <div
                            key={act.id}
                            className="p-3 rounded-lg bg-white border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                          >
                            <div className="space-y-0.5">
                              <span className="font-bold text-zinc-900">{act.actionTitle}</span>
                              <p className="text-zinc-500">{act.purpose}</p>
                            </div>
                            <div className="shrink-0 flex items-center gap-2">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                                {act.expectedEvidenceType}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Surface>
              );
            })}
          </div>
        </div>
      )}

      {/* Non-binding AI Guidance Disclaimer */}
      <div className="text-[11px] text-zinc-400 text-center font-mono leading-relaxed pt-4 border-t border-zinc-100">
        Note: Career roadmap milestones represent evidence-generating capability objectives. They do
        not assert guaranteed organizational promotion timelines or automatic readiness transitions.
      </div>
    </div>
  );
}
