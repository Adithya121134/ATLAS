import React, { useState, useEffect } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { useAuth } from '../../context/AuthContext';
import {
  careerIntelligenceService,
  CareerIntelligenceEvaluationResult,
} from '../../services/career/careerIntelligenceService';
import { PageHeader, Surface, EmptyState, PillBadge } from '../common/Primitives';
import {
  Briefcase,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Compass,
  AlertCircle,
  Loader2,
  RefreshCw,
  GitBranch,
  Target,
} from 'lucide-react';

export function RoleOpportunitiesView() {
  const { profile, skillsResult, navigate } = useEmployee();
  const { user } = useAuth();

  const [evaluations, setEvaluations] = useState<CareerIntelligenceEvaluationResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const loadEvaluations = async (forceRefresh = false) => {
    if (!user) return;
    try {
      if (forceRefresh) {
        setIsRefreshing(true);
        careerIntelligenceService.invalidateCache(user.id);
      } else {
        setIsLoading(true);
      }

      const results = await careerIntelligenceService.evaluateAllRoles(user.id, {
        profileOverride: profile,
        skillsOverride: skillsResult.skills,
      });
      setEvaluations(results);
    } catch (err) {
      console.error('Failed to load career intelligence evaluations:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadEvaluations();
  }, [user?.id, profile.lastUpdated]);

  const hasEvidence =
    profile.workExperience.length > 0 ||
    profile.projects.length > 0 ||
    profile.certifications.length > 0 ||
    profile.learning.length > 0;

  const readinessTierMeta = {
    strongly_aligned: {
      label: 'Strongly Aligned',
      variant: 'success' as const,
      desc: 'Direct validated production evidence matches core requirements.',
    },
    aligned_with_development_areas: {
      label: 'Aligned with Development Areas',
      variant: 'accent' as const,
      desc: 'Strong foundational evidence with identifiable, actionable development areas.',
    },
    transferable_with_evidence_gaps: {
      label: 'Transferable with Evidence Gaps',
      variant: 'warning' as const,
      desc: 'Demonstrated adjacent capabilities with recommended bridge actions.',
    },
    exploratory_trajectory: {
      label: 'Exploratory Trajectory',
      variant: 'neutral' as const,
      desc: 'Early-stage career trajectory requiring foundational evidence acquisition.',
    },
  };

  return (
    <div id="role-opportunities-view" className="space-y-8 pb-20">
      {/* Page Header */}
      <PageHeader
        title="Internal Mobility Intelligence"
        description="Internal career opportunities correlated with your verified canonical evidence records, transferable strengths, and development roadmap."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              id="btn-opp-edit-interests"
              onClick={() => navigate('/employee/profile')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Target Trajectory</span>
            </button>
            <button
              id="btn-opp-re-evaluate"
              onClick={() => loadEvaluations(true)}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Re-Evaluating Intelligence...' : 'Re-Evaluate Trajectory'}</span>
            </button>
          </div>
        }
      />

      {/* Loading State */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-zinc-900" />
          <p className="text-xs font-mono text-zinc-500 font-semibold">
            Synthesizing evidence-grounded role matches through Career Intelligence...
          </p>
        </div>
      ) : !hasEvidence ? (
        <EmptyState
          icon={Briefcase}
          title="No capability evidence recorded yet"
          description="Log your verified work experiences, projects, credentials, or completed coursework in your profile to discover matched internal roles."
          action={
            <button
              onClick={() => navigate('/employee/profile')}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
            >
              Build Evidence Profile
            </button>
          }
        />
      ) : evaluations.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No open internal roles found"
          description="There are currently no active open internal roles in the workforce registry."
          action={
            <button
              onClick={() => loadEvaluations(true)}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
            >
              Refresh Registry
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-zinc-100">
            <span className="text-xs font-bold uppercase font-mono tracking-wider text-zinc-500">
              Evaluated Roles ({evaluations.length})
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              Qualitative Alignment &bull; Zero Arbitrary Percentages
            </span>
          </div>

          <div className="space-y-4">
            {evaluations.map((item) => {
              const { roleId, roleTitle, department, status, roleMatchResult, error } = item;

              if (status === 'unavailable' || !roleMatchResult) {
                return (
                  <Surface key={roleId} className="p-5 border-dashed border-amber-200 bg-amber-50/20">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-zinc-900">{roleTitle}</h3>
                          <PillBadge label="AI Intelligence Unavailable" variant="warning" size="sm" />
                        </div>
                        <p className="text-xs text-zinc-500 font-medium">{department}</p>
                        <p className="text-xs text-amber-800 pt-1">
                          {error ||
                            'AI Career Intelligence is temporarily unavailable for this role. Your existing canonical profile remains unchanged.'}
                        </p>
                      </div>
                      <button
                        onClick={() => navigate(`/employee/opportunities/${roleId}`)}
                        className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 inline-flex items-center gap-1.5"
                      >
                        <span>View Role Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Surface>
                );
              }

              const tierInfo =
                readinessTierMeta[roleMatchResult.readinessTier] ||
                readinessTierMeta.exploratory_trajectory;

              const directCapabilities = roleMatchResult.capabilities.filter(
                (c) => c.supportingEvidence.length > 0
              );

              return (
                <Surface
                  key={roleId}
                  id={`role-card-${roleId}`}
                  className="p-5 sm:p-6 hover:border-zinc-300 transition-all space-y-4"
                >
                  {/* Top Bar: Title, Department, Readiness Tier */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                          {roleTitle}
                        </h3>
                        <PillBadge label={tierInfo.label} variant={tierInfo.variant} size="sm" />
                      </div>
                      <p className="text-xs text-zinc-500 font-medium">
                        {department} &bull;{' '}
                        <span className="text-zinc-400 font-mono">{roleMatchResult.location}</span>
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/employee/opportunities/${roleId}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      <span>Deep Capability Breakdown</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Why this role appears: Evidence Grounded Explanation */}
                  <div className="bg-zinc-50/70 p-3.5 rounded-lg border border-zinc-200/60 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-indigo-600" />
                      <span>Career Intelligence Grounding</span>
                    </span>
                    <p className="text-xs text-zinc-700 leading-relaxed">
                      {roleMatchResult.whyThisRoleAppears}
                    </p>
                  </div>

                  {/* Two Column Grid: Demonstrated Capabilities & Transferable/Gaps */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {/* Demonstrated Capabilities */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 font-bold block">
                        Demonstrated Capabilities ({directCapabilities.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {directCapabilities.map((cap) => (
                          <span
                            key={cap.capabilityName}
                            className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200/70"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{cap.capabilityName}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Transferable Capabilities & Gaps */}
                    <div className="space-y-2">
                      {roleMatchResult.transferableCapabilities.length > 0 && (
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-800 font-bold block mb-1">
                            Inferred Transferable ({roleMatchResult.transferableCapabilities.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {roleMatchResult.transferableCapabilities.map((t) => (
                              <span
                                key={t.targetCapability}
                                className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200/70"
                              >
                                <GitBranch className="w-3 h-3 text-indigo-600" />
                                <span>{t.targetCapability}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {roleMatchResult.evidenceGaps.length > 0 && (
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block mb-1">
                            Identified Evidence Gaps ({roleMatchResult.evidenceGaps.length})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {roleMatchResult.evidenceGaps.map((gap) => (
                              <span
                                key={gap.capabilityName}
                                className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/80"
                              >
                                <span>{gap.capabilityName}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recommended Action Footer */}
                  <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-zinc-700">
                      <Target className="w-4 h-4 text-zinc-900 shrink-0" />
                      <div>
                        <span className="font-semibold text-zinc-900">Recommended Next Step:</span>{' '}
                        <span>{roleMatchResult.nextBestAction.actionTitle}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => navigate(`/employee/roadmap`)}
                        className="text-xs font-semibold text-zinc-900 hover:text-indigo-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>View Roadmap</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Surface>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
