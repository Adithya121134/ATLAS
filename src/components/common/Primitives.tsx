import React from 'react';

/**
 * PageHeader: Clean, intentional page title and quiet context
 */
export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <header className="pb-5 border-b border-zinc-200/80 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}

/**
 * SectionHeader: Section identifier with quiet typography
 */
export function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count?: number | null;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between pb-2 border-b border-zinc-200/60">
      <div className="flex items-center gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          {title}
        </h2>
        {count !== undefined && count !== null && (
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200/60">
            {count}
          </span>
        )}
      </div>
      {action}
    </div>
  );
}

/**
 * Surface: Minimalist layered container. No card explosion or neon borders.
 */
export function Surface({
  children,
  className = '',
  id,
  onClick,
  role,
  tabIndex,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void;
  role?: string;
  tabIndex?: number;
}) {
  return (
    <div
      id={id}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      className={`bg-white border border-zinc-200/80 rounded-xl shadow-[0_1px_2px_0_rgba(0,0,0,0.03)] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * PillBadge: Controlled semantic status tags
 */
export function PillBadge({
  label,
  variant = 'neutral',
  size = 'md',
}: {
  label: string;
  variant?: 'neutral' | 'accent' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
}) {
  const variantStyles = {
    neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200/80',
    accent: 'bg-indigo-50/80 text-indigo-700 border-indigo-200/60',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/70',
    error: 'bg-rose-50 text-rose-700 border-rose-200/70',
  };

  const sizeStyles = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2 py-0.5',
  };

  return (
    <span
      className={`inline-flex items-center font-medium border rounded-md leading-none whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]}`}
    >
      {label}
    </span>
  );
}

/**
 * EmptyState: Quiet, intentional empty state. Never a generic broken box.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-6 text-center rounded-xl border border-dashed border-zinc-300/80 bg-zinc-50/40 flex flex-col items-center justify-center space-y-3">
      <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-400 shadow-2xs">
        <Icon className="w-5 h-5" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-xs sm:text-sm font-semibold text-zinc-900">{title}</h3>
        <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
