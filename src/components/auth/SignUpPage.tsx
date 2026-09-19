import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useEmployee } from '../../context/EmployeeContext';
import {
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sparkles,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { ResumeUploadStep } from './onboarding/ResumeUploadStep';
import {
  ResumeExtractionProgress,
  ExtractionProgressState,
} from './onboarding/ResumeExtractionProgress';
import { ConflictResolutionCard } from './onboarding/ConflictResolutionCard';
import { ProfileReviewSection } from './onboarding/ProfileReviewSection';
import { resumeTextExtractionService } from '../../services/resume/resumeTextExtractionService';
import { resumeProfileExtractionService } from '../../services/resume/resumeProfileExtractionService';
import { EmployeeProfileDraft, ConflictItem } from '../../types/resume';
import { EmployeeProfile, EMPTY_EMPLOYEE_PROFILE } from '../../types/employee';

type OnboardingStep =
  | 'account_details'
  | 'resume_upload'
  | 'extracting'
  | 'conflicts'
  | 'review';

export function SignUpPage() {
  const { signUp, error: authError, clearError } = useAuth();
  const { navigate, setCompleteProfile, showNotification } = useEmployee();

  // Step 1: Account credentials
  const [step, setStep] = useState<OnboardingStep>('account_details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  // Step 2 & 3: Resume upload & extraction progress
  const [extractionProgress, setExtractionProgress] = useState<ExtractionProgressState>({
    stage: 'text_extraction',
    fileName: '',
    currentStepMessage: 'Extracting document text...',
  });
  const [uploadedFileRef, setUploadedFileRef] = useState<
    File | { name: string; type: string; rawText: string } | null
  >(null);

  // Step 4: Conflicts
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);

  // Step 5: Draft profile for review
  const [profileDraft, setProfileDraft] = useState<EmployeeProfileDraft | null>(null);

  // Final submission state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation for Step 1
  const validateAccountDetails = (): boolean => {
    const errors: {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) {
      errors.name = 'Full name is required';
    }

    if (!trimmedEmail) {
      errors.email = 'Corporate work email is required';
    } else if (!emailRegex.test(trimmedEmail)) {
      errors.email = 'Enter a valid corporate email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinueToResume = (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validateAccountDetails()) return;
    setStep('resume_upload');
  };

  // Start Extraction Flow
  const handleStartExtraction = async (
    file: File | { name: string; type: string; rawText: string }
  ) => {
    setUploadedFileRef(file);
    setStep('extracting');
    setExtractionProgress({
      stage: 'text_extraction',
      fileName: file.name,
      currentStepMessage: 'Extracting document text...',
    });

    try {
      // Phase 1: Text extraction
      const textResult = await resumeTextExtractionService.extractText(file);

      // Phase 2: AI Profile Extraction
      setExtractionProgress({
        stage: 'ai_extraction',
        fileName: file.name,
        characterCount: textResult.characterCount || textResult.text.length,
        currentStepMessage: 'Identifying professional information...',
      });

      const draft = await resumeProfileExtractionService.extractProfile(
        textResult.text,
        {
          onProgress: (msg) => {
            setExtractionProgress((prev) => ({
              ...prev,
              currentStepMessage: msg,
            }));
          },
          existingUserData: {
            fullName: name.trim(),
            email: email.trim(),
          },
        }
      );

      // Attach file metadata
      draft.metadata.fileName = file.name;
      draft.metadata.fileType = textResult.fileType;

      // Phase 3: Check for conflicts with manually entered info in Step 1
      const identifiedConflicts: ConflictItem[] = [];

      if (
        name.trim() &&
        draft.profile.basicInfo.fullName &&
        name.trim().toLowerCase() !== draft.profile.basicInfo.fullName.toLowerCase()
      ) {
        identifiedConflicts.push({
          fieldKey: 'fullName',
          fieldLabel: 'Full Name',
          existingValue: name.trim(),
          resumeValue: draft.profile.basicInfo.fullName,
        });
      }

      if (
        email.trim() &&
        draft.profile.basicInfo.email &&
        email.trim().toLowerCase() !== draft.profile.basicInfo.email.toLowerCase()
      ) {
        identifiedConflicts.push({
          fieldKey: 'email',
          fieldLabel: 'Corporate Email',
          existingValue: email.trim(),
          resumeValue: draft.profile.basicInfo.email,
        });
      }

      setProfileDraft(draft);
      setCompleteProfile(draft.profile);

      if (identifiedConflicts.length > 0) {
        setConflicts(identifiedConflicts);
        setStep('conflicts');
      } else {
        setStep('review');
      }
    } catch (err: any) {
      setExtractionProgress((prev) => ({
        ...prev,
        stage: 'error',
        error: err.message || 'Failed to extract text or profile from this file.',
      }));
    }
  };

  // Conflict Resolution Handler
  const handleResolveConflict = (fieldKey: string, resolvedValue: string) => {
    if (!profileDraft) return;

    const updatedProfile = { ...profileDraft.profile };
    if (fieldKey === 'fullName') {
      updatedProfile.basicInfo.fullName = resolvedValue;
      setName(resolvedValue);
    } else if (fieldKey === 'email') {
      updatedProfile.basicInfo.email = resolvedValue;
      setEmail(resolvedValue);
    }

    setProfileDraft({
      ...profileDraft,
      profile: updatedProfile,
    });
    setCompleteProfile(updatedProfile);

    const remaining = conflicts.filter((c) => c.fieldKey !== fieldKey);
    setConflicts(remaining);
    if (remaining.length === 0) {
      setStep('review');
    }
  };

  // Skip resume upload and fill manually
  const handleSkipResume = () => {
    const emptyDraft: EmployeeProfileDraft = {
      profile: {
        ...EMPTY_EMPLOYEE_PROFILE,
        basicInfo: {
          ...EMPTY_EMPLOYEE_PROFILE.basicInfo,
          fullName: name.trim(),
          email: email.trim(),
        },
      },
      metadata: {
        extractedAt: new Date().toISOString(),
        rawTextSnippet: '',
        fieldStatus: {
          fullName: { status: 'user_confirmed', source: 'manual' },
          currentRole: { status: 'not_found', source: 'not_present' },
          department: { status: 'not_found', source: 'not_present' },
          yearsOfExperience: { status: 'not_found', source: 'not_present' },
          email: { status: 'user_confirmed', source: 'manual' },
          location: { status: 'not_found', source: 'not_present' },
          professionalSummary: { status: 'not_found', source: 'not_present' },
        },
        workExperienceMeta: {},
        projectsMeta: {},
        learningMeta: {},
        certificationsMeta: {},
        activitiesMeta: {},
        careerInterestsMeta: {},
      },
    };
    setProfileDraft(emptyDraft);
    setCompleteProfile(emptyDraft.profile);
    setStep('review');
  };

  // Final Confirmation: Creates account and initializes verified profile
  const handleFinalConfirm = async () => {
    if (!profileDraft) return;

    setIsSubmitting(true);
    try {
      const finalName = profileDraft.profile.basicInfo.fullName || name.trim();
      const finalEmail = profileDraft.profile.basicInfo.email || email.trim();

      // Persist complete talent profile before auth state transitions
      setCompleteProfile(profileDraft.profile);

      const result = await signUp({
        name: finalName,
        email: finalEmail,
        password,
      });

      if (result.success) {
        showNotification(
          'Account created and talent profile initialized from your resume.',
          'success'
        );
        navigate('/employee/dashboard');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="signup-workspace"
      className="min-h-screen w-full bg-[#fafaf9] text-slate-900 flex flex-col justify-between selection:bg-indigo-900 selection:text-white"
    >
      {/* Top Identity Header */}
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 pt-8 pb-4 flex items-center justify-between border-b border-stone-200/70">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-xs tracking-wider">
            TI
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm font-bold tracking-tight text-slate-900">
              Talent Intelligence
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
              EMPLOYEE ONBOARDING
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-500 hidden sm:inline">
            Already have an account?
          </span>
          <button
            type="button"
            id="link-go-to-login"
            onClick={() => navigate('/login')}
            className="text-xs font-semibold text-slate-900 hover:text-indigo-700 transition-colors cursor-pointer"
          >
            Sign in &rarr;
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-10 py-10 sm:py-14">
        {authError && (
          <div className="mb-6 p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* STEP 1: Account Details */}
        {step === 'account_details' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Context / Explanatory side */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <span className="text-[11px] uppercase tracking-widest font-bold text-indigo-700">
                  Step 1 of 3 &bull; Account Registration
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Create your Talent Intelligence account
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Join your enterprise talent capability network. Next, you can import your profile
                  directly from your resume to automatically pre-fill your credentials.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Resume-Driven Onboarding</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Upload your PDF or DOCX resume in the next step. Our parser extracts your work
                  experience, project outcomes, and certifications without manual copy-pasting.
                </p>
                <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Strict anti-hallucination verification</span>
                </div>
              </div>
            </div>

            {/* Right: Registration Form */}
            <div className="lg:col-span-7 bg-white p-7 sm:p-9 rounded-2xl border border-stone-200/90 shadow-xs">
              <form onSubmit={handleContinueToResume} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="signup-fullname"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g. Adithya Kumar"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-hidden ${
                      fieldErrors.name
                        ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                        : 'border-stone-300 focus:border-slate-900 bg-stone-50/40 focus:bg-white'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.name}</p>
                  )}
                </div>

                {/* Corporate Email */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Corporate Email
                  </label>
                  <input
                    type="email"
                    id="signup-email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@enterprise.corp"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-hidden ${
                      fieldErrors.email
                        ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                        : 'border-stone-300 focus:border-slate-900 bg-stone-50/40 focus:bg-white'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <input
                      type="password"
                      id="signup-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password)
                          setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Min 6 characters"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-hidden ${
                        fieldErrors.password
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-stone-300 focus:border-slate-900 bg-stone-50/40 focus:bg-white'
                      }`}
                    />
                    {fieldErrors.password && (
                      <p className="text-[11px] text-rose-600 font-medium">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      id="signup-confirm-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldErrors.confirmPassword)
                          setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                      }}
                      placeholder="Re-enter password"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-hidden ${
                        fieldErrors.confirmPassword
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-stone-300 focus:border-slate-900 bg-stone-50/40 focus:bg-white'
                      }`}
                    />
                    {fieldErrors.confirmPassword && (
                      <p className="text-[11px] text-rose-600 font-medium">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 space-y-3">
                  <button
                    type="submit"
                    id="btn-continue-to-resume"
                    className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>Continue to Resume Import</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      id="btn-skip-to-manual"
                      onClick={() => {
                        if (validateAccountDetails()) {
                          handleSkipResume();
                        }
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                    >
                      Skip resume and fill profile manually &rarr;
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: Resume Upload Step */}
        {step === 'resume_upload' && (
          <div className="max-w-3xl mx-auto bg-white p-7 sm:p-9 rounded-2xl border border-stone-200/90 shadow-xs">
            <ResumeUploadStep
              onFileSelected={handleStartExtraction}
              onSkip={handleSkipResume}
              onBack={() => setStep('account_details')}
              isLoading={false}
            />
          </div>
        )}

        {/* STEP 3: Extraction Progress Screen */}
        {step === 'extracting' && (
          <div className="max-w-2xl mx-auto">
            <ResumeExtractionProgress
              progress={extractionProgress}
              onRetry={() => {
                if (uploadedFileRef) {
                  handleStartExtraction(uploadedFileRef);
                } else {
                  setStep('resume_upload');
                }
              }}
              onCancel={() => setStep('resume_upload')}
            />
          </div>
        )}

        {/* STEP 4: Conflict Resolution (if applicable) */}
        {step === 'conflicts' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-700">
                Data Verification
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Review Conflicting Information
              </h2>
              <p className="text-xs text-slate-600">
                The information on your resume differs from what you typed earlier. Please select
                which value you would like to use.
              </p>
            </div>

            <div className="space-y-3">
              {conflicts.map((c) => (
                <ConflictResolutionCard
                  key={c.fieldKey}
                  conflict={c}
                  onResolve={(resolvedVal) => handleResolveConflict(c.fieldKey, resolvedVal)}
                />
              ))}
            </div>
          </div>
        )}

        {/* STEP 5 & 6: Profile Review & Edit */}
        {step === 'review' && profileDraft && (
          <div className="max-w-4xl mx-auto">
            <ProfileReviewSection
              draft={profileDraft}
              onProfileChange={(updated) => {
                setProfileDraft({
                  ...profileDraft,
                  profile: updated,
                });
              }}
              onConfirm={handleFinalConfirm}
              isSubmitting={isSubmitting}
            />
          </div>
        )}
      </main>

      {/* Institutional Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 sm:px-10 py-6 border-t border-stone-200/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p className="font-mono text-[11px] text-slate-400">
          AI Talent Intelligence Platform &bull; Resume Grounding Engine v2.1
        </p>
        <p className="text-[11px] text-slate-400">
          Strict Anti-Hallucination &bull; Human-in-the-Loop Confirmation
        </p>
      </footer>
    </div>
  );
}
