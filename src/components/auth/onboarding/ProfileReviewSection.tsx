import React, { useState } from 'react';
import {
  EmployeeProfile,
  WorkExperienceEntry,
  ProjectEntry,
  LearningEntry,
  CertificationEntry,
  LearningActivityEntry,
} from '../../../types/employee';
import { EmployeeProfileDraft } from '../../../types/resume';
import {
  Check,
  Edit2,
  Trash2,
  Plus,
  AlertCircle,
  HelpCircle,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface ProfileReviewSectionProps {
  draft: EmployeeProfileDraft;
  onProfileChange: (updatedProfile: EmployeeProfile) => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

export function ProfileReviewSection({
  draft,
  onProfileChange,
  onConfirm,
  isSubmitting,
}: ProfileReviewSectionProps) {
  const profile = draft.profile;
  const meta = draft.metadata;

  // Track field-level edits and confirmations
  const [confirmedFields, setConfirmedFields] = useState<Record<string, boolean>>({});
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Quick helper to update basic info
  const handleBasicInfoChange = (field: keyof EmployeeProfile['basicInfo'], value: any) => {
    onProfileChange({
      ...profile,
      basicInfo: {
        ...profile.basicInfo,
        [field]: value,
      },
    });
    setConfirmedFields((prev) => ({ ...prev, [field]: true }));
  };

  // Work experience management
  const handleRemoveExperience = (id: string) => {
    onProfileChange({
      ...profile,
      workExperience: profile.workExperience.filter((e) => e.id !== id),
    });
  };

  const handleUpdateExperience = (id: string, updates: Partial<WorkExperienceEntry>) => {
    onProfileChange({
      ...profile,
      workExperience: profile.workExperience.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    });
    setEditingExperienceId(null);
  };

  const handleAddExperience = () => {
    const newEntry: WorkExperienceEntry = {
      id: `we_${Date.now()}`,
      company: 'New Organization',
      role: 'Role Title',
      startDate: '2024',
      endDate: 'Present',
      isCurrent: true,
      responsibilities: 'Describe your core responsibilities and deliverables.',
      achievements: '',
      technologies: [],
    };
    onProfileChange({
      ...profile,
      workExperience: [newEntry, ...profile.workExperience],
    });
    setEditingExperienceId(newEntry.id);
  };

  // Projects management
  const handleRemoveProject = (id: string) => {
    onProfileChange({
      ...profile,
      projects: profile.projects.filter((p) => p.id !== id),
    });
  };

  const handleUpdateProject = (id: string, updates: Partial<ProjectEntry>) => {
    onProfileChange({
      ...profile,
      projects: profile.projects.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    });
    setEditingProjectId(null);
  };

  const handleAddProject = () => {
    const newProject: ProjectEntry = {
      id: `proj_${Date.now()}`,
      projectName: 'New Project Deliverable',
      description: 'Describe the initiative and scope.',
      employeeContribution: 'Your specific technical contribution',
      technologies: [],
      outcomeAchievement: 'Measured outcome and impact',
    };
    onProfileChange({
      ...profile,
      projects: [newProject, ...profile.projects],
    });
    setEditingProjectId(newProject.id);
  };

  // Learning management
  const handleRemoveLearning = (id: string) => {
    onProfileChange({
      ...profile,
      learning: profile.learning.filter((l) => l.id !== id),
    });
  };

  // Certifications management
  const handleRemoveCertification = (id: string) => {
    onProfileChange({
      ...profile,
      certifications: profile.certifications.filter((c) => c.id !== id),
    });
  };

  // Render field badge based on status
  const renderFieldBadge = (fieldKey: keyof typeof meta.fieldStatus, value?: any) => {
    if (confirmedFields[fieldKey]) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Check className="w-3 h-3 text-emerald-600" />
          <span>User confirmed</span>
        </span>
      );
    }

    const fieldMeta = meta.fieldStatus[fieldKey];
    if (!fieldMeta || !value || (typeof value === 'string' && value.trim() === '')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
          <span>Not found</span>
        </span>
      );
    }

    if (fieldMeta.status === 'needs_review') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
          <span>Needs review</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
        <Check className="w-3 h-3 text-indigo-600" />
        <span>Extracted</span>
      </span>
    );
  };

  return (
    <div id="profile-review-step" className="space-y-8 animate-in fade-in-50 duration-300">
      {/* Header Banner */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-widest font-bold text-indigo-700">
            Step 3 of 3 &bull; Profile Verification
          </span>
          <span className="text-stone-300">&bull;</span>
          <span className="text-[11px] font-medium text-slate-500">
            Review &amp; Edit
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Your profile has been prepared from your resume.
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We extracted the following information from your resume. Please review and correct
          anything before creating your account and talent profile.
        </p>
      </div>

      {/* Explicit Draft & AI Extracted Banner */}
      <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-950 space-y-0.5">
          <p className="font-bold">
            AI-extracted information — review before confirming.
          </p>
          <p className="text-indigo-800 text-[11px] leading-relaxed">
            All extracted items are marked as drafts with <span className="font-semibold">Source: Resume</span>.
            Nothing is locked or verified until you confirm your profile.
          </p>
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: BASIC INFORMATION
          ========================================================================= */}
      <section className="p-6 sm:p-7 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-stone-100 text-slate-700 flex items-center justify-center font-bold text-xs">
              01
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Basic Information
              </h3>
              <p className="text-[11px] text-slate-500">
                Identity and headline credentials
              </p>
            </div>
          </div>
          <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
            Source: Resume
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Full Name
              </label>
              {renderFieldBadge('fullName', profile.basicInfo.fullName)}
            </div>
            <input
              type="text"
              id="review-field-fullname"
              value={profile.basicInfo.fullName}
              onChange={(e) => handleBasicInfoChange('fullName', e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
              placeholder="Your full name"
            />
          </div>

          {/* Current Role */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Current Role
              </label>
              {renderFieldBadge('currentRole', profile.basicInfo.currentRole)}
            </div>
            <input
              type="text"
              id="review-field-currentrole"
              value={profile.basicInfo.currentRole}
              onChange={(e) => handleBasicInfoChange('currentRole', e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
              placeholder="e.g., Software Engineer"
            />
          </div>

          {/* Department - Anti Hallucination Check */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Department
              </label>
              {renderFieldBadge('department', profile.basicInfo.department)}
            </div>
            {profile.basicInfo.department ? (
              <input
                type="text"
                id="review-field-department"
                value={profile.basicInfo.department}
                onChange={(e) => handleBasicInfoChange('department', e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
              />
            ) : (
              <div className="p-2.5 rounded-xl bg-stone-50 border border-dashed border-stone-300 flex items-center justify-between">
                <span className="text-xs text-slate-500 italic">
                  Not found in resume
                </span>
                <button
                  type="button"
                  id="btn-add-department-manually"
                  onClick={() => handleBasicInfoChange('department', 'Engineering')}
                  className="px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
                >
                  + Add manually
                </button>
              </div>
            )}
          </div>

          {/* Years of Experience */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Years of Experience
              </label>
              {renderFieldBadge('yearsOfExperience', profile.basicInfo.yearsOfExperience)}
            </div>
            <input
              type="number"
              id="review-field-yoe"
              min="0"
              max="50"
              value={profile.basicInfo.yearsOfExperience || ''}
              onChange={(e) =>
                handleBasicInfoChange('yearsOfExperience', parseInt(e.target.value, 10) || 0)
              }
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
            />
          </div>

          {/* Work Email */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Corporate Email
              </label>
              {renderFieldBadge('email', profile.basicInfo.email)}
            </div>
            <input
              type="email"
              id="review-field-email"
              value={profile.basicInfo.email || ''}
              onChange={(e) => handleBasicInfoChange('email', e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
              placeholder="you@company.com"
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Location
              </label>
              {renderFieldBadge('location', profile.basicInfo.location)}
            </div>
            <input
              type="text"
              id="review-field-location"
              value={profile.basicInfo.location || ''}
              onChange={(e) => handleBasicInfoChange('location', e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
              placeholder="City, State"
            />
          </div>
        </div>

        {/* Professional Summary */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Professional Summary
            </label>
            {renderFieldBadge('professionalSummary', profile.basicInfo.careerInterestsSummary)}
          </div>
          <textarea
            id="review-field-summary"
            rows={3}
            value={profile.basicInfo.careerInterestsSummary}
            onChange={(e) =>
              handleBasicInfoChange('careerInterestsSummary', e.target.value)
            }
            className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-slate-900 focus:outline-hidden"
            placeholder="Brief statement of your professional focus, systems built, or domain expertise..."
          />
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: WORK EXPERIENCE
          ========================================================================= */}
      <section className="p-6 sm:p-7 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
              02
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <span>Work Experience</span>
                <span className="text-xs font-normal text-slate-500">
                  ({profile.workExperience.length})
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Extracted role deliverables &amp; technical stacks
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-add-experience"
            onClick={handleAddExperience}
            className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Experience</span>
          </button>
        </div>

        {profile.workExperience.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-stone-50 border border-dashed border-stone-200 text-xs text-slate-500">
            No work experience detected in resume. You can add entries manually.
          </div>
        ) : (
          <div className="space-y-4">
            {profile.workExperience.map((exp) => {
              const isEditing = editingExperienceId === exp.id;

              return (
                <div
                  key={exp.id}
                  id={`review-exp-${exp.id}`}
                  className="p-4 rounded-xl border border-stone-200/90 bg-stone-50/40 hover:bg-white transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">
                          {exp.role}
                        </span>
                        <span className="text-xs text-slate-500">&bull;</span>
                        <span className="text-xs font-semibold text-indigo-900">
                          {exp.company}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                          Source: Resume
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {exp.startDate} &mdash; {exp.endDate} {exp.isCurrent && '(Current)'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        id={`btn-edit-exp-${exp.id}`}
                        onClick={() =>
                          setEditingExperienceId(isEditing ? null : exp.id)
                        }
                        className="px-2.5 py-1 rounded-md border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>{isEditing ? 'Close' : 'Edit'}</span>
                      </button>

                      <button
                        type="button"
                        id={`btn-remove-exp-${exp.id}`}
                        onClick={() => handleRemoveExperience(exp.id)}
                        className="p-1.5 rounded-md text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {!isEditing ? (
                    <div className="space-y-2 text-xs text-slate-600">
                      <p className="leading-relaxed">
                        <span className="font-medium text-slate-700">Responsibilities: </span>
                        {exp.responsibilities}
                      </p>
                      {exp.technologies && exp.technologies.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[11px] font-medium text-slate-500">
                            Technologies:
                          </span>
                          {exp.technologies.map((t, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-stone-200/70 text-slate-800 text-[11px]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Inline Editor */
                    <div className="p-3 rounded-lg bg-white border border-stone-300 space-y-3 pt-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Role Title
                          </label>
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) =>
                              handleUpdateExperience(exp.id, { role: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Company
                          </label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) =>
                              handleUpdateExperience(exp.id, { company: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Responsibilities
                        </label>
                        <textarea
                          rows={2}
                          value={exp.responsibilities}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              responsibilities: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Technologies (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={exp.technologies.join(', ')}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, {
                              technologies: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter((s) => s.length > 0),
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                        />
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingExperienceId(null)}
                          className="px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-md"
                        >
                          Done Editing
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 3: PROJECTS
          ========================================================================= */}
      <section className="p-6 sm:p-7 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
              03
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <span>Projects &amp; Deliverables</span>
                <span className="text-xs font-normal text-slate-500">
                  ({profile.projects.length})
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Verified outcome-generating initiatives
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-add-project"
            onClick={handleAddProject}
            className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </button>
        </div>

        {profile.projects.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-stone-50 border border-dashed border-stone-200 text-xs text-slate-500">
            No projects explicitly extracted. Click 'Add Project' to add your primary deliverables.
          </div>
        ) : (
          <div className="space-y-4">
            {profile.projects.map((proj) => {
              const isEditing = editingProjectId === proj.id;

              return (
                <div
                  key={proj.id}
                  id={`review-proj-${proj.id}`}
                  className="p-4 rounded-xl border border-stone-200/90 bg-stone-50/40 hover:bg-white transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">
                          {proj.projectName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                          Source: Resume
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Contribution: {proj.employeeContribution}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        id={`btn-edit-proj-${proj.id}`}
                        onClick={() =>
                          setEditingProjectId(isEditing ? null : proj.id)
                        }
                        className="px-2.5 py-1 rounded-md border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>{isEditing ? 'Close' : 'Edit'}</span>
                      </button>

                      <button
                        type="button"
                        id={`btn-remove-proj-${proj.id}`}
                        onClick={() => handleRemoveProject(proj.id)}
                        className="p-1.5 rounded-md text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {!isEditing ? (
                    <div className="space-y-1.5 text-xs text-slate-600">
                      {proj.outcomeAchievement && (
                        <p className="text-[11px] text-emerald-800 bg-emerald-50/70 border border-emerald-200/70 p-2 rounded-lg">
                          <span className="font-semibold">Outcome: </span>
                          {proj.outcomeAchievement}
                        </p>
                      )}
                      {proj.technologies && proj.technologies.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className="text-[11px] font-medium text-slate-500">
                            Stack:
                          </span>
                          {proj.technologies.map((t, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-stone-200/70 text-slate-800 text-[11px]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-white border border-stone-300 space-y-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Project Name
                        </label>
                        <input
                          type="text"
                          value={proj.projectName}
                          onChange={(e) =>
                            handleUpdateProject(proj.id, { projectName: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Contribution
                        </label>
                        <input
                          type="text"
                          value={proj.employeeContribution}
                          onChange={(e) =>
                            handleUpdateProject(proj.id, {
                              employeeContribution: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Measurable Outcome
                        </label>
                        <input
                          type="text"
                          value={proj.outcomeAchievement}
                          onChange={(e) =>
                            handleUpdateProject(proj.id, {
                              outcomeAchievement: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300"
                        />
                      </div>
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingProjectId(null)}
                          className="px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-md"
                        >
                          Done Editing
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 4: LEARNING & CERTIFICATIONS
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Education & Learning */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-slate-700" />
              <span>Education &amp; Learning</span>
            </h3>
            <span className="text-[11px] text-slate-400">
              {profile.learning.length} extracted
            </span>
          </div>

          {profile.learning.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-3 text-center">
              No formal education courses detected.
            </p>
          ) : (
            <div className="space-y-3">
              {profile.learning.map((l) => (
                <div
                  key={l.id}
                  className="p-3 rounded-xl border border-stone-200 bg-stone-50/50 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-900">{l.courseName}</p>
                    <p className="text-[11px] text-slate-500">{l.provider}</p>
                    <p className="text-[10px] text-slate-400">Completed: {l.completionDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLearning(l.id)}
                    className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certifications */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-700" />
              <span>Certifications</span>
            </h3>
            <span className="text-[11px] text-slate-400">
              {profile.certifications.length} detected
            </span>
          </div>

          {profile.certifications.length === 0 ? (
            <div className="p-4 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-center space-y-1">
              <p className="text-xs text-slate-500">
                No formal certifications detected in resume.
              </p>
              <p className="text-[10px] text-slate-400">
                Adhering to anti-hallucination policy: zero false certifications added.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {profile.certifications.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-stone-200 bg-indigo-50/20 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-indigo-950">
                      {c.certificationName}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {c.issuingOrganization} &bull; {c.issueDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCertification(c.id)}
                    className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          FINAL CONFIRMATION ACTION
          ========================================================================= */}
      <div className="p-6 sm:p-7 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-base font-bold tracking-tight">
            Ready to initialize your talent profile?
          </h4>
          <p className="text-xs text-slate-300">
            Click below to create your account and save this verified draft into your employee workspace.
          </p>
        </div>

        <button
          type="button"
          id="btn-confirm-and-create-account"
          onClick={onConfirm}
          disabled={isSubmitting}
          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors shrink-0 flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
        >
          {isSubmitting ? (
            <span>Creating account &amp; profile...</span>
          ) : (
            <>
              <Check className="w-4 h-4" />
              <span>Confirm Profile &amp; Create Account</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
