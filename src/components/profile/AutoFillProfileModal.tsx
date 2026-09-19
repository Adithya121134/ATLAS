import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Bot,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Check,
  Loader2,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useEmployee } from '../../context/EmployeeContext';
import { resumeTextExtractionService } from '../../services/resume/resumeTextExtractionService';
import { resumeProfileExtractionService } from '../../services/resume/resumeProfileExtractionService';
import { SAMPLE_RESUMES, SampleResumeData } from '../../data/sampleResumes';
import { EmployeeProfileDraft } from '../../types/resume';
import { EmployeeProfile } from '../../types/employee';

interface AutoFillProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalStep = 'upload' | 'analyzing' | 'preview';

export function AutoFillProfileModal({ isOpen, onClose }: AutoFillProfileModalProps) {
  const { profile: currentProfile, setCompleteProfile, showNotification } = useEmployee();

  const [step, setStep] = useState<ModalStep>('upload');
  const [fileName, setFileName] = useState('');
  const [characterCount, setCharacterCount] = useState<number | undefined>(undefined);
  const [agentStep, setAgentStep] = useState('Initiating document ingestion...');
  const [draft, setDraft] = useState<EmployeeProfileDraft | null>(null);
  const [activeAgents, setActiveAgents] = useState([
    { id: 'ingest', name: 'Document Ingestion Agent', status: 'waiting', description: 'Raw format OCR & text tokenization' },
    { id: 'llm', name: 'LLM Career Extraction Agent', status: 'waiting', description: 'Gemini 3.8 Flash entity synthesis' },
    { id: 'governance', name: 'Evidence Governance Agent', status: 'waiting', description: 'Anti-hallucination & integrity audit' },
    { id: 'harmonizer', name: 'Profile Harmonizer Agent', status: 'waiting', description: 'Diff calculation against existing profile' },
  ]);
  const [mergeMode, setMergeMode] = useState<'merge' | 'replace'>('merge');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleStartParsing = async (
    file: File | { name: string; type: string; rawText: string }
  ) => {
    setFileName(file.name);
    setStep('analyzing');
    setErrorMessage(null);

    // Agent 1: Ingestion
    setActiveAgents((prev) =>
      prev.map((a) => (a.id === 'ingest' ? { ...a, status: 'running' } : a))
    );
    setAgentStep('Ingesting document and extracting text streams...');

    try {
      const textResult = await resumeTextExtractionService.extractText(file);
      setCharacterCount(textResult.characterCount);

      setActiveAgents((prev) =>
        prev.map((a) =>
          a.id === 'ingest'
            ? { ...a, status: 'completed' }
            : a.id === 'llm'
            ? { ...a, status: 'running' }
            : a
        )
      );

      // Agent 2: LLM Extraction
      setAgentStep('Prompting Gemini 3.8 Flash LLM for structured entity extraction...');

      const extractedDraft = await resumeProfileExtractionService.extractProfile(
        textResult.text,
        {
          onProgress: (msg) => {
            setAgentStep(msg);
            if (msg.includes('Governance') || msg.includes('certifications')) {
              setActiveAgents((prev) =>
                prev.map((a) =>
                  a.id === 'llm'
                    ? { ...a, status: 'completed' }
                    : a.id === 'governance'
                    ? { ...a, status: 'running' }
                    : a
                )
              );
            }
          },
          existingUserData: {
            fullName: currentProfile.basicInfo.fullName,
            email: currentProfile.basicInfo.email,
            role: currentProfile.basicInfo.currentRole,
          },
        }
      );

      // Agent 3 & 4: Governance & Harmonization
      setActiveAgents((prev) =>
        prev.map((a) =>
          a.id === 'governance'
            ? { ...a, status: 'completed' }
            : a.id === 'harmonizer'
            ? { ...a, status: 'completed' }
            : a
        )
      );

      setDraft(extractedDraft);
      setStep('preview');
    } catch (err: any) {
      setErrorMessage(err.message || 'Error processing document with LLM.');
      setActiveAgents((prev) =>
        prev.map((a) => (a.status === 'running' ? { ...a, status: 'error' } : a))
      );
    }
  };

  const handleApply = () => {
    if (!draft) return;

    let finalProfile: EmployeeProfile;

    if (mergeMode === 'replace') {
      finalProfile = {
        ...draft.profile,
        basicInfo: {
          ...draft.profile.basicInfo,
          department: draft.profile.basicInfo.department || currentProfile.basicInfo.department || 'Engineering',
        },
        lastUpdated: new Date().toISOString(),
      };
    } else {
      // Merge mode: retain existing items and append non-duplicate extracted items
      const existingExpRoles = new Set(
        currentProfile.workExperience.map((e) => `${(e.role || '').toLowerCase()}_${(e.company || '').toLowerCase()}`)
      );
      const newWorkExperience = [
        ...currentProfile.workExperience,
        ...draft.profile.workExperience.filter(
          (e) => !existingExpRoles.has(`${(e.role || '').toLowerCase()}_${(e.company || '').toLowerCase()}`)
        ),
      ];

      const existingProjects = new Set(
        currentProfile.projects.map((p) => (p.projectName || '').toLowerCase())
      );
      const newProjects = [
        ...currentProfile.projects,
        ...draft.profile.projects.filter(
          (p) => !existingProjects.has((p.projectName || '').toLowerCase())
        ),
      ];

      const existingCerts = new Set(
        currentProfile.certifications.map((c) => (c.certificationName || '').toLowerCase())
      );
      const newCerts = [
        ...currentProfile.certifications,
        ...draft.profile.certifications.filter(
          (c) => !existingCerts.has((c.certificationName || '').toLowerCase())
        ),
      ];

      const existingLearning = new Set(
        currentProfile.learning.map((l) => (l.courseName || '').toLowerCase())
      );
      const newLearning = [
        ...currentProfile.learning,
        ...draft.profile.learning.filter(
          (l) => !existingLearning.has((l.courseName || '').toLowerCase())
        ),
      ];

      const existingActivities = new Set(
        currentProfile.learningActivities.map((a) => (a.title || '').toLowerCase())
      );
      const newActivities = [
        ...currentProfile.learningActivities,
        ...(draft.profile.learningActivities || []).filter(
          (a) => !existingActivities.has((a.title || '').toLowerCase())
        ),
      ];

      finalProfile = {
        ...currentProfile,
        basicInfo: {
          fullName: draft.profile.basicInfo.fullName || currentProfile.basicInfo.fullName,
          currentRole: draft.profile.basicInfo.currentRole || currentProfile.basicInfo.currentRole,
          department: draft.profile.basicInfo.department || currentProfile.basicInfo.department || 'Engineering',
          yearsOfExperience:
            draft.profile.basicInfo.yearsOfExperience !== undefined && draft.profile.basicInfo.yearsOfExperience > 0
              ? draft.profile.basicInfo.yearsOfExperience
              : currentProfile.basicInfo.yearsOfExperience,
          email: draft.profile.basicInfo.email || currentProfile.basicInfo.email,
          location: draft.profile.basicInfo.location || currentProfile.basicInfo.location,
          careerInterestsSummary:
            draft.profile.basicInfo.careerInterestsSummary ||
            currentProfile.basicInfo.careerInterestsSummary,
        },
        workExperience: newWorkExperience,
        projects: newProjects,
        learning: newLearning,
        certifications: newCerts,
        learningActivities: newActivities,
        careerInterests: {
          desiredRoles: Array.from(new Set([
            ...currentProfile.careerInterests.desiredRoles,
            ...(draft.profile.careerInterests?.desiredRoles || []),
          ])),
          preferredDomains: Array.from(new Set([
            ...currentProfile.careerInterests.preferredDomains,
            ...(draft.profile.careerInterests?.preferredDomains || []),
          ])),
          skillsToDevelop: Array.from(new Set([
            ...currentProfile.careerInterests.skillsToDevelop,
            ...(draft.profile.careerInterests?.skillsToDevelop || []),
          ])),
        },
        lastUpdated: new Date().toISOString(),
      };
    }

    setCompleteProfile(finalProfile);
    showNotification(
      `Profile auto-filled successfully (${
        mergeMode === 'merge' ? 'Merged with existing records' : 'Replaced with document'
      }).`,
      'success'
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="autofill-profile-modal"
        className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden text-slate-900"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  AI Document &amp; Resume Parser
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Gemini 3.8 Flash &bull; Multi-Agent
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Extract professional evidence and auto-fill your talent profile
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-stone-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: Upload or Choose Sample */}
          {step === 'upload' && (
            <div className="space-y-6">
              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-indigo-500 bg-stone-50/50 hover:bg-indigo-50/20 p-8 rounded-2xl text-center cursor-pointer transition-all space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleStartParsing(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />

                <div className="w-12 h-12 mx-auto rounded-xl bg-white border border-stone-200 shadow-xs flex items-center justify-center text-indigo-600">
                  <Upload className="w-6 h-6" />
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    <span className="text-indigo-700 hover:underline">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-slate-500">
                    Upload your resume, CV, or performance document (PDF, DOCX, TXT)
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-center gap-3 text-[11px] text-slate-400">
                  <span>✓ Text Tokenizer</span>
                  <span>&bull;</span>
                  <span>✓ LLM Entity Extractor</span>
                  <span>&bull;</span>
                  <span>✓ Governance Audit</span>
                </div>
              </div>

              {/* Sample Resumes */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Quick Test with Verified Sample Document</span>
                  </span>
                  <span className="text-[11px] text-slate-400">No file upload required</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SAMPLE_RESUMES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() =>
                        handleStartParsing({
                          name: sample.fileName,
                          type: 'application/pdf',
                          rawText: sample.rawText,
                        })
                      }
                      className="p-3 text-left rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white hover:border-indigo-300 transition-all flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                          {sample.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{sample.role}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-mono">{sample.fileName}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Analyzing with Multi-Agent Pipeline */}
          {step === 'analyzing' && (
            <div className="space-y-6 py-4">
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-indigo-700 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-indigo-950">{fileName}</p>
                    <p className="text-[11px] text-indigo-700">{agentStep}</p>
                  </div>
                </div>
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              </div>

              {/* Multi-Agent Orchestration Visualizer */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  Agent Orchestration Telemetry
                </span>

                <div className="space-y-2.5">
                  {activeAgents.map((agent) => (
                    <div
                      key={agent.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        agent.status === 'completed'
                          ? 'border-emerald-200 bg-emerald-50/40 text-emerald-950'
                          : agent.status === 'running'
                          ? 'border-indigo-300 bg-indigo-50/50 text-indigo-950'
                          : 'border-stone-200 bg-stone-50/50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {agent.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : agent.status === 'running' ? (
                          <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-300 shrink-0" />
                        )}
                        <div>
                          <p className="text-xs font-bold">{agent.name}</p>
                          <p className="text-[11px] text-slate-500">{agent.description}</p>
                        </div>
                      </div>

                      <span className="text-[10px] uppercase font-mono font-semibold">
                        {agent.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2">
                  <p className="font-bold">Extraction encountered an issue:</p>
                  <p>{errorMessage}</p>
                  <button
                    type="button"
                    onClick={() => setStep('upload')}
                    className="px-3 py-1.5 bg-rose-700 text-white rounded-lg font-semibold hover:bg-rose-800 cursor-pointer"
                  >
                    Try another document
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Preview & Auto-Fill Decision */}
          {step === 'preview' && draft && (
            <div className="space-y-6">
              {/* Agent Success Banner */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs text-emerald-950">
                  <p className="font-bold">
                    Extraction Completed by Multi-Agent LLM Pipeline ({draft.metadata.engine || 'Gemini 3.8 Flash'})
                  </p>
                  <p className="text-emerald-800 text-[11px]">
                    Extracted {draft.profile.workExperience.length} work experiences,{' '}
                    {draft.profile.projects.length} project deliverables, and{' '}
                    {draft.profile.certifications.length} certifications. Review the diff below before auto-filling.
                  </p>
                </div>
              </div>

              {/* Mode Toggle: Merge vs Replace */}
              <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Auto-Fill Strategy
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMergeMode('merge')}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      mergeMode === 'merge'
                        ? 'border-indigo-600 bg-white shadow-2xs'
                        : 'border-stone-200 hover:bg-white text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Merge &amp; Append</span>
                      {mergeMode === 'merge' && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Preserves existing entries and adds new ones from document
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMergeMode('replace')}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      mergeMode === 'replace'
                        ? 'border-indigo-600 bg-white shadow-2xs'
                        : 'border-stone-200 hover:bg-white text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Replace Profile</span>
                      {mergeMode === 'replace' && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Replaces existing profile entirely with extracted document draft
                    </p>
                  </button>
                </div>
              </div>

              {/* Diff Summary Cards */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Summary of Extracted Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Full Name</span>
                    <p className="font-semibold text-slate-900">
                      {draft.profile.basicInfo.fullName || '(Unchanged)'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Current Role</span>
                    <p className="font-semibold text-slate-900">
                      {draft.profile.basicInfo.currentRole || '(Unchanged)'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Department</span>
                    <p className="font-semibold text-slate-900">
                      {draft.profile.basicInfo.department || <span className="text-slate-400 italic">Not found (anti-hallucination)</span>}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Experience</span>
                    <p className="font-semibold text-slate-900">
                      {draft.profile.basicInfo.yearsOfExperience} years
                    </p>
                  </div>
                </div>

                {/* Work Experience Preview */}
                <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/40 space-y-2">
                  <span className="text-xs font-bold text-slate-800">
                    Extracted Work Experience ({draft.profile.workExperience.length})
                  </span>
                  <div className="space-y-1.5">
                    {draft.profile.workExperience.map((we) => (
                      <div key={we.id} className="text-xs flex items-center justify-between p-2 rounded-lg bg-white border border-stone-200">
                        <span className="font-medium text-slate-900">{we.role} &bull; {we.company}</span>
                        <span className="text-slate-500 text-[11px]">{we.startDate} — {we.endDate}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects Preview */}
                {draft.profile.projects.length > 0 && (
                  <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/40 space-y-2">
                    <span className="text-xs font-bold text-slate-800">
                      Extracted Deliverables &amp; Projects ({draft.profile.projects.length})
                    </span>
                    <div className="space-y-1.5">
                      {draft.profile.projects.map((pr) => (
                        <div key={pr.id} className="text-xs p-2 rounded-lg bg-white border border-stone-200">
                          <p className="font-medium text-slate-900">{pr.projectName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{pr.outcomeAchievement}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-between bg-stone-50/70">
          {step === 'upload' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <div className="text-[11px] text-slate-400">
                Supports PDF, DOCX, TXT
              </div>
            </>
          ) : step === 'analyzing' ? (
            <>
              <button
                type="button"
                onClick={() => setStep('upload')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel Extraction
              </button>
              <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Multi-agent processing active</span>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep('upload')}
                className="px-3.5 py-1.5 border border-stone-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
              >
                Parse Another Document
              </button>

              <button
                type="button"
                id="btn-confirm-autofill-profile"
                onClick={handleApply}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Auto-Fill Profile with AI Extracted Data</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
