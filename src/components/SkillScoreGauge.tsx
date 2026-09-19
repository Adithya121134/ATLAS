import React from 'react';

interface SkillScoreGaugeProps {
  score: number;
  label?: string;
  type?: 'proficiency' | 'confidence' | 'readiness';
  compact?: boolean;
}

export const SkillScoreGauge: React.FC<SkillScoreGaugeProps> = ({
  score,
  label,
  type = 'proficiency',
  compact = false,
}) => {
  // Clamp between 0 and 100
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  let colorClasses = 'bg-blue-600';
  let badgeClasses = 'text-blue-700 bg-blue-50 border-blue-200';
  let statusText = 'Competent';

  if (type === 'confidence') {
    if (clampedScore >= 85) {
      colorClasses = 'bg-emerald-600';
      badgeClasses = 'text-emerald-700 bg-emerald-50 border-emerald-200';
      statusText = 'High Confidence';
    } else if (clampedScore >= 70) {
      colorClasses = 'bg-amber-600';
      badgeClasses = 'text-amber-700 bg-amber-50 border-amber-200';
      statusText = 'Moderate Confidence';
    } else {
      colorClasses = 'bg-slate-500';
      badgeClasses = 'text-slate-700 bg-slate-50 border-slate-200';
      statusText = 'Low Confidence';
    }
  } else if (type === 'readiness') {
    if (clampedScore >= 85) {
      colorClasses = 'bg-purple-600';
      badgeClasses = 'text-purple-700 bg-purple-50 border-purple-200';
      statusText = 'Near Term (0-6 mo)';
    } else if (clampedScore >= 70) {
      colorClasses = 'bg-indigo-600';
      badgeClasses = 'text-indigo-700 bg-indigo-50 border-indigo-200';
      statusText = 'Mid Term (6-12 mo)';
    } else {
      colorClasses = 'bg-slate-500';
      badgeClasses = 'text-slate-700 bg-slate-50 border-slate-200';
      statusText = 'Longer Horizon';
    }
  } else {
    // Proficiency
    if (clampedScore >= 85) {
      colorClasses = 'bg-indigo-600';
      badgeClasses = 'text-indigo-700 bg-indigo-50 border-indigo-200';
      statusText = 'Expert / Lead';
    } else if (clampedScore >= 70) {
      colorClasses = 'bg-blue-600';
      badgeClasses = 'text-blue-700 bg-blue-50 border-blue-200';
      statusText = 'Proficient';
    } else {
      colorClasses = 'bg-slate-500';
      badgeClasses = 'text-slate-700 bg-slate-50 border-slate-200';
      statusText = 'Developing';
    }
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${colorClasses}`}
            style={{ width: `${clampedScore}%` }}
          />
        </div>
        <span className="text-xs font-mono font-semibold text-slate-800">
          {clampedScore}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-slate-600">
          {label || (type === 'confidence' ? 'Confidence' : type === 'readiness' ? 'Readiness Estimate' : 'AI Evidence Estimate')}
        </span>
        <div className="flex items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium border ${badgeClasses}`}>
            {statusText}
          </span>
          <span className="font-mono font-bold text-slate-900">{clampedScore}/100</span>
        </div>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClasses}`}
          style={{ width: `${clampedScore}%` }}
        />
      </div>
    </div>
  );
};
