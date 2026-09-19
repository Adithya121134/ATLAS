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
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  GitBranch,
  Target,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Award,
  BookOpen,
  FolderGit2,
  FileCode,
  Milestone,
  ArrowRight,
} from 'lucide-react';

export function RoleOpportunityDetailView({ roleId }: { roleId: string }) {
  const { profile, skillsResult, navigate } = useEmployee();
  const { user } = useAuth();

  const [evaluation, setEvaluation] = useState<CareerIntelligenceEvaluationResult | null>(null);
  const [role, setRole] = useState<CanonicalRole | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'gaps' | 'roadmap'>('overview');

  const loadData = async (forceRefresh = false) => {
    if (!user) return;
    try {
      if (forceRefresh) {
        setIsRefreshing(true);
        careerIntelligenceService.invalidateCache(user.id);
      } else {
        setIsLoading(true);
      }

      const canonicalRole = talentStorageService.getRoleById(roleId);
      setRole(canonicalRole);

      const result = await careerIntelligenceService.evaluateRole(user.id, roleId, {
        profileOverride: profile,
        skillsOverride: skillsResult.skills,
        forceRefresh,
      });

      setEvaluation(result);
    } catch (err) {
      console.error('Failed to load role evaluation:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [roleId, user?.id, profile.lastUpdated]);

  const readinessTierMeta = {
    strongly_aligned: {
      label: 'Strongly Aligned',
      variant: 'success' as const,
      desc: 'Direct validated production evidence matches critical role requirements.',
    },
    aligned_with_development_areas: {
      label: 'Aligned with Development Areas',
      variant: 'accent' as const,
      desc: 'Strong foundational direct evidence with clear, actionable development areas.',
    },
    transferable_with_evidence_gaps: {
      label: 'Transferable with Evidence Gaps',
      variant: 'warning' as const,
      desc: 'Demonstrable adjacent capabilities with required evidence-building actions.',
    },
    exploratory_trajectory: {
      label: 'Exploratory Trajectory',
      variant: 'neutral' as const,
      desc: 'Early-stage alignment requiring substantial foundational evidence acquisition.',
    },
  };

  const validationBadgeStyles = {
    not_assessed: { label: 'Learning Exposure', variant: 'neutral' as const, icon: BookOpen },
    experience_based: { label: 'Experience Verified', variant: 'accent' as const, icon: Briefcase },
    outcome_verified: { label: 'Project Outcome', variant: 'success' as const, icon: FolderGit2 },
    credential_verified: { label: 'Credential Verified', variant: 'accent' as const, icon: Award },
    assessment_verified: { label: 'Assessment Verified', variant: 'success' as const, icon: ShieldCheck },
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-900" />
        <p className="text-xs font-mono text-zinc-500 font-semibold">
          Evaluating career intelligence and synthesizing evidence breakdowns...
        </p>
      </div>
    );
  }

  if (!role) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Role Not Found"
        description={`No canonical role was found with ID "${roleId}".`}
        action={
          <button
            onClick={() => navigate('/employee/opportunities')}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
          >
            Back to Opportunities
          </button>
        }
      />
    );
  }

  const isDegraded = evaluation?.status === 'unavailable' || !evaluation?.roleMatchResult;
  const roleMatch = evaluation?.roleMatchResult;
  const skillGaps = evaluation?.skillGapResult;
  const roadmap = evaluation?.careerRoadmapResult;

  const tierInfo =
    roleMatch && readinessTierMeta[roleMatch.readinessTier]
      ? readinessTierMeta[roleMatch.readinessTier]
      : readinessTierMeta.exploratory_trajectory;

  return (
    <div id="role-opportunity-detail-view" className="space-y-6 pb-20 max-w-5xl mx-auto">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate('/employee/opportunities')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Opportunities</span>
        </button>
      </div>

      {/* Header */}
      <PageHeader
        title={role.title}
        description={`${role.department} • ${role.location}`}
        badge={
          !isDegraded && (
            <PillBadge label={tierInfo.label} variant={tierInfo.variant} size="md" />
          )
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadData(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Re-Evaluating...' : 'Re-Evaluate'}</span>
            </button>
          </div>
        }
      />

      {/* Degraded Notice if AI is unavailable */}
      {isDegraded && (
        <Surface className="p-5 border-dashed border-amber-200 bg-amber-50/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-900 uppercase font-mono tracking-wider">
                AI Career Intelligence Unavailable
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed">
                {evaluation?.error ||
                  'AI Career Intelligence is temporarily unavailable. Your existing profile and canonical evidence remain unchanged.'}
              </p>
            </div>
          </div>
        </Surface>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-zinc-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'overview'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          Intelligence Overview
        </button>
        <button
          onClick={() => setActiveTab('gaps')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'gaps'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <span>Skill Gap Intelligence</span>
          {roleMatch && roleMatch.evidenceGaps.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-zinc-100 text-[10px] font-mono text-zinc-600">
              {roleMatch.evidenceGaps.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('roadmap')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'roadmap'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <span>Career Roadmap</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Grounded Why This Role Appears */}
          {roleMatch && (
            <Surface className="p-5 sm:p-6 space-y-3 bg-zinc-50/50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-zinc-900">
                  Career Intelligence Grounding
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                {roleMatch.whyThisRoleAppears}
              </p>
              {roleMatch.supportingEvidenceSummary.length > 0 && (
                <div className="pt-2 border-t border-zinc-200/60 flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-zinc-500">Grounded Citations:</span>
                  {roleMatch.supportingEvidenceSummary.map((title, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-white text-zinc-700 border border-zinc-200"
                    >
                      {title}
                    </span>
                  ))}
                </div>
              )}
            </Surface>
          )}

          {/* Demonstrated Capabilities Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-zinc-500">
                Demonstrated Capabilities ({roleMatch?.capabilities.length || 0})
              </h3>
              <span className="text-xs text-zinc-400 font-mono">Verifiable Canonical Evidence</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {roleMatch?.capabilities.map((cap) => {
                const badge =
                  validationBadgeStyles[cap.validationStatus] ||
                  validationBadgeStyles.not_assessed;
                const Icon = badge.icon;

                return (
                  <Surface key={cap.capabilityName} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-zinc-900">{cap.capabilityName}</h4>
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                            <Icon className="w-3 h-3 text-zinc-600" />
                            <span>{badge.label}</span>
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 leading-relaxed pt-1">
                          {cap.assessmentRationale}
                        </p>
                      </div>
                    </div>

                    {/* Supporting Evidence List */}
                    {cap.supportingEvidence.length > 0 && (
                      <div className="pt-2.5 border-t border-zinc-100 space-y-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold block">
                          Supporting Evidence Records:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cap.supportingEvidence.map((ev) => (
                            <div
                              key={ev.evidenceId}
                              className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200/70 space-y-1 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-zinc-900">{ev.sourceTitle}</span>
                                <span className="text-[10px] font-mono text-zinc-400">
                                  {ev.evidenceType}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-600 leading-normal">
                                {ev.summarySnippet}
                              </p>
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

          {/* Transferable Capabilities Section */}
          {roleMatch && roleMatch.transferableCapabilities.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-indigo-800">
                  Inferred Transferable Capabilities ({roleMatch.transferableCapabilities.length})
                </h3>
                <span className="text-xs text-indigo-600/80 font-mono">Cross-Domain Strengths</span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {roleMatch.transferableCapabilities.map((t) => (
                  <Surface key={t.targetCapability} className="p-4 border-indigo-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-sm font-bold text-zinc-900">{t.targetCapability}</h4>
                        <PillBadge label="Inferred Transferable" variant="accent" size="sm" />
                      </div>
                      <span className="text-[11px] font-mono text-zinc-500">
                        From: <strong className="text-zinc-700">{t.sourceCapability}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">{t.transferReasoning}</p>
                  </Surface>
                ))}
              </div>
            </div>
          )}

          {/* Next Best Action Card */}
          {roleMatch && (
            <Surface className="p-5 bg-zinc-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Target className="w-4 h-4" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">
                    Recommended Next Best Action
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">
                  Expected: {roleMatch.nextBestAction.expectedEvidenceType}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white tracking-tight">
                {roleMatch.nextBestAction.actionTitle}
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {roleMatch.nextBestAction.explanation}
              </p>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] font-mono text-zinc-400">
                  Target Capability: {roleMatch.nextBestAction.targetCapability}
                </span>
                <button
                  onClick={() => setActiveTab('gaps')}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold cursor-pointer"
                >
                  Explore Action Details
                </button>
              </div>
            </Surface>
          )}
        </div>
      )}

      {/* TAB 2: SKILL GAP INTELLIGENCE (Phase 6) */}
      {activeTab === 'gaps' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-900">Skill Gap Intelligence</h3>
            <p className="text-xs text-zinc-500">
              Evidence-first gap diagnosis distinguishing verified capabilities, learning exposure,
              missing evidence, and concrete evidence-generating actions.
            </p>
          </div>

          {skillGaps && skillGaps.criticalGaps.length === 0 ? (
            <Surface className="p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="text-sm font-bold text-zinc-900">No Critical Evidence Gaps</h4>
              <p className="text-xs text-zinc-500">
                Your canonical evidence satisfies all core required competencies for this position.
              </p>
            </Surface>
          ) : (
            <div className="space-y-4">
              {skillGaps?.criticalGaps.map((gap) => (
                <Surface key={gap.capabilityName} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-zinc-100 pb-3">
                    <div className="space-y-0.5">
                      <h4 className="text-base font-bold text-zinc-900">{gap.capabilityName}</h4>
                      <p className="text-xs text-rose-700 font-medium font-mono">
                        {gap.gapNature.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-zinc-500">
                      Required for: <strong className="text-zinc-800">{role.title}</strong>
                    </span>
                  </div>

                  <p className="text-xs text-zinc-700 leading-relaxed">{gap.explanation}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/70 space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                        Current Profile State:
                      </span>
                      <p className="text-xs text-zinc-700">{gap.currentEvidenceState}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200/70 space-y-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-800 font-bold block">
                        Target Verification State:
                      </span>
                      <p className="text-xs text-emerald-950 font-medium">
                        {gap.requiredEvidenceState}
                      </p>
                    </div>
                  </div>

                  {/* Recommended Action Card */}
                  {gap.recommendedAction && (
                    <div className="p-4 rounded-xl bg-zinc-900 text-white space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                          Recommended Action to Bridge Gap:
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400">
                          Category: {gap.recommendedAction.category.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h5 className="text-xs sm:text-sm font-bold text-white">
                        {gap.recommendedAction.actionTitle}
                      </h5>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {gap.recommendedAction.purpose}
                      </p>
                      <div className="pt-2 flex items-center justify-between text-xs">
                        <span className="text-[11px] font-mono text-zinc-400">
                          Produces: {gap.recommendedAction.expectedEvidenceType} evidence
                        </span>
                        <button
                          onClick={() => navigate('/employee/validation')}
                          className="px-3 py-1 rounded bg-white text-zinc-900 text-xs font-semibold hover:bg-zinc-100 cursor-pointer"
                        >
                          Simulate in Validation Lab
                        </button>
                      </div>
                    </div>
                  )}
                </Surface>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CAREER ROADMAP (Phase 7) */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-zinc-900">
                Grounded Career Trajectory Roadmap
              </h3>
              <p className="text-xs text-zinc-500">
                Action-oriented milestones connecting current evidence to target verification
                outcomes.
              </p>
            </div>
            <button
              onClick={() => navigate('/employee/roadmap')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
            >
              <span>Open Full Roadmap Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {roadmap?.milestones.map((ms, idx) => (
              <Surface key={ms.id} className="p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-zinc-900">{ms.title}</h4>
                  </div>
                  <PillBadge label={ms.phase.replace(/_/g, ' ')} variant="accent" size="sm" />
                </div>

                <p className="text-xs text-zinc-700 leading-relaxed">{ms.explanation}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/70 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block">
                      Target Capability & Gap:
                    </span>
                    <p className="text-zinc-800">
                      <strong>{ms.targetCapability}</strong> &bull; {ms.gapAddressed}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/70 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold block">
                      Verification Condition:
                    </span>
                    <p className="text-zinc-800">{ms.verificationCondition}</p>
                  </div>
                </div>

                {ms.actions.length > 0 && (
                  <div className="pt-2 border-t border-zinc-100 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-zinc-400 font-semibold block">
                      Concrete Actions:
                    </span>
                    <ul className="space-y-1 text-xs text-zinc-700">
                      {ms.actions.map((act) => (
                        <li key={act.id} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
                          <span>
                            <strong>{act.actionTitle}</strong> — {act.purpose}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Surface>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
