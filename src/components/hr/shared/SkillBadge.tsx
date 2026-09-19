import React from 'react';

interface SkillBadgeProps {
  name: string;
  category?: string;
  variant?: 'default' | 'matched' | 'missing' | 'hidden' | 'transferable' | 'sm';
  className?: string;
}

export function SkillBadge({ name, category, variant = 'default', className = '' }: SkillBadgeProps) {
  const variantStyles = {
    default: 'bg-zinc-100 text-zinc-800 border-zinc-200/90 hover:bg-zinc-200/80',
    matched: 'bg-emerald-50 text-emerald-800 border-emerald-200/90 font-semibold',
    missing: 'bg-rose-50 text-rose-700 border-rose-200/90',
    hidden: 'bg-amber-50 text-amber-800 border-amber-200/90 font-medium',
    transferable: 'bg-indigo-50 text-indigo-800 border-indigo-200/90 font-medium',
    sm: 'bg-zinc-100 text-zinc-700 border-zinc-200 text-[10px] px-2 py-0.5',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-mono transition-colors ${variantStyles} ${className}`}
    >
      <span>{name}</span>
      {variant === 'matched' && <span className="text-[10px]">✓</span>}
    </span>
  );
}
