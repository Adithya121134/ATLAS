import React from 'react';
import { clsx } from 'clsx';

interface SkillBadgeProps {
  name: string;
  proficiency?: number;
  category?: string;
  variant?: 'default' | 'matched' | 'missing' | 'transferable' | 'hidden' | 'sm';
  showProficiency?: boolean;
}

const categoryColors: Record<string, string> = {
  technical: 'bg-blue-50 text-blue-700 border-blue-200',
  leadership: 'bg-purple-50 text-purple-700 border-purple-200',
  communication: 'bg-teal-50 text-teal-700 border-teal-200',
  product: 'bg-orange-50 text-orange-700 border-orange-200',
  data: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  cloud: 'bg-sky-50 text-sky-700 border-sky-200',
  design: 'bg-pink-50 text-pink-700 border-pink-200',
  process: 'bg-lime-50 text-lime-700 border-lime-200',
};

const variantStyles: Record<string, string> = {
  default: 'bg-slate-50 text-slate-700 border-slate-200',
  matched: 'bg-green-50 text-green-700 border-green-200',
  missing: 'bg-red-50 text-red-700 border-red-200',
  transferable: 'bg-violet-50 text-violet-700 border-violet-200',
  hidden: 'bg-amber-50 text-amber-700 border-amber-200',
  sm: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function SkillBadge({
  name,
  proficiency,
  category,
  variant = 'default',
  showProficiency = false,
}: SkillBadgeProps) {
  const colorClass =
    variant !== 'default' && variant !== 'sm'
      ? variantStyles[variant]
      : category && categoryColors[category]
      ? categoryColors[category]
      : variantStyles.default;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        colorClass
      )}
    >
      {name}
      {showProficiency && proficiency !== undefined && (
        <span className="opacity-70">· {proficiency}%</span>
      )}
    </span>
  );
}
