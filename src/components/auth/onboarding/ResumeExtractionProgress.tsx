import React from 'react';
import { Loader2, CheckCircle2, Circle, AlertCircle, FileText, Sparkles } from 'lucide-react';

export interface ExtractionProgressState {
  stage: 'text_extraction' | 'ai_extraction' | 'complete' | 'error';
  fileName: string;
  fileSizeLabel?: string;
  characterCount?: number;
  currentStepMessage: string;
  error?: string;
}

interface ResumeExtractionProgressProps {
  progress: ExtractionProgressState;
  onRetry?: () => void;
  onCancel?: () => void;
}

export function ResumeExtractionProgress({
  progress,
  onRetry,
  onCancel,
}: ResumeExtractionProgressProps) {
  const isTextDone =
    progress.stage === 'ai_extraction' || progress.stage === 'complete';

  // Sub-checklists for AI Extraction
  const steps = [
    { id: 'upload', label: 'Resume uploaded', done: true },
    {
      id: 'text',
      label: progress.characterCount
        ? `Extracting document text (${progress.characterCount.toLocaleString()} characters extracted)`
        : 'Extracting document text',
      done: isTextDone,
      inProgress: progress.stage === 'text_extraction',
    },
    {
      id: 'prof_info',
      label: 'Identifying professional information',
      done:
        progress.stage === 'complete' ||
        (progress.stage === 'ai_extraction' &&
          !progress.currentStepMessage.includes('professional information')),
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('professional information'),
    },
    {
      id: 'exp',
      label: 'Identifying experience',
      done:
        progress.stage === 'complete' ||
        (progress.stage === 'ai_extraction' &&
          !progress.currentStepMessage.includes('experience') &&
          !progress.currentStepMessage.includes('professional information')),
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('experience'),
    },
    {
      id: 'projects',
      label: 'Identifying projects & outcomes',
      done:
        progress.stage === 'complete' ||
        (progress.stage === 'ai_extraction' &&
          (progress.currentStepMessage.includes('education') ||
            progress.currentStepMessage.includes('certifications') ||
            progress.currentStepMessage.includes('career'))),
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('projects'),
    },
    {
      id: 'learning',
      label: 'Identifying education / learning',
      done:
        progress.stage === 'complete' ||
        (progress.stage === 'ai_extraction' &&
          (progress.currentStepMessage.includes('certifications') ||
            progress.currentStepMessage.includes('career'))),
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('education'),
    },
    {
      id: 'certifications',
      label: 'Identifying certifications & credentials',
      done:
        progress.stage === 'complete' ||
        (progress.stage === 'ai_extraction' &&
          progress.currentStepMessage.includes('career')),
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('certifications'),
    },
    {
      id: 'signals',
      label: 'Identifying career signals & capabilities',
      done: progress.stage === 'complete',
      inProgress:
        progress.stage === 'ai_extraction' &&
        progress.currentStepMessage.includes('career'),
    },
  ];

  return (
    <div
      id="resume-extraction-progress"
      className="p-8 sm:p-9 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-7 animate-in fade-in-50 duration-300"
    >
      {/* File Header Card */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">
              {progress.fileName}
            </p>
            <p className="text-[11px] text-slate-500">
              {progress.stage === 'text_extraction'
                ? 'Phase 1: Document text extraction'
                : progress.stage === 'ai_extraction'
                ? 'Phase 2: Semantic profile structuring'
                : progress.stage === 'complete'
                ? 'Extraction verified'
                : 'Processing issue'}
            </p>
          </div>
        </div>

        {progress.stage !== 'error' ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="hidden sm:inline">Processing</span>
          </div>
        ) : (
          <span className="text-xs font-semibold text-rose-600">Failed</span>
        )}
      </div>

      {/* Main Status Heading */}
      <div className="space-y-1.5 text-center sm:text-left">
        <h3 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 justify-center sm:justify-start">
          <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
          <span>
            {progress.stage === 'text_extraction'
              ? 'Extracting text from resume'
              : progress.stage === 'ai_extraction'
              ? 'Analyzing professional profile'
              : progress.stage === 'complete'
              ? 'Profile extracted successfully'
              : 'Extraction failed'}
          </span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-500">
          {progress.stage === 'text_extraction'
            ? 'Parsing raw document streams before semantic structuring...'
            : progress.stage === 'ai_extraction'
            ? 'Grounding work experience, projects, and credentials without hallucinations...'
            : progress.stage === 'complete'
            ? 'Preparing review view...'
            : 'We could not extract readable content from this file.'}
        </p>
      </div>

      {/* Step-by-Step Progress List */}
      <div className="space-y-2.5 pt-1">
        {steps.map((step) => {
          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 text-xs p-2 rounded-lg transition-colors ${
                step.inProgress
                  ? 'bg-indigo-50/70 text-indigo-950 font-semibold'
                  : step.done
                  ? 'text-slate-800 font-medium'
                  : 'text-slate-400'
              }`}
            >
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : step.inProgress ? (
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300 shrink-0" />
              )}
              <span className="truncate">{step.label}</span>
            </div>
          );
        })}
      </div>

      {/* Error state if occurred */}
      {progress.stage === 'error' && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Document text extraction failed</p>
              <p className="text-rose-700 mt-0.5">
                {progress.error ||
                  'The uploaded file could not be parsed. Please try uploading a PDF, DOCX, or plain text file, or use a sample resume.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Try again
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-1.5 border border-rose-300 text-rose-800 hover:bg-rose-100 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Choose another file or enter manually
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
