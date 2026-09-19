import React, { useState, useRef } from 'react';
import { Upload, FileText, ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { SAMPLE_RESUMES, SampleResumeData } from '../../../data/sampleResumes';

interface ResumeUploadStepProps {
  onFileSelected: (file: File | { name: string; type: string; rawText: string }) => void;
  onSkip: () => void;
  onBack: () => void;
  isLoading: boolean;
}

export function ResumeUploadStep({
  onFileSelected,
  onSkip,
  onBack,
  isLoading,
}: ResumeUploadStepProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedSample, setSelectedSample] = useState<SampleResumeData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      onFileSelected(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      onFileSelected(file);
    }
  };

  const handleSelectSample = (sample: SampleResumeData) => {
    setSelectedSample(sample);
    onFileSelected({
      name: sample.fileName,
      type: sample.fileType === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      rawText: sample.rawText,
    });
  };

  return (
    <div id="resume-upload-step" className="space-y-7 animate-in fade-in-50 duration-300">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-widest font-bold text-indigo-700">
            Step 2 of 3 &bull; Profile Automation
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Build your profile from your resume
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Upload your resume and we'll extract your professional information to pre-fill your talent
          profile. You can review and edit everything before creating your profile.
        </p>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        id="resume-dropzone"
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all cursor-pointer ${
          isDragging
            ? 'border-indigo-600 bg-indigo-50/50 scale-[1.01]'
            : 'border-stone-300 hover:border-slate-400 bg-stone-50/40 hover:bg-stone-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isLoading}
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 shadow-xs flex items-center justify-center text-slate-700">
            <Upload className="w-6 h-6 text-slate-700" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              <span className="text-indigo-700 hover:underline">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500">
              Supported formats: PDF, DOCX (up to 10MB)
            </p>
          </div>

          <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-400">
            <span>✓ Text Extraction</span>
            <span>&bull;</span>
            <span>✓ AI Information Extraction</span>
            <span>&bull;</span>
            <span>✓ Editable Draft</span>
          </div>
        </div>
      </div>

      {/* Preset Sample Resumes to Test Instantly */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Or test with a verified sample resume</span>
          </span>
          <span className="text-[11px] text-slate-400">Instant extraction demo</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SAMPLE_RESUMES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              id={`btn-sample-${sample.id}`}
              onClick={() => handleSelectSample(sample)}
              disabled={isLoading}
              className="p-3 text-left rounded-xl border border-stone-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/20 transition-all group flex items-start justify-between cursor-pointer"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-600" />
                  <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-900">
                    {sample.name}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{sample.role}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">
                  {sample.fileName}
                </p>
              </div>
              <div className="w-5 h-5 rounded-md bg-stone-100 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-white" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation Buttons: Back and Skip */}
      <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between gap-3">
        <button
          type="button"
          id="btn-back-to-details"
          onClick={onBack}
          disabled={isLoading}
          className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-slate-600 hover:bg-stone-100 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to account details</span>
        </button>

        <button
          type="button"
          id="btn-skip-resume"
          onClick={onSkip}
          disabled={isLoading}
          className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
        >
          Skip and enter manually
        </button>
      </div>
    </div>
  );
}
