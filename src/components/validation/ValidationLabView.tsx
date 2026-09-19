import React from 'react';
import { CourseSelectionView } from './CourseSelectionView';
import { CourseScopeModal } from './CourseScopeModal';
import { InterviewSetupModal } from './InterviewSetupModal';
import { Sparkles, ShieldCheck } from 'lucide-react';

export function ValidationLabView() {
  return (
    <div id="validation-lab-container" className="space-y-8 pb-20 animate-in fade-in duration-200">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            AI Skill Validation Lab
          </h1>
          <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
            Voluntary, course-grounded adaptive assessment to corroborate capability depth.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Course Boundary Governance</span>
        </div>
      </section>

      {/* Main Course Catalog View */}
      <CourseSelectionView />

      {/* Embedded Modals */}
      <CourseScopeModal />
      <InterviewSetupModal />
    </div>
  );
}
