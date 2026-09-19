import React from 'react';
import { clsx } from 'clsx';

interface ProfileAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-green-100 text-green-700',
  'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-cyan-100 text-cyan-700',
  'bg-red-100 text-red-700',
  'bg-indigo-100 text-indigo-700',
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

function getColorIndex(name: string): number {
  const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return code % COLORS.length;
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-xl',
};

export function ProfileAvatar({ name, size = 'md', className }: ProfileAvatarProps) {
  const initials = getInitials(name);
  const color = COLORS[getColorIndex(name)];

  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full font-semibold flex-shrink-0',
        sizeClasses[size],
        color,
        className
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
