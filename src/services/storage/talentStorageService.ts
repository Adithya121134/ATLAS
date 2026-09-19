import {
  CanonicalEmployee,
  CanonicalRole,
  HiddenCapability,
  Availability,
  HRProject,
} from '../../types/canonical';
import {
  EmployeeProfile,
  SkillAnalysisResult,
  SkillProfileItem,
} from '../../types/employee';
import { AuthUser } from '../../types/auth';

const STORAGE_KEY_EMPLOYEES = 'talent_platform_canonical_employees_v2';
const STORAGE_KEY_ROLES = 'talent_platform_canonical_roles_v2';
const STORAGE_KEY_ACTIVE_EMPLOYEE_ID = 'talent_platform_active_employee_id_v2';

export const DEFAULT_CANONICAL_ROLES: CanonicalRole[] = [
  {
    id: 'role-backend-eng',
    title: 'Senior Backend Engineer',
    department: 'Core Platform Engineering',
    location: 'Hybrid / Tech Center',
    description: 'Design and operate high-throughput distributed microservices, streaming ingestion pipelines, and resilient storage architectures.',
    requiredSkills: ['Java', 'Go', 'Python', 'Kafka', 'Distributed Systems', 'SQL', 'Microservices'],
    preferredSkills: ['Kubernetes', 'Redis', 'Cloud', 'System Design'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-09-01',
    startDate: '2026-10-15',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 3,
    postedBy: 'Core Platform Team',
  },
  {
    id: 'role-ml-platform',
    title: 'Machine Learning Platform Engineer',
    department: 'Applied AI & Analytics',
    location: 'Distributed / HQ',
    description: 'Bridge research models and production systems by architecting low-latency model evaluation pipelines, feature stores, and MLOps infrastructure.',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Docker', 'MLOps'],
    preferredSkills: ['AWS', 'Kubernetes', 'FastAPI', 'Deep Learning'],
    minExperienceYears: 3,
    status: 'open',
    createdDate: '2026-09-05',
    startDate: '2026-10-01',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 2,
    postedBy: 'Applied AI Team',
  },
  {
    id: 'role-cloud-infra',
    title: 'Cloud Infrastructure & SRE Specialist',
    department: 'Infrastructure Operations',
    location: 'Hybrid',
    description: 'Lead enterprise infrastructure reliability, multi-region container orchestration, and continuous delivery security.',
    requiredSkills: ['Cloud', 'AWS', 'Docker', 'Kubernetes', 'Terraform', 'Linux'],
    preferredSkills: ['Go', 'Observability', 'Networking', 'Kafka'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-08-20',
    startDate: '2026-10-01',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 2,
    postedBy: 'Infrastructure Team',
  },
  {
    id: 'role-frontend-lead',
    title: 'Senior Frontend Engineer',
    department: 'Digital Experience Solutions',
    location: 'HQ / Hybrid',
    description: 'Lead frontend architecture, build high-performance accessible UI systems, and mentor junior engineers.',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'API Design'],
    preferredSkills: ['Node.js', 'Next.js', 'Performance Optimization'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-09-10',
    startDate: '2026-11-01',
    duration: '6 months',
    allocationRequired: 80,
    potentialMatches: 2,
    postedBy: 'Engineering Team',
  },
];

type ListenerCallback = (event: { type: 'employees' | 'roles' | 'sync'; payload?: any }) => void;

class TalentStorageService {
  private listeners: Set<ListenerCallback> = new Set();

  constructor() {
    this.ensureInitialized();
  }

  public subscribe(callback: ListenerCallback): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify(type: 'employees' | 'roles' | 'sync', payload?: any) {
    this.listeners.forEach((listener) => {
      try {
        listener({ type, payload });
      } catch (err) {
        console.error('TalentStorageService subscriber error:', err);
      }
    });
  }

  private ensureInitialized() {
    try {
      const savedRoles = localStorage.getItem(STORAGE_KEY_ROLES);
      if (!savedRoles) {
        localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(DEFAULT_CANONICAL_ROLES));
      }
      const savedEmployees = localStorage.getItem(STORAGE_KEY_EMPLOYEES);
      if (!savedEmployees) {
        localStorage.setItem(STORAGE_KEY_EMPLOYEES, JSON.stringify([]));
      }
    } catch {
      // Storage access safety
    }
  }

  // -------------------------------------------------------------
  // EMPLOYEES CRUD & SYNCHRONIZATION
  // -------------------------------------------------------------

  public getEmployees(): CanonicalEmployee[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EMPLOYEES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  }

  public getEmployeeById(id: string): CanonicalEmployee | undefined {
    return this.getEmployees().find((e) => e.id === id);
  }

  public upsertEmployee(employee: CanonicalEmployee): void {
    const current = this.getEmployees();
    const index = current.findIndex((e) => e.id === employee.id || e.email.toLowerCase() === employee.email.toLowerCase());
    let updated: CanonicalEmployee[];

    if (index >= 0) {
      updated = [...current];
      updated[index] = { ...current[index], ...employee, lastUpdated: new Date().toISOString() };
    } else {
      updated = [employee, ...current];
    }

    try {
      localStorage.setItem(STORAGE_KEY_EMPLOYEES, JSON.stringify(updated));
    } catch {
      // ignore
    }

    this.notify('employees', updated);
  }

  /**
   * Synchronizes the currently logged-in employee's personal profile and AI skill validation
   * into the canonical workforce dataset so that HR immediately sees the updated profile and evidence.
   */
  public syncPersonalProfileToWorkforce(
    profile: EmployeeProfile,
    skillsResult: SkillAnalysisResult,
    user?: AuthUser | null
  ): CanonicalEmployee {
    const fullName = profile.basicInfo.fullName.trim() || user?.name || 'Current Employee';
    const email = profile.basicInfo.email?.trim() || user?.email || 'employee@workspace.internal';
    const id = user?.id || `emp_${Math.abs(this.hashCode(email)).toString(36)}`;

    // Calculate dynamic profile strength
    let strength = 20;
    if (profile.basicInfo.fullName && profile.basicInfo.currentRole) strength += 20;
    if (profile.workExperience.length > 0) strength += 15;
    if (profile.projects.length > 0) strength += 15;
    if (profile.learning.length > 0) strength += 10;
    if (skillsResult.skills.length > 0) strength += 10;
    if (skillsResult.skills.some((s) => s.validationStatus === 'assessment_verified')) strength += 10;
    strength = Math.min(100, strength);

    // Map projects to HRProject representation
    const currentProjects: HRProject[] = profile.projects.slice(0, 1).map((p, idx) => ({
      id: p.id || `proj_${idx}`,
      name: p.projectName,
      description: p.description,
      role: profile.basicInfo.currentRole || 'Contributor',
      status: 'in_progress',
      allocation: 60,
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      expectedEndDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
      skills: p.technologies,
      achievements: p.outcomeAchievement ? [p.outcomeAchievement] : [],
      department: profile.basicInfo.department || 'Engineering',
    }));

    const completedProjects: HRProject[] = profile.projects.slice(1).map((p, idx) => ({
      id: p.id || `proj_comp_${idx}`,
      name: p.projectName,
      description: p.description,
      role: profile.basicInfo.currentRole || 'Contributor',
      status: 'completed',
      allocation: 0,
      startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
      expectedEndDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      skills: p.technologies,
      achievements: p.outcomeAchievement ? [p.outcomeAchievement] : [],
      department: profile.basicInfo.department || 'Engineering',
    }));

    // Inferred hidden / transferable capabilities from projects and activities
    const hiddenCapabilities: HiddenCapability[] = [];
    const transferableSkills: HiddenCapability[] = [];

    profile.projects.forEach((proj) => {
      if (proj.description.toLowerCase().includes('lead') || proj.employeeContribution.toLowerCase().includes('lead') || proj.employeeContribution.toLowerCase().includes('architect')) {
        hiddenCapabilities.push({
          name: 'Technical Leadership',
          type: 'hidden',
          confidence: 85,
          evidence: `Demonstrated in project "${proj.projectName}": ${proj.employeeContribution || proj.description}`,
          sourceProject: proj.projectName,
        });
      }
      if (proj.description.toLowerCase().includes('optimize') || proj.outcomeAchievement.toLowerCase().includes('latency') || proj.outcomeAchievement.toLowerCase().includes('perf')) {
        transferableSkills.push({
          name: 'Performance Optimization',
          type: 'transferable',
          confidence: 88,
          evidence: `Measurable achievement in "${proj.projectName}": ${proj.outcomeAchievement}`,
          sourceProject: proj.projectName,
        });
      }
    });

    // Determine availability
    const hasActiveProjects = currentProjects.length > 0;
    const currentAllocation = hasActiveProjects ? 60 : 0;
    const availableCapacity = 100 - currentAllocation;
    const availability: Availability = {
      currentAllocation,
      upcomingAllocation: 0,
      availableCapacity,
      status: availableCapacity >= 80 ? 'available' : availableCapacity >= 30 ? 'partially_available' : 'fully_allocated',
    };

    const canonical: CanonicalEmployee = {
      id,
      name: fullName,
      email,
      currentRole: profile.basicInfo.currentRole || 'Software Professional',
      department: profile.basicInfo.department || 'Engineering',
      experienceYears: profile.basicInfo.yearsOfExperience || (profile.workExperience.length * 2) || 1,
      location: profile.basicInfo.location || 'Distributed',
      bio: profile.basicInfo.careerInterestsSummary || '',
      profileStrength: strength,
      skills: skillsResult.skills || [],
      transferableSkills,
      hiddenCapabilities,
      potentialCapabilities: [],
      workExperience: profile.workExperience || [],
      projects: profile.projects || [],
      learning: profile.learning || [],
      certifications: profile.certifications || [],
      learningActivities: profile.learningActivities || [],
      careerInterests: profile.careerInterests || { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      completedProjects,
      currentProjects,
      upcomingProjects: [],
      availability,
      lastUpdated: new Date().toISOString(),
    };

    this.upsertEmployee(canonical);
    return canonical;
  }

  // -------------------------------------------------------------
  // ROLES CRUD & CROSS-MODULE PROPAGATION
  // -------------------------------------------------------------

  public getRoles(): CanonicalRole[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ROLES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_CANONICAL_ROLES;
  }

  public getRoleById(id: string): CanonicalRole | undefined {
    return this.getRoles().find((r) => r.id === id);
  }

  public addRole(role: Omit<CanonicalRole, 'id' | 'createdDate'>): CanonicalRole {
    const newRole: CanonicalRole = {
      ...role,
      id: `role_${Date.now()}`,
      createdDate: new Date().toISOString().split('T')[0],
      potentialMatches: 0,
    };

    const current = this.getRoles();
    const updated = [newRole, ...current];

    try {
      localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(updated));
    } catch {
      // ignore
    }

    this.notify('roles', updated);
    return newRole;
  }

  public updateRole(id: string, partial: Partial<CanonicalRole>): void {
    const current = this.getRoles();
    const updated = current.map((r) => (r.id === id ? { ...r, ...partial } : r));

    try {
      localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(updated));
    } catch {
      // ignore
    }

    this.notify('roles', updated);
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}

export const talentStorageService = new TalentStorageService();
