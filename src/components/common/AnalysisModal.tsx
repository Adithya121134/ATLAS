import React from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { Sparkles, Loader2, ShieldCheck, Database, FileCheck } from 'lucide-react';

export function AnalysisModal() {
  const { isAnalyzing, analysisProgress } = useEmployee();

  if (!isAnalyzing) return null;

  return (
    <div
      id="analysis-progress-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analysis-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 id="analysis-modal-title" className="text-base font-semibold text-slate-900">
              AI Evidence Synthesis
            </h3>
            <p className="text-xs text-slate-500">
              Correlating work experience & learning records
            </p>
          </div>
        </div>

        <div className="space-y-4 my-6">
          <div className="flex items-center gap-3 text-sm text-slate-700 font-medium">
            <Loader2 className="w-4 h-4 text-indigo-600 animate-spin shrink-0" />
            <span className="min-h-[1.5rem]">{analysisProgress}</span>
          </div>

          {/* Progress visual indicators */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Database className="w-3.5 h-3.5 text-slate-400" />
              <span>Scanning project deliverables & metrics</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FileCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Separating course learning from demonstrated skills</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Enforcing non-synthetic validation rules</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-900 leading-relaxed">
          <strong className="font-semibold block mb-0.5">Enterprise Governance Rule:</strong>
          Course and certification entries will be cataloged without arbitrary percentage scores.
        </div>
      </div>
    </div>
  );
}
