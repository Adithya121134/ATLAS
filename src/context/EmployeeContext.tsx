import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  EmployeeProfile,
  SkillAnalysisResult,
  WorkExperienceEntry,
  ProjectEntry,
  LearningEntry,
  CertificationEntry,
  LearningActivityEntry,
  CareerInterests,
  BasicInfo,
  AppRoute,
  EMPTY_EMPLOYEE_PROFILE,
  EMPTY_SKILL_ANALYSIS,
} from '../types/employee';
import { aiSkillAnalysisService } from '../services/aiSkillAnalysisService';
import { talentStorageService } from '../services/storage/talentStorageService';
import { useAuth } from './AuthContext';

interface EmployeeContextType {
  currentRoute: AppRoute;
  navigate: (route: AppRoute) => void;
  profile: EmployeeProfile;
  skillsResult: SkillAnalysisResult;
  isAnalyzing: boolean;
  analysisProgress: string;
  lastAnalyzed: string | null;
  hasUnsavedChanges: boolean;
  notification: { message: string; type: 'success' | 'info' | 'error' } | null;
  showNotification: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissNotification: () => void;
  updateSkillsResult: (result: SkillAnalysisResult) => void;
  
  // Profile mutation methods
  updateBasicInfo: (info: Partial<BasicInfo>) => void;
  addWorkExperience: (entry: Omit<WorkExperienceEntry, 'id'>) => void;
  updateWorkExperience: (id: string, entry: Partial<WorkExperienceEntry>) => void;
  deleteWorkExperience: (id: string) => void;

  addProject: (entry: Omit<ProjectEntry, 'id'>) => void;
  updateProject: (id: string, entry: Partial<ProjectEntry>) => void;
  deleteProject: (id: string) => void;

  addLearning: (entry: Omit<LearningEntry, 'id'>) => void;
  updateLearning: (id: string, entry: Partial<LearningEntry>) => void;
  deleteLearning: (id: string) => void;

  addCertification: (entry: Omit<CertificationEntry, 'id'>) => void;
  updateCertification: (id: string, entry: Partial<CertificationEntry>) => void;
  deleteCertification: (id: string) => void;

  addLearningActivity: (entry: Omit<LearningActivityEntry, 'id'>) => void;
  updateLearningActivity: (id: string, entry: Partial<LearningActivityEntry>) => void;
  deleteLearningActivity: (id: string) => void;

  updateCareerInterests: (interests: Partial<CareerInterests>) => void;
  setCompleteProfile: (newProfile: EmployeeProfile) => void;

  // Actions
  analyzeMyProfile: () => Promise<void>;
  resetToDefaultProfile: () => void;
  clearAllProfileData: () => void;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

const STORAGE_KEY_PROFILE = 'talent_discovery_employee_profile_v1';
const STORAGE_KEY_SKILLS = 'talent_discovery_skills_analysis_v1';

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  // Determine initial route from window.location.pathname
  const getInitialRoute = (): AppRoute => {
    const path = window.location.pathname;
    if (path === '/login') return '/login';
    if (path === '/signup') return '/signup';
    if (path.startsWith('/hr/')) return path;
    if (path.startsWith('/employee/')) return path;
    return '/employee/dashboard';
  };

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(getInitialRoute);
  
