import React, { useMemo } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { useValidation } from '../../context/ValidationContext';
import { roleMatchingService } from '../../services/talentIntelligenceService';
import { talentStorageService } from '../../services/storage/talentStorageService';
import { CanonicalRole } from '../../types/canonical';
import { Surface, PillBadge, SectionHeader, EmptyState } from '../common/Primitives';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  ChevronRight,
  BookOpen,
  FolderGit2,
  Award,
  Layers,
  FileText,
} from 'lucide-react';

export function EmployeeDashboardView() {
  const { profile, skillsResult, navigate, analyzeMyProfile, isAnalyzing } = useEmployee();
  const { openSetup } = useValidation();

  // Time-aware greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const employeeName = profile.basicInfo.fullName.trim() || 'Colleague';
  const hasBasicInfo = Boolean(profile.basicInfo.fullName && profile.basicInfo.currentRole);
  const totalEvidenceCount =
    profile.workExperience.length +
    profile.projects.length +
    profile.learning.length +
    profile.certifications.length +
    profile.learningActivities.length;

  const validatedCount = skillsResult.skills.filter(
    (s) => s.validationStatus === 'assessment_verified' || s.validationStatus === 'outcome_verified'
  ).length;

  // Next Recommended Action determination
  const nextAction = useMemo(() => {
    if (!hasBasicInfo && totalEvidenceCount === 0) {
      return {
        tag: 'ONBOARDING',
        title: 'Complete Your Professional Profile',
        why: 'Evidence from work history, projects, and learning powers capability discovery.',
        actionLabel: 'Complete profile',
        action: () => navigate('/employee/profile'),
      };
    }

    if (totalEvidenceCount > 0 && skillsResult.skills.length === 0) {
      return {
        tag: 'INTELLIGENCE',
        title: 'Run AI Capability Correlation',
        why: 'You have logged evidence records that have not yet been correlated into capabilities.',
        actionLabel: isAnalyzing ? 'Correlating...' : 'Analyze evidence',
        action: () => analyzeMyProfile(),
      };
    }

    const unvalidatedSkill = skillsResult.skills.find(
      (s) => s.validationStatus === 'not_assessed' || s.validationStatus === 'experience_based'
    );
    if (unvalidatedSkill) {
      return {
        tag: 'VALIDATION',
        title: `Validate ${unvalidatedSkill.name}`,
        why: 'You have learning or experience evidence, but assessment evidence is still missing.',
        actionLabel: 'Start validation',
        action: () => navigate('/employee/validation'),
      };
    }

    return {
      tag: 'INTERNAL MOBILITY',
      title: 'Explore Matched Roles',
      why: 'Your validated capabilities match active enterprise engineering roles.',
      actionLabel: 'View opportunities',
      action: () => navigate('/employee/opportunities'),
    };
  }, [hasBasicInfo, totalEvidenceCount, skillsResult.skills, isAnalyzing, navigate, analyzeMyProfile]);

  // Recent chronological evidence items
  const recentEvidenceItems = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      category: string;
      type: 'assessment' | 'project' | 'learning' | 'experience';
      meta?: string;
    }> = [];

    // Validated assessment
    skillsResult.skills
      .filter((s) => s.validationStatus === 'assessment_verified')
      .slice(0, 1)
      .forEach((s) => {
        items.push({
          id: `eval-${s.id}`,
          title: `Assessment: ${s.name}`,
          category: 'Course-Grounded Lab',
          type: 'assessment',
          meta: 'Verified depth',
        });
      });

    // Recent project
    profile.projects.slice(0, 2).forEach((p) => {
      items.push({
        id: `proj-${p.id}`,
        title: p.projectName,
        category: 'Project deliverable',
        type: 'project',
        meta: p.technologies.slice(0, 2).join(' · '),
      });
    });

    // Recent learning
    profile.learning.slice(0, 1).forEach((l) => {
      items.push({
        id: `learn-${l.id}`,
        title: l.courseName,
        category: 'Coursework',
        type: 'learning',
        meta: l.provider || 'Enterprise Learning',
      });
    });

    // Recent work experience
    profile.workExperience.slice(0, 1).forEach((w) => {
      items.push({
        id: `exp-${w.id}`,
        title: `${w.role} at ${w.company}`,
        category: 'Work experience',
        type: 'experience',
        meta: `${w.startDate} — ${w.endDate}`,
      });
    });

    return items.slice(0, 4);
  }, [profile, skillsResult]);

  // Top 2 internal open canonical roles
  const topOpportunities = useMemo<CanonicalRole[]>(() => {
    return talentStorageService.getRoles().filter((r: CanonicalRole) => r.status === 'open').slice(0, 2);
  }, []);

  return (
    <div id="employee-dashboard" className="space-y-12 pb-16">
      {/* 1. Greeting & Profile Intelligence Status */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            {greeting}, {employeeName}
          </h1>
          <p className="text-sm text-zinc-500 max-w-2xl leading-relaxed">
            Your professional capability intelligence is continuously evolving through verified evidence.
          </p>
        </div>

        {/* Status band: quiet, horizontal typographic rhythm */}
        <div className="pt-2 flex flex-wrap items-center gap-6 sm:gap-10 text-xs text-zinc-600 border-t border-zinc-200/70 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Profile Status</span>
            <span className="font-semibold text-zinc-900">
              {hasBasicInfo ? 'Evidence Profile Active' : 'Profile Initializing'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Evidence Collected</span>
            <span className="font-semibold text-zinc-900 font-mono">{totalEvidenceCount} records</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Validated Capabilities</span>
            <span className="font-semibold text-zinc-900 font-mono">
              {validatedCount} of {skillsResult.skills.length}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Capability Signals Grid */}
      <section className="space-y-4">
        <SectionHeader
          title="Capability Signals"
          count={skillsResult.skills.length}
          action={
            <button
              onClick={() => navigate('/employee/skills')}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>View all capabilities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        />

        {skillsResult.skills.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No capability signals yet"
            description="Your capability signals will appear here as soon as you document experience or import a resume."
            action={
              <button
                onClick={() => navigate('/employee/profile')}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Add professional evidence
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skillsResult.skills.slice(0, 6).map((skill) => {
              const evidenceTypes = skill.evidence.map((s) => s.type);
              const hasAssessment = evidenceTypes.includes('assessment');
              const hasProject = evidenceTypes.includes('project');
              const hasExp = evidenceTypes.includes('work_experience');
              const hasLearning = evidenceTypes.includes('learning');

              return (
                <Surface
                  key={skill.id}
                  className="p-3.5 hover:border-zinc-300 transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900">{skill.name}</span>
                      <PillBadge
                        label={skill.validationStatus === 'assessment_verified' ? 'Verified' : 'Documented'}
                        variant={skill.validationStatus === 'assessment_verified' ? 'success' : 'neutral'}
                        size="sm"
                      />
                    </div>
                    <span className="text-[11px] text-zinc-400 capitalize">{skill.category}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                    {hasAssessment && <span className="text-emerald-700 font-medium">Assessment ✓</span>}
                    {hasProject && <span>Project ✓</span>}
                    {hasLearning && <span>Learning ✓</span>}
                    {hasExp && <span>Experience ✓</span>}
                  </div>
                </Surface>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Asymmetric Two-Column: Next Action & Recent Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Next Recommended Action */}
        <section className="lg:col-span-6 space-y-4">
          <SectionHeader title="Next Recommended Action" />

          <Surface className="p-5 space-y-4 bg-zinc-900 text-white border-zinc-900">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                {nextAction.tag}
              </span>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                {nextAction.title}
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-lg">
                {nextAction.why}
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={nextAction.action}
                className="px-4 py-2 bg-white text-zinc-900 hover:bg-zinc-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              >
                <span>{nextAction.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Surface>
        </section>

        {/* Recent Evidence Timeline */}
        <section className="lg:col-span-6 space-y-4">
          <SectionHeader
            title="Recent Evidence Stream"
            action={
              <button
                onClick={() => navigate('/employee/evidence')}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Full timeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          {recentEvidenceItems.length === 0 ? (
            <div className="p-6 rounded-xl border border-zinc-200/80 bg-white text-center text-xs text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-700">No evidence items logged</p>
              <p>Work experience, completed coursework, and deliverables will stream here.</p>
            </div>
          ) : (
            <Surface className="divide-y divide-zinc-100">
              {recentEvidenceItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 flex items-center justify-between hover:bg-zinc-50/50 transition-colors"
                >
                  <div className="space-y-0.5 min-w-0 pr-3">
                    <p className="text-xs font-semibold text-zinc-900 truncate">{item.title}</p>
                    <p className="text-[11px] text-zinc-500">{item.category}</p>
                  </div>
                  {item.meta && (
                    <span className="text-[10px] text-zinc-400 font-mono shrink-0">
                      {item.meta}
                    </span>
                  )}
                </div>
              ))}
            </Surface>
          )}
        </section>
      </div>

      {/* 4. Career Opportunities Preview */}
      <section className="space-y-4">
        <SectionHeader
          title="Matched Internal Opportunities"
          count={topOpportunities.length}
          action={
            <button
              onClick={() => navigate('/employee/opportunities')}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Explore all roles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        />

        {topOpportunities.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No internal mobility matches yet"
            description="As capabilities are discovered and verified, correlated career opportunities will be recommended."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topOpportunities.map((op) => (
              <Surface
                key={op.id}
                className="p-4 hover:border-zinc-300 transition-all cursor-pointer flex flex-col justify-between space-y-3"
                id={`dashboard-role-${op.id}`}
                onClick={() => navigate(`/employee/opportunities/${op.id}`)}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-zinc-900">{op.title}</h3>
                    <PillBadge
                      label="Open Role"
                      variant="neutral"
                      size="sm"
                    />
                  </div>
                  <p className="text-xs text-zinc-500">{op.department} &bull; {op.location}</p>
                </div>

                <div className="pt-1 flex items-center justify-between text-xs border-t border-zinc-100">
                  <span className="text-[11px] font-mono text-zinc-400">
                    {op.requiredSkills?.length || 0} Core Capabilities
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/employee/opportunities/${op.id}`);
                    }}
                    className="font-semibold text-zinc-800 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Career Intelligence</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Surface>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
