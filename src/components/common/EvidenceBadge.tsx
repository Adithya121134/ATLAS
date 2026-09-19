import React from 'react';
import { EvidenceType, ValidationStatus } from '../../types/employee';
import {
  BookOpen,
  Briefcase,
  FolderGit2,
  Award,
  Sparkles,
  CheckCircle2,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';

interface EvidenceTypeBadgeProps {
  type: EvidenceType;
  className?: string;
  size?: 'sm' | 'md';
}

export function EvidenceTypeBadge({ type, className = '', size = 'sm' }: EvidenceTypeBadgeProps) {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  switch (type) {
    case 'work_experience':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 ${sizeClasses} ${className}`}
        >
          <Briefcase className="w-3 h-3 text-slate-500" />
          <span>Work Experience</span>
        </span>
      );
    case 'project':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 ${sizeClasses} ${className}`}
        >
          <FolderGit2 className="w-3 h-3 text-emerald-600" />
          <span>Project Deliverable</span>
        </span>
      );
    case 'certification':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 ${sizeClasses} ${className}`}
        >
          <Award className="w-3 h-3 text-slate-500" />
          <span>Certification</span>
        </span>
      );
    case 'activity':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-indigo-50/70 text-indigo-700 border border-indigo-200/60 ${sizeClasses} ${className}`}
        >
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>Learning Activity</span>
        </span>
      );
    case 'assessment':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200/80 ${sizeClasses} ${className}`}
        >
          <Sparkles className="w-3 h-3 text-indigo-600" />
          <span>AI Validated</span>
        </span>
      );
    case 'learning':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 ${sizeClasses} ${className}`}
        >
          <BookOpen className="w-3 h-3 text-amber-600" />
          <span>Course Learning</span>
        </span>
      );
  }
}

interface ValidationStatusBadgeProps {
  status: ValidationStatus;
  className?: string;
  size?: 'sm' | 'md';
}

export function ValidationStatusBadge({
  status,
  className = '',
  size = 'sm',
}: ValidationStatusBadgeProps) {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  switch (status) {
    case 'outcome_verified':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 ${sizeClasses} ${className}`}
          title="Deliverables and measurable project outcomes have been evaluated"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Outcome-verified</span>
        </span>
      );
    case 'experience_based':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 ${sizeClasses} ${className}`}
          title="Direct operational experience documented in production roles"
        >
          <FileCheck2 className="w-3 h-3 text-slate-500" />
          <span>Experience-based</span>
        </span>
      );
    case 'credential_verified':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 ${sizeClasses} ${className}`}
          title="Standardized assessment passed via recognized issuing authority"
        >
          <Award className="w-3 h-3 text-slate-500" />
          <span>Credential-verified</span>
        </span>
      );
    case 'assessment_verified':
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200/80 ${sizeClasses} ${className}`}
          title="Concept understanding verified via Course-Grounded AI Adaptive Interview"
        >
          <Sparkles className="w-3 h-3 text-indigo-600" />
          <span>Assessment-verified</span>
        </span>
      );
    case 'not_assessed':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1 font-medium rounded-md bg-slate-50 text-slate-600 border border-slate-200/70 ${sizeClasses} ${className}`}
          title="Learning or self-study reported; insufficient deliverable evidence for proficiency assessment"
        >
          <ShieldAlert className="w-3 h-3 text-slate-400" />
          <span>Not assessed</span>
        </span>
      );
  }
}
