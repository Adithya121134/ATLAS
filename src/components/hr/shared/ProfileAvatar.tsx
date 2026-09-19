import React from 'react';

interface ProfileAvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function ProfileAvatar({ name, size = 'md', className = '' }: ProfileAvatarProps) {
  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'EM';

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
    xl: 'w-14 h-14 text-base font-bold',
  }[size];

  return (
    <div
      className={`rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold tracking-wider shrink-0 select-none shadow-2xs ${sizeClasses} ${className}`}
    >
      {initials}
    </div>
  );
}
