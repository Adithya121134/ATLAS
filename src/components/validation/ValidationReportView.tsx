import React from 'react';
import { useValidation } from '../../context/ValidationContext';
import { useEmployee } from '../../context/EmployeeContext';
import { Check, AlertCircle, Circle, RotateCcw, ArrowRight } from 'lucide-react';

export function ValidationReportView() {
  const { activeSession, validateAgain, availableCourses, setSelectedTimelineSkill } =
    useValidation();
  const { navigate } = useEmployee();

  if (!activeSession || !activeSession.validationReport) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
        <p className="text-slate-500 text-xs">No completed validation report available.</p>
        <button
          onClick={() => navigate('/employee/validation')}
          className="px-3.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const report = activeSession.validationReport;
  const targetCourse = availableCourses.find((c) => c.id === report.courseId) || {
    id: report.courseId,
    courseName: report.courseName,
    provider: report.provider,
    topicsCovered: [],
    completionDate: '',
  };

  const handleRetake = () => {
    validateAgain(targetCourse);
  };

  const handleGoToSkills = () => {
    navigate('/employee/skills');
  };

  const handleGoToTimeline = () => {
    setSelectedTimelineSkill(report.skillNameLinked);
    navigate('/employee/evidence');
  };

  return (
    <div id="validation-report-view" className="space-y-8 pb-20 animate-in fade-in duration-200">
      {/* Report Header */}
      <div className="pb-3 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div className="space-y-1">
          <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">
            Validation Report
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {report.skillNameLinked}
          </h1>
          <p className="text-xs text-slate-500">
            Course curriculum: {report.courseName} · Provider: {report.provider}
          </p>
        </div>

        <div className="text-right text-xs text-slate-400">
          <span>Completed {new Date(report.completedAt).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Synthesis Callout */}
      <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50 space-y-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
          Evidence Synthesis
        </span>
        <p className="text-xs text-slate-700 leading-relaxed">
          {report.evidenceSummary}
        </p>
      </div>

      {/* Concept Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Demonstrated */}
        <div className="space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-900">Demonstrated</span>
            <span className="text-xs font-semibold text-emerald-700">
              {report.demonstratedConcepts.length}
            </span>
          </div>
          <div className="space-y-1.5 text-xs">
            {report.demonstratedConcepts.map((concept, idx) => (
              <div
                key={idx}
                className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200/70 text-emerald-950 flex items-center justify-between"
              >
                <span>{concept}</span>
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
            ))}
            {report.demonstratedConcepts.length === 0 && (
              <p className="text-xs text-slate-400 italic">None strongly demonstrated.</p>
            )}
          </div>
        </div>

        {/* Partial Evidence */}
        <div className="space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-900">Partial Evidence</span>
            <span className="text-xs font-semibold text-amber-700">
              {report.partialConcepts.length}
            </span>
          </div>
          <div className="space-y-1.5 text-xs">
            {report.partialConcepts.map((concept, idx) => (
              <div
                key={idx}
                className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/70 text-amber-950 flex items-center justify-between"
              >
                <span>{concept}</span>
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              </div>
            ))}
            {report.partialConcepts.length === 0 && (
              <p className="text-xs text-slate-400 italic">No partial concepts.</p>
            )}
          </div>
        </div>

        {/* Not Assessed / Pending */}
        <div className="space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-900">Pending Coverage</span>
            <span className="text-xs font-semibold text-slate-500">
              {report.unassessedConcepts.length}
            </span>
          </div>
          <div className="space-y-1.5 text-xs">
            {report.unassessedConcepts.map((concept, idx) => (
              <div
                key={idx}
                className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-between"
              >
                <span>{concept}</span>
                <Circle className="w-3 h-3 text-slate-300 shrink-0" />
              </div>
            ))}
            {report.unassessedConcepts.length === 0 && (
              <p className="text-xs text-slate-400 italic">Entire syllabus covered.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Next Evidence */}
      {report.recommendedNextEvidence && report.recommendedNextEvidence.length > 0 && (
        <div className="p-4 rounded-xl border border-slate-200/80 bg-white space-y-2">
          <span className="text-xs font-bold text-slate-900 block">
            Recommended Action to Strengthen Capability
          </span>
          <div className="space-y-1.5 text-xs text-slate-600">
            {report.recommendedNextEvidence.map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-slate-400 font-mono text-[11px]">{idx + 1}.</span>
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session Integrity Signals Record */}
      <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50 space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
          Session Integrity Context
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2 bg-white rounded-lg border border-slate-200/60">
            <span className="text-[10px] text-slate-400 block font-mono">Mobile Companion</span>
            <span className="font-semibold text-slate-800">
              {activeSession.mobilePaired ? 'Verified ✓' : 'Optional / Standby'}
            </span>
          </div>
          <div className="p-2 bg-white rounded-lg border border-slate-200/60">
            <span className="text-[10px] text-slate-400 block font-mono">Side Desk Angle</span>
            <span className="font-semibold text-slate-800">
              {activeSession.mobileCameraActive ? 'Streamed ✓' : 'Not Enabled'}
            </span>
          </div>
          <div className="p-2 bg-white rounded-lg border border-slate-200/60">
            <span className="text-[10px] text-slate-400 block font-mono">Laptop Camera</span>
            <span className="font-semibold text-slate-800">
              {activeSession.laptopCameraActive ? 'Active ✓' : 'Standard'}
            </span>
          </div>
          <div className="p-2 bg-white rounded-lg border border-slate-200/60">
            <span className="text-[10px] text-slate-400 block font-mono">Assessment Mode</span>
            <span className="font-semibold text-slate-800 font-mono">Adaptive AI</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 leading-tight">
          Integrity signals provide voluntary contextual signals for review and do not solely dictate skill verification.
        </p>
      </div>

      {/* Actions */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200/80">
        <button
          onClick={handleRetake}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retake Validation</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGoToTimeline}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            View Evidence Timeline
          </button>
          <button
            onClick={handleGoToSkills}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
          >
            <span>View Capability Intelligence</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