  const [profile, setProfile] = useState<EmployeeProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return EMPTY_EMPLOYEE_PROFILE;
  });

  const [skillsResult, setSkillsResult] = useState<SkillAnalysisResult>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SKILLS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return EMPTY_SKILL_ANALYSIS;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState('');
  const [lastAnalyzed, setLastAnalyzed] = useState<string | null>(skillsResult.analyzedAt || null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Sync route on popstate (browser back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Save profile to localStorage and sync to Canonical Talent model
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch {
      // ignore
    }

    // Bidirectional sync to canonical workforce model if profile has minimal identity
    if (profile.basicInfo.fullName || profile.workExperience.length > 0 || profile.projects.length > 0) {
      talentStorageService.syncPersonalProfileToWorkforce(profile, skillsResult, user);
    }
  }, [profile, skillsResult, user]);

  // Save skillsResult to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SKILLS, JSON.stringify(skillsResult));
    } catch {
      // ignore
    }
  }, [skillsResult]);

  const navigate = (route: AppRoute) => {
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const dismissNotification = () => setNotification(null);

  const updateBasicInfo = (info: Partial<BasicInfo>) => {
    setProfile((prev) => ({
      ...prev,
      basicInfo: { ...prev.basicInfo, ...info },
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const addWorkExperience = (entry: Omit<WorkExperienceEntry, 'id'>) => {
    const newEntry: WorkExperienceEntry = {
      ...entry,
      id: `exp-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      workExperience: [newEntry, ...prev.workExperience],
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Work experience entry added successfully.', 'success');
  };

  const updateWorkExperience = (id: string, entry: Partial<WorkExperienceEntry>) => {
    setProfile((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((item) =>
        item.id === id ? { ...item, ...entry } : item
      ),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const deleteWorkExperience = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Work experience entry removed.', 'info');
  };

  const addProject = (entry: Omit<ProjectEntry, 'id'>) => {
    const newEntry: ProjectEntry = {
      ...entry,
      id: `proj-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      projects: [newEntry, ...prev.projects],
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Project entry added successfully.', 'success');
  };

  const updateProject = (id: string, entry: Partial<ProjectEntry>) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id ? { ...item, ...entry } : item
      ),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const deleteProject = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Project entry removed.', 'info');
  };

  const addLearning = (entry: Omit<LearningEntry, 'id'>) => {
    const newEntry: LearningEntry = {
      ...entry,
      id: `learn-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      learning: [newEntry, ...prev.learning],
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Course entry added successfully.', 'success');
  };

  const updateLearning = (id: string, entry: Partial<LearningEntry>) => {
    setProfile((prev) => ({
      ...prev,
      learning: prev.learning.map((item) =>
        item.id === id ? { ...item, ...entry } : item
      ),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const deleteLearning = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      learning: prev.learning.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Course entry removed.', 'info');
  };

  const addCertification = (entry: Omit<CertificationEntry, 'id'>) => {
    const newEntry: CertificationEntry = {
      ...entry,
      id: `cert-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      certifications: [newEntry, ...prev.certifications],
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Certification recorded.', 'success');
  };

  const updateCertification = (id: string, entry: Partial<CertificationEntry>) => {
    setProfile((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) =>
        item.id === id ? { ...item, ...entry } : item
      ),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const deleteCertification = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Certification entry removed.', 'info');
  };

  const addLearningActivity = (entry: Omit<LearningActivityEntry, 'id'>) => {
    const newEntry: LearningActivityEntry = {
      ...entry,
      id: `act-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      learningActivities: [newEntry, ...prev.learningActivities],
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Learning activity recorded.', 'success');
  };

  const updateLearningActivity = (id: string, entry: Partial<LearningActivityEntry>) => {
    setProfile((prev) => ({
      ...prev,
      learningActivities: prev.learningActivities.map((item) =>
        item.id === id ? { ...item, ...entry } : item
      ),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const deleteLearningActivity = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      learningActivities: prev.learningActivities.filter((item) => item.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
    showNotification('Learning activity removed.', 'info');
  };

  const updateCareerInterests = (interests: Partial<CareerInterests>) => {
    setProfile((prev) => ({
      ...prev,
      careerInterests: { ...prev.careerInterests, ...interests },
      lastUpdated: new Date().toISOString(),
    }));
    setHasUnsavedChanges(true);
  };

  const setCompleteProfile = (newProfile: EmployeeProfile) => {
    const updated = {
      ...newProfile,
      lastUpdated: new Date().toISOString(),
    };
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setHasUnsavedChanges(false);
  };

  const analyzeMyProfile = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress('Initiating evidence correlation pipeline...');
    try {
      const result = await aiSkillAnalysisService.analyzeProfile(
        profile,
        (stage) => setAnalysisProgress(stage)
      );
      setSkillsResult(result);
      setLastAnalyzed(result.analyzedAt);
      setHasUnsavedChanges(false);
      showNotification(
        `AI Skill Profile updated: ${result.totalCapabilitiesIdentified} evidence-backed capabilities discovered.`,
        'success'
      );
      // Navigate to /employee/skills as requested by product flow
      navigate('/employee/skills');
    } catch {
      showNotification('Analysis pipeline encountered an error. Please try again.', 'error');
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress('');
    }
  };

  const updateSkillsResult = (result: SkillAnalysisResult) => {
    setSkillsResult(result);
    setLastAnalyzed(result.analyzedAt);
    try {
      localStorage.setItem(STORAGE_KEY_SKILLS, JSON.stringify(result));
    } catch {
      // ignore
    }
  };

  const clearAllProfileData = () => {
    setProfile(EMPTY_EMPLOYEE_PROFILE);
    setSkillsResult(EMPTY_SKILL_ANALYSIS);
    setLastAnalyzed(null);
    setHasUnsavedChanges(false);
    try {
      localStorage.removeItem(STORAGE_KEY_PROFILE);
      localStorage.removeItem(STORAGE_KEY_SKILLS);
    } catch {
      // ignore
    }
    showNotification('All profile and capability data cleared.', 'info');
  };

  const resetToDefaultProfile = clearAllProfileData;

  return (
    <EmployeeContext.Provider
      value={{
        currentRoute,
        navigate,
        profile,
        skillsResult,
        isAnalyzing,
        analysisProgress,
        lastAnalyzed,
        hasUnsavedChanges,
        notification,
        showNotification,
        dismissNotification,
        updateBasicInfo,
        addWorkExperience,
        updateWorkExperience,
        deleteWorkExperience,
        addProject,
        updateProject,
        deleteProject,
        addLearning,
        updateLearning,
        deleteLearning,
        addCertification,
        updateCertification,
        deleteCertification,
        addLearningActivity,
        updateLearningActivity,
        deleteLearningActivity,
        updateCareerInterests,
        setCompleteProfile,
        analyzeMyProfile,
        resetToDefaultProfile,
        clearAllProfileData,
        updateSkillsResult,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployee() {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployee must be used within an EmployeeProvider');
  }
  return context;
}
