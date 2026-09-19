import React from 'react';
import { clsx } from 'clsx';

interface MatchScoreProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showBar?: boolean;
}

function getScoreColor(score: number) {
  if (score >= 80) return { text: 'text-green-700', bg: 'bg-green-500', ring: 'ring-green-200' };
  if (score >= 60) return { text: 'text-amber-700', bg: 'bg-amber-500', ring: 'ring-amber-200' };
  return { text: 'text-red-700', bg: 'bg-red-500', ring: 'ring-red-200' };
}

export function MatchScore({ score, label = 'Match', size = 'md', showBar = false }: MatchScoreProps) {
  const colors = getScoreColor(score);

  if (size === 'lg') {
    return (
      <div className="flex flex-col items-center gap-1">
        <div className={clsx('relative flex items-center justify-center rounded-full ring-4 bg-white', colors.ring,
          'h-20 w-20')}>
          <span className={clsx('text-2xl font-bold', colors.text)}>{score}%</span>
        </div>
        <span className="text-xs text-slate-500 font-medium">{label}</span>
      </div>
    );
  }

  return (
    <div className={clsx('flex flex-col gap-1', size === 'sm' ? 'gap-0.5' : 'gap-1')}>
      <div className="flex items-center justify-between">
        <span className={clsx('font-semibold', colors.text, size === 'sm' ? 'text-sm' : 'text-base')}>
          {score}%
        </span>
        {label && <span className="text-xs text-slate-500 ml-1">{label}</span>}
      </div>
      {showBar && (
        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className={clsx('h-full rounded-full transition-all', colors.bg)}
            style={{ width: `${score}%` }}
          />
        </div>
      )}
    </div>
  );
}
