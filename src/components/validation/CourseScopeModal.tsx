import React from 'react';
import { useValidation } from '../../context/ValidationContext';
import { X, ShieldCheck, Ban, CheckCircle, ArrowRight } from 'lucide-react';

export function CourseScopeModal() {
  const {
    isScopeModalOpen,
    closeCourseScope,
    selectedCourseForPreview,
    courseScopeKnowledge,
    openSetup,
  } = useValidation();

  if (!isScopeModalOpen || !selectedCourseForPreview) return null;

  const handleStartSetup = () => {
    closeCourseScope();
    openSetup(selectedCourseForPreview);
  };

  return (
    <div
      id="course-scope-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={closeCourseScope}
    >
      <div
        id="course-scope-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200/80 flex items-start justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Syllabus Boundary Inspection
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {selectedCourseForPreview.courseName}
            </h2>
            <p className="text-xs text-slate-500">
              {selectedCourseForPreview.provider || 'Enterprise Curriculum'}
            </p>
          </div>
          <button
            id="btn-close-course-scope"
            onClick={closeCourseScope}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-600 inline mr-1.5 align-text-bottom" />
            <span>
              The AI validation agent is strictly bound to the syllabus topics below. Any question touching concepts outside this boundary is rejected.
            </span>
          </div>

          {courseScopeKnowledge ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Permitted Concepts */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  Included in Scope ({courseScopeKnowledge.allowedConcepts.length})
                </span>
                <div className="space-y-1">
                  {courseScopeKnowledge.allowedConcepts.map((c) => (
                    <div
                      key={c}
                      className="p-2 rounded bg-slate-50 border border-slate-200/70 text-slate-800"
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              {/* Excluded Concepts */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                  <Ban className="w-3.5 h-3.5 text-rose-600" />
                  Excluded from Scope ({courseScopeKnowledge.excludedTopics.length})
                </span>
                <div className="space-y-1">
                  {courseScopeKnowledge.excludedTopics.map((c) => (
                    <div
                      key={c}
                      className="p-2 rounded bg-slate-50 border border-slate-200/70 text-slate-500"
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                Documented Course Topics
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedCourseForPreview.topicsCovered.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded-md text-xs bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={closeCourseScope}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handleStartSetup}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            <span>Proceed to Validation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
