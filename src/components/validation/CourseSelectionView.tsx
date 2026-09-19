import React from 'react';
import { useValidation } from '../../context/ValidationContext';
import { useEmployee } from '../../context/EmployeeContext';
import { CourseValidationStatus } from '../../types/validation';
import { Sparkles, ShieldCheck, CheckCircle2, Play, AlertCircle, Clock, Plus, ArrowRight } from 'lucide-react';

export function CourseSelectionView() {
  const {
    availableCourses,
    openCourseScope,
    openSetup,
    resumeSession,
    interruptedSession,
    dismissInterruptedSession,
    getCourseValidationStatus,
  } = useValidation();

  const { navigate } = useEmployee();

  const getStatusBadge = (status: CourseValidationStatus) => {
    switch (status) {
      case 'VALIDATED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            VALIDATED
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200">
            <Play className="w-3 h-3 text-indigo-600" />
            IN PROGRESS
          </span>
        );
      case 'NEEDS_MORE_EVIDENCE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            NEEDS MORE EVIDENCE
          </span>
        );
      case 'NOT_VALIDATED':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <Clock className="w-3 h-3 text-slate-400" />
            NOT VALIDATED
          </span>
        );
    }
  };

  return (
    <div id="course-selection-view" className="space-y-6">
      {/* Interrupted Session Banner */}
      {interruptedSession && (
        <div
          id="interrupted-session-banner"
          className="bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-bold">
              Resume validation session: {interruptedSession.courseName}
            </div>
            <p className="text-[11px] text-indigo-700">
              Session paused at Question #{interruptedSession.questionNumber}.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={dismissInterruptedSession}
              className="px-3 py-1.5 text-xs text-indigo-700 hover:text-indigo-900 font-medium"
            >
              Dismiss
            </button>
            <button
              onClick={() => resumeSession(interruptedSession)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              <span>Resume</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-1 border-b border-slate-200/80">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Learning Catalog & Validation Tracks</h2>
          <p className="text-xs text-slate-500">
            Course-grounded adaptive assessment strictly bounded to documented curricula.
          </p>
        </div>
        <span className="text-xs text-slate-400">
          {availableCourses.length} {availableCourses.length === 1 ? 'track' : 'tracks'} available
        </span>
      </div>

      {/* Courses Catalog */}
      {availableCourses.length === 0 ? (
        <div
          id="validation-catalog-empty"
          className="bg-white rounded-xl border border-dashed border-slate-200 p-10 text-center space-y-3"
        >
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No completed courses eligible for skill validation. Add completed courses to your profile to begin.
          </p>
          <button
            onClick={() => navigate('/employee/profile')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Course to Profile</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableCourses.map((course) => {
            const status = getCourseValidationStatus(course.id);

            return (
              <div
                key={course.id}
                id={`course-card-${course.id}`}
                className="p-5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 font-medium">
                      {course.provider || 'Enterprise Curriculum'}
                    </span>
                    {getStatusBadge(status)}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {course.courseName}
                    </h3>
                  </div>

                  {course.topicsCovered.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Syllabus Scope
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {course.topicsCovered.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openCourseScope(course)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Inspect Scope
                  </button>

                  <button
                    type="button"
                    onClick={() => openSetup(course)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{status === 'VALIDATED' ? 'Re-Validate' : 'Start Validation'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
