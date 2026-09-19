import React, { useState } from 'react';
import { useValidation } from '../../context/ValidationContext';
import { InterviewConfig, InterviewMode, InterviewLength, PreferredDifficulty } from '../../types/validation';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';

export function InterviewSetupModal() {
  const {
    isSetupModalOpen,
    closeSetup,
    selectedCourseForSetup,
    startInterview,
    isProcessing,
  } = useValidation();

  const [mode, setMode] = useState<InterviewMode>('adaptive');
  const [length, setLength] = useState<InterviewLength>('standard');
  const [difficulty, setDifficulty] = useState<PreferredDifficulty>('mixed');

  if (!isSetupModalOpen || !selectedCourseForSetup) return null;

  const handleLaunch = () => {
    const config: InterviewConfig = {
      mode,
      length,
      preferredDifficulty: difficulty,
    };
    startInterview(selectedCourseForSetup, config);
  };

  return (
    <div
      id="setup-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={closeSetup}
    >
      <div
        id="setup-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden my-8 animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200/80 flex items-start justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Configure Validation Session
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {selectedCourseForSetup.courseName}
            </h2>
          </div>
          <button
            id="btn-close-setup"
            onClick={closeSetup}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Mode Selection */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Assessment Mode</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('adaptive')}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                  mode === 'adaptive'
                    ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="block text-xs">Adaptive Flow</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  Dynamically branches based on answer depth.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('standard')}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                  mode === 'standard'
                    ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="block text-xs">Standard Linear</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  Even coverage across syllabus topics.
                </span>
              </button>
            </div>
          </div>

          {/* Length */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Session Length</label>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { id: 'quick', label: 'Quick', desc: '3–5 questions' },
                { id: 'standard', label: 'Standard', desc: '6–8 questions' },
                { id: 'comprehensive', label: 'In-Depth', desc: '9–12 questions' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLength(opt.id as InterviewLength)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    length === opt.id
                      ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block text-xs">{opt.label}</span>
                  <span className="text-[10px] text-slate-400 block">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Difficulty Profile</label>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { id: 'fundamental', label: 'Fundamental' },
                { id: 'mixed', label: 'Balanced Mixed' },
                { id: 'advanced', label: 'Rigorous / Adv.' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDifficulty(opt.id as PreferredDifficulty)}
                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                    difficulty === opt.id
                      ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Voluntary & strictly confidential</span>

          <div className="flex items-center gap-2">
            <button
              onClick={closeSetup}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-launch-interview"
              onClick={handleLaunch}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{isProcessing ? 'Initializing...' : 'Begin Session'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
