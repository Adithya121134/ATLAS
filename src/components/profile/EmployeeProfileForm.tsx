import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { BasicInfoSection } from './BasicInfoSection';
import { WorkExperienceSection } from './WorkExperienceSection';
import { ProjectsSection } from './ProjectsSection';
import { LearningSection } from './LearningSection';
import { CertificationsSection } from './CertificationsSection';
import { LearningActivitiesSection } from './LearningActivitiesSection';
import { CareerInterestsSection } from './CareerInterestsSection';
import { AutoFillProfileModal } from './AutoFillProfileModal';
import { Surface, PillBadge } from '../common/Primitives';
import { Sparkles, FileText, CheckCircle2, User, Save, Layers } from 'lucide-react';

export function EmployeeProfileForm() {
  const { profile, analyzeMyProfile, isAnalyzing, showNotification } = useEmployee();
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'projects' | 'learning' | 'certifications' | 'activities' | 'interests'>('overview');
  const [isAutoFillModalOpen, setIsAutoFillModalOpen] = useState(false);

  const fullName = profile.basicInfo.fullName.trim() || 'Employee Profile';
  const currentRole = profile.basicInfo.currentRole.trim() || 'Unspecified Role';
  const department = profile.basicInfo.department.trim() || 'Engineering';
  const experienceYears = profile.basicInfo.yearsOfExperience;
  const location = profile.basicInfo.location || 'Remote / Hybrid';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navTabs = [
    { id: 'overview', label: 'Overview', count: null },
    { id: 'experience', label: 'Experience', count: profile.workExperience.length },
    { id: 'projects', label: 'Projects', count: profile.projects.length },
    { id: 'learning', label: 'Learning', count: profile.learning.length },
    { id: 'certifications', label: 'Certifications', count: profile.certifications.length },
    { id: 'activities', label: 'Activities', count: profile.learningActivities.length },
    { id: 'interests', label: 'Career Interests', count: profile.careerInterests.desiredRoles.length },
  ] as const;

  const handleSave = () => {
    showNotification('Professional profile saved successfully.', 'success');
  };

  return (
    <div id="professional-profile-page" className="space-y-8 pb-20">
      {/* 1. PROFILE HEADER: Identity, Role, Department, Experience */}
      <Surface className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 text-white flex items-center justify-center text-xl font-bold tracking-tight shrink-0 shadow-xs">
              {initials}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                  {fullName}
                </h1>
                <PillBadge label="Enterprise Identity" variant="neutral" size="sm" />
              </div>

              <p className="text-sm font-medium text-zinc-700">
                {currentRole} &bull; <span className="text-zinc-500">{department}</span>
              </p>

              <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono pt-0.5">
                <span>{experienceYears} {experienceYears === 1 ? 'Year' : 'Years'} Exp</span>
                <span>&bull;</span>
                <span>{location}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              id="btn-open-autofill-modal"
              onClick={() => setIsAutoFillModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer border border-zinc-200/80"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Auto-Fill from Resume</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </div>
      </Surface>

      {/* 2. PROFILE NAVIGATION: Overview, Experience, Projects, Learning, Certifications, Activities, Career Interests */}
      <div className="border-b border-zinc-200/80">
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                      isActive ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200/70 text-zinc-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. Section Rendering based on Selected Tab */}
      <div className="space-y-10">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-150">
            <Surface className="p-6">
              <div className="mb-4 pb-2 border-b border-zinc-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Primary Profile Information
                </h2>
              </div>
              <BasicInfoSection />
            </Surface>

            {/* Quick summary of documented records */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Surface
                className="p-4 cursor-pointer hover:border-zinc-300 transition-colors"
                id="tab-shortcut-experience"
              >
                <div onClick={() => setActiveTab('experience')} className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Experience</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-bold font-mono text-zinc-900">{profile.workExperience.length}</span>
                    <span className="text-xs text-zinc-500">Roles logged &rarr;</span>
                  </div>
                </div>
              </Surface>

              <Surface
                className="p-4 cursor-pointer hover:border-zinc-300 transition-colors"
                id="tab-shortcut-projects"
              >
                <div onClick={() => setActiveTab('projects')} className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Deliverables</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-bold font-mono text-zinc-900">{profile.projects.length}</span>
                    <span className="text-xs text-zinc-500">Projects logged &rarr;</span>
                  </div>
                </div>
              </Surface>

              <Surface
                className="p-4 cursor-pointer hover:border-zinc-300 transition-colors"
                id="tab-shortcut-learning"
              >
                <div onClick={() => setActiveTab('learning')} className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Coursework</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-bold font-mono text-zinc-900">{profile.learning.length}</span>
                    <span className="text-xs text-zinc-500">Courses logged &rarr;</span>
                  </div>
                </div>
              </Surface>
            </div>
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="animate-in fade-in duration-150">
            <WorkExperienceSection />
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="animate-in fade-in duration-150">
            <ProjectsSection />
          </div>
        )}

        {activeTab === 'learning' && (
          <div className="animate-in fade-in duration-150">
            <LearningSection />
          </div>
        )}

        {activeTab === 'certifications' && (
          <div className="animate-in fade-in duration-150">
            <CertificationsSection />
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="animate-in fade-in duration-150">
            <LearningActivitiesSection />
          </div>
        )}

        {activeTab === 'interests' && (
          <div className="animate-in fade-in duration-150">
            <CareerInterestsSection />
          </div>
        )}
      </div>

      {/* Auto-Fill Profile Modal */}
      {isAutoFillModalOpen && (
        <AutoFillProfileModal isOpen={isAutoFillModalOpen} onClose={() => setIsAutoFillModalOpen(false)} />
      )}
    </div>
  );
}
