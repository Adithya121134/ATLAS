import React from 'react';
import { clsx } from 'clsx';
import type { AvailabilityStatus } from '@/types/hr';
import {
  getAvailabilityLabel,
  getAvailabilityColor,
  getAvailabilityDotColor,
} from '@/lib/services/availability';

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  showDot?: boolean;
  size?: 'sm' | 'md';
}

export function AvailabilityBadge({
  status,
  showDot = true,
  size = 'md',
}: AvailabilityBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        getAvailabilityColor(status),
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
      )}
    >
      {showDot && (
        <span
          className={clsx(
            'rounded-full',
            getAvailabilityDotColor(status),
            size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'
          )}
          aria-hidden="true"
        />
      )}
      {getAvailabilityLabel(status)}
    </span>
  );
}
