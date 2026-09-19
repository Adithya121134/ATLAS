import React from 'react';
import { AvailabilityStatus } from '../../../types/canonical';

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function AvailabilityBadge({ status, size = 'md', className = '' }: AvailabilityBadgeProps) {
  const config = {
    available: {
      label: 'Available Now',
      dot: 'bg-emerald-500',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    },
    partially_available: {
      label: 'Partially Available',
      dot: 'bg-amber-500',
      badge: 'bg-amber-50 text-amber-800 border-amber-200/90',
    },
    available_soon: {
      label: 'Available Soon',
      dot: 'bg-indigo-500',
      badge: 'bg-indigo-50 text-indigo-800 border-indigo-200/90',
    },
    fully_allocated: {
      label: 'Fully Allocated',
      dot: 'bg-zinc-400',
      badge: 'bg-zinc-100 text-zinc-600 border-zinc-200/90',
    },
  }[status] || {
    label: 'Unspecified',
    dot: 'bg-zinc-400',
    badge: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  };

  const sizeClasses = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium font-mono select-none ${config.badge} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
}
