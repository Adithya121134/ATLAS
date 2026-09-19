import React from 'react';
import {
  Code2,
  Globe2,
  Search,
  Shuffle,
  Zap,
  TrendingUp,
  AlertCircle,
  FileCheck2,
  Info,
  Layers,
} from 'lucide-react';
import { TalentIntelligenceResult } from '../types';
import { SkillScoreGauge } from './SkillScoreGauge';

interface IntelligenceMatrixProps {
  data: TalentIntelligenceResult | null;
  isAnalyzing: boolean;
}

export const IntelligenceMatrix: React.FC<IntelligenceMatrixProps> = ({
  data,
  isAnalyzing,
}) => {
  if (isAnalyzing) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs flex flex-col items-center justify-center min-h-[460px] text-center">
        <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <h3 className="text-base font-semibold text-slate-800">
          Synthesizing Talent Intelligence
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          Evaluating 8 profile dimensions: extracting explicit skills, domain competencies, deducing work-evidenced hidden skills, and calculating confidence scores.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs flex flex-col items-center justify-center min-h-[460px] text-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Ready for Talent Analysis
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          Select an enterprise profile or input custom work history on the left, then click &quot;Execute Talent Intelligence Analysis&quot;.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Talent Intelligence Profile
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                Evidence-Grounded
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {data.employeeSummary.analyzedRole}
            </h2>
            <p className="text-xs text-slate-600">
              {data.employeeSummary.primaryDomain} • Level: {data.employeeSummary.experienceLevel}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/80">
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">Evidence Verified</div>
              <div className="font-bold text-slate-900">{data.employeeSummary.totalEvidencePointsAnalyzed || 8} Anchors</div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">Discovery Mode</div>
              <div className="font-semibold text-emerald-700">Role-Neutral</div>
            </div>
          </div>
        </div>

        {/* Phase 1 Compliance Notice */}
        <div className="mt-3 flex items-start gap-2 text-xs bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 text-slate-600">
          <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold text-slate-800">Protocol Compliance: </span>
            <span>{data.complianceNotice}</span>
          </div>
        </div>
      </div>

      {/* 1. Explicit Technical Skills */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Explicit Technical Skills
              </h3>
              <p className="text-[11px] text-slate-500">
                Directly declared and documented across projects, stacks, and certifications
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
            {data.explicitTechnicalSkills.length} Identified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.explicitTechnicalSkills.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="font-bold text-slate-900 text-xs">{item.skill}</span>
                  <span className="text-[10px] text-slate-500 block">{item.category}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800 border border-blue-200 uppercase tracking-wider shrink-0">
                  Explicit
                </span>
              </div>

              <div className="mb-2">
                <SkillScoreGauge score={item.proficiencyScore} type="proficiency" compact />
              </div>

              <div className="pt-1 border-t border-slate-200/60 text-[11px] text-slate-600 flex items-start gap-1">
                <FileCheck2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="italic leading-snug">{item.evidence}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Domain Skills */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-200">
              <Globe2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Domain Skills
              </h3>
              <p className="text-[11px] text-slate-500">
                Industry and operational context evidenced in role scope and business outcomes
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
            {data.domainSkills.length} Identified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.domainSkills.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="font-bold text-slate-900 text-xs">{item.skill}</span>
                  <span className="text-[10px] text-teal-700 font-medium block">
                    Domain: {item.domainArea}
                  </span>
                </div>
              </div>

              <div className="mb-2">
                <SkillScoreGauge score={item.proficiencyScore} type="proficiency" compact />
              </div>

              <div className="pt-1 border-t border-slate-200/60 text-[11px] text-slate-600 flex items-start gap-1">
                <FileCheck2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="italic leading-snug">{item.evidence}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Hidden Skills Inferred from Work Evidence (Critical Highlight) */}
      <div className="bg-white rounded-xl border-2 border-amber-300/80 p-4 sm:p-5 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/40 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />

        <div className="flex items-center justify-between mb-3.5 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center border border-amber-300">
              <Search className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  3. Hidden Skills Inferred from Work Evidence
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase tracking-wider">
                  Distinguished Inferences
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Latent architectural or operational abilities proven by concrete metrics and deliverables
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
            {data.hiddenSkillsInferred.length} Inferred
          </span>
        </div>

        <div className="space-y-3 relative z-10">
          {data.hiddenSkillsInferred.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-lg border border-amber-200/90 bg-amber-50/30 hover:bg-amber-50/60 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{item.skill}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-200/80 text-amber-900 border border-amber-300">
                      Inferred
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">{item.category}</span>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 text-[11px]">Proficiency:</span>
                    <span className="font-bold text-slate-900">{item.proficiencyScore}/100</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 text-[11px]">Confidence:</span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      {item.confidenceScore}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Work Evidence & Rationale */}
              <div className="space-y-1.5 text-xs bg-white/90 p-2.5 rounded-md border border-amber-200/60">
                <div className="flex items-start gap-1.5">
                  <strong className="text-slate-700 text-[11px] shrink-0">Work Evidence:</strong>
                  <span className="text-slate-700 text-[11px] italic">{item.evidence}</span>
                </div>
                <div className="flex items-start gap-1.5 pt-1 border-t border-slate-100">
                  <strong className="text-indigo-800 text-[11px] shrink-0">Inference Rationale:</strong>
                  <span className="text-slate-600 text-[11px]">{item.inferenceRationale}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Transferable Skills */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-200">
              <Shuffle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                4. Transferable Skills
              </h3>
              <p className="text-[11px] text-slate-500">
                Cross-functional and cognitive competencies portable across domains and organizational tiers
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
            {data.transferableSkills.length} Identified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.transferableSkills.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="font-bold text-slate-900 text-xs">{item.skill}</span>
                  <span className="text-[10px] text-slate-500 block">{item.category}</span>
                </div>
                <span className="font-mono text-xs font-bold text-slate-800">
                  {item.proficiencyScore}/100
                </span>
              </div>

              <div className="mb-2">
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${item.proficiencyScore}%` }}
                  />
                </div>
              </div>

              <div className="pt-1 border-t border-slate-200/60 text-[11px] text-slate-600 flex items-start gap-1">
                <FileCheck2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="italic leading-snug">{item.evidence}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Employee Strengths & 6. Future Capabilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 5. Employee Strengths */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                5. Employee Strengths
              </h3>
              <p className="text-[11px] text-slate-500">
                Core proven differentiators with demonstrated business impact
              </p>
            </div>
          </div>

          <div className="space-y-3 flex-1">
            {data.employeeStrengths.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5 text-xs"
              >
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {item.strength}
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  {item.evidenceBasedExplanation}
                </p>
                <div className="pt-1.5 border-t border-slate-200/60 text-[11px]">
                  <span className="font-semibold text-slate-700">Demonstrated Impact: </span>
                  <span className="text-emerald-800 font-medium">{item.demonstratedImpact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Potential Future Capabilities */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                6. Potential Future Capabilities
              </h3>
              <p className="text-[11px] text-slate-500">
                Growth vectors grounded in courses, learning activities &amp; career interests
              </p>
            </div>
          </div>

          <div className="space-y-3 flex-1">
            {data.potentialFutureCapabilities.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-slate-200 bg-purple-50/20 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-slate-900 text-xs">
                    {item.capability}
                  </div>
                  <span className="font-mono font-bold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 text-[11px]">
                    Readiness: {item.readinessScore}%
                  </span>
                </div>

                <div className="text-[11px] text-slate-600">
                  <strong className="text-slate-700">Growth Vector: </strong>
                  {item.growthVector}
                </div>

                <div className="pt-1.5 border-t border-slate-200/60 text-[11px]">
                  <strong className="text-slate-700">Evidence Basis: </strong>
                  <span className="italic text-slate-600">{item.evidenceBasis}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
