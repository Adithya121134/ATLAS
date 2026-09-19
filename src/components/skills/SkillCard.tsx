import React, { useState } from 'react';
import { SkillProfileItem } from '../../types/employee';
import { PillBadge } from '../common/Primitives';
import { ChevronDown, ChevronUp, ArrowRight, Layers, ShieldCheck, Check } from 'lucide-react';

interface SkillCardProps {
  skill: SkillProfileItem;
}

export function SkillCard({ skill }: SkillCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'technical':
        return 'Technical';
      case 'domain':
        return 'Domain';
      case 'transferable':
        return 'Transferable';
      case 'potential_capability':
        return 'Potential';
      default:
        return 'Capability';
    }
  };

  // Determine presence of each evidence pillar
  const hasLearning = skill.evidence.some((e) => e.type === 'learning');
  const hasAssessment = skill.evidence.some((e) => e.type === 'assessment');
  const hasProject = skill.evidence.some((e) => e.type === 'project');
  const hasExperience = skill.evidence.some((e) => e.type === 'work_experience');

  // Compute qualitative evidence strength (no fake numbers)
  const evidenceCount = [hasLearning, hasAssessment, hasProject, hasExperience].filter(Boolean).length;
  const strength =
    hasAssessment && hasProject
      ? 'Strong'
      : evidenceCount >= 2
      ? 'Moderate'
      : 'Developing';

  const strengthBadgeVariant =
    strength === 'Strong'
      ? 'success'
      : strength === 'Moderate'
      ? 'accent'
      : 'neutral';

  return (
    <div
      id={`skill-row-${skill.id}`}
      className="p-4 sm:p-5 hover:bg-zinc-50/50 transition-colors border-b border-zinc-100 last:border-b-0 space-y-3"
    >
      {/* Primary Row Header: Dense, aligned */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-sm font-bold text-zinc-900 tracking-tight">
              {skill.name}
            </h3>
            <PillBadge label={getCategoryLabel(skill.category)} variant="neutral" size="sm" />
            <PillBadge
              label={`Evidence: ${strength}`}
              variant={strengthBadgeVariant}
              size="sm"
            />
          </div>

          <p className="text-xs text-zinc-500 leading-relaxed max-w-2xl">
            {skill.interpretation}
          </p>
        </div>

        {/* Evidence Pillars checklist */}
        <div className="flex items-center gap-4 sm:gap-6 text-xs text-zinc-600 font-mono shrink-0 pt-1 sm:pt-0">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1 ${hasLearning ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}`}>
              Learning {hasLearning ? '✓' : '•'}
            </span>
            <span className={`inline-flex items-center gap-1 ${hasAssessment ? 'text-emerald-700 font-semibold' : 'text-zinc-300'}`}>
              Assessment {hasAssessment ? '✓' : '•'}
            </span>
            <span className={`inline-flex items-center gap-1 ${hasProject ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}`}>
              Project {hasProject ? '✓' : '•'}
            </span>
            <span className={`inline-flex items-center gap-1 ${hasExperience ? 'text-zinc-900 font-semibold' : 'text-zinc-300'}`}>
              Experience {hasExperience ? '✓' : '•'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs font-semibold text-zinc-700 hover:text-zinc-900 flex items-center gap-1 cursor-pointer"
          >
            <span>{isExpanded ? 'Hide' : 'View evidence'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Details Tray */}
      {isExpanded && (
        <div className="pt-3 border-t border-zinc-100/80 space-y-3 text-xs animate-in fade-in duration-100">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 font-mono">
              Grounded Evidence Records
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {skill.evidence.map((ev, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg border border-zinc-200/70 bg-zinc-50/50 space-y-1 text-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-900 capitalize">
                      {ev.type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      Verified
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 leading-relaxed">
                    {ev.description}
                  </p>
                  {ev.sourceTitle && (
                    <span className="text-[10px] text-zinc-400 font-mono block truncate">
                      Source: {ev.sourceTitle}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
