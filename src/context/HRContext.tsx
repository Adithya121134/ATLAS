import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  CanonicalEmployee,
  CanonicalRole,
  CanonicalTalentMatch,
  TalentRadarCapability,
  Scenario,
  ScenarioResult,
  WorkforceDashboardStats,
} from '../types/canonical';
import {
  talentStorageService,
  DEFAULT_CANONICAL_ROLES,
} from '../services/storage/talentStorageService';
import {
  searchCanonicalTalent,
  buildCanonicalTalentRadar,
  runCanonicalScenarioSimulation,
  getCanonicalWorkforceDashboardStats,
  TalentSearchFilters,
} from '../services/hr/hrTalentService';

interface HRContextType {
  employees: CanonicalEmployee[];
  roles: CanonicalRole[];
  dashboardStats: WorkforceDashboardStats;
  talentRadar: TalentRadarCapability[];
  selectedEmployee: CanonicalEmployee | null;
  selectedRole: CanonicalRole | null;
  isSearching: boolean;
  searchResults: CanonicalTalentMatch[];
  
  // Actions
  refreshData: () => void;
  createRole: (role: Omit<CanonicalRole, 'id' | 'createdDate'>) => CanonicalRole;
  updateRole: (id: string, partial: Partial<CanonicalRole>) => void;
  getEmployeeById: (id: string) => CanonicalEmployee | undefined;
  getRoleById: (id: string) => CanonicalRole | undefined;
  searchTalent: (filters: TalentSearchFilters) => CanonicalTalentMatch[];
  runSimulator: (scenario: Scenario) => ScenarioResult;
  selectEmployee: (employee: CanonicalEmployee | null) => void;
  selectRole: (role: CanonicalRole | null) => void;
  loadDemoWorkforceRoster: () => void;
  clearWorkforceRoster: () => void;
}

const HRContext = createContext<HRContextType | undefined>(undefined);

export function HRProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<CanonicalEmployee[]>(() => talentStorageService.getEmployees());
  const [roles, setRoles] = useState<CanonicalRole[]>(() => talentStorageService.getRoles());
  const [selectedEmployee, setSelectedEmployee] = useState<CanonicalEmployee | null>(null);
  const [selectedRole, setSelectedRole] = useState<CanonicalRole | null>(null);
  const [searchResults, setSearchResults] = useState<CanonicalTalentMatch[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const refreshData = useCallback(() => {
    setEmployees(talentStorageService.getEmployees());
    setRoles(talentStorageService.getRoles());
  }, []);

  // Listen for storage changes across tabs/components
  useEffect(() => {
    const unsubscribe = talentStorageService.subscribe((event) => {
      if (event.type === 'employees' || event.type === 'roles' || event.type === 'sync') {
        refreshData();
      }
    });
    return unsubscribe;
  }, [refreshData]);

  const dashboardStats = getCanonicalWorkforceDashboardStats();
  const talentRadar = buildCanonicalTalentRadar();

  const createRole = (roleData: Omit<CanonicalRole, 'id' | 'createdDate'>): CanonicalRole => {
    const newRole = talentStorageService.addRole(roleData);
    refreshData();
    return newRole;
  };

  const updateRole = (id: string, partial: Partial<CanonicalRole>) => {
    talentStorageService.updateRole(id, partial);
    refreshData();
  };

  const getEmployeeById = (id: string): CanonicalEmployee | undefined => {
    return talentStorageService.getEmployeeById(id);
  };

  const getRoleById = (id: string): CanonicalRole | undefined => {
    return talentStorageService.getRoleById(id);
  };

  const searchTalent = (filters: TalentSearchFilters): CanonicalTalentMatch[] => {
    setIsSearching(true);
    const results = searchCanonicalTalent(filters);
    setSearchResults(results);
    setIsSearching(false);
    return results;
  };

  const runSimulator = (scenario: Scenario): ScenarioResult => {
    return runCanonicalScenarioSimulation(scenario);
  };

  const selectEmployee = (employee: CanonicalEmployee | null) => {
    setSelectedEmployee(employee);
  };

  const selectRole = (role: CanonicalRole | null) => {
    setSelectedRole(role);
  };

  const loadDemoWorkforceRoster = () => {
    // 6 realistic enterprise colleagues for demonstration evaluation
    const demoRoster: CanonicalEmployee[] = [
      {
        id: 'emp-elena-01',
        name: 'Elena Rostova',
        email: 'elena.rostova@techcorp.internal',
        currentRole: 'Senior Distributed Systems Engineer',
        department: 'Core Platform Engineering',
        experienceYears: 6,
        location: 'Hybrid / Berlin HQ',
        bio: 'Focused on high-throughput event streaming, distributed transaction consensus, and zero-downtime database migrations.',
        profileStrength: 92,
        skills: [
          {
            id: 'sk_elena_1',
            name: 'Java',
            category: 'technical',
            validationStatus: 'assessment_verified',
            evidenceStrength: 'high',
            interpretation: 'Core expertise in high-concurrency JVM tuning and Spring Boot microservices.',
            evidence: [
              { type: 'work_experience', description: 'Architected real-time order processing pipeline handling 40k ops/sec.' },
              { type: 'assessment', description: 'Validated in syllabus lab: Collections, JVM Memory Model, Concurrency.' },
            ],
          },
          {
            id: 'sk_elena_2',
            name: 'Kafka',
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            interpretation: 'Operated multi-cluster Kafka event bus with sub-10ms consumer lag.',
            evidence: [
              { type: 'project', description: 'Streaming Ledger Engine migration to Kafka broker architecture.' },
            ],
          },
          {
            id: 'sk_elena_3',
            name: 'Distributed Systems',
            category: 'technical',
            validationStatus: 'experience_based',
            evidenceStrength: 'high',
            interpretation: 'Designed fault-tolerant consensus mechanisms and partition recovery protocols.',
            evidence: [
              { type: 'work_experience', description: '6 years architecting high-availability cloud microservices.' },
            ],
          },
        ],
        transferableSkills: [
          {
            name: 'Technical Leadership',
            type: 'transferable',
            confidence: 90,
            evidence: 'Led engineering design reviews and consensus architecture for 14-member platform guild.',
            sourceProject: 'Streaming Ledger Engine',
          },
        ],
        hiddenCapabilities: [
          {
            name: 'System Design',
            type: 'hidden',
            confidence: 94,
            evidence: 'Designed end-to-end multi-region ledger architecture with failover guarantees.',
            sourceProject: 'Streaming Ledger Engine',
          },
        ],
        potentialCapabilities: [],
        workExperience: [
          {
            id: 'we_elena_1',
            company: 'TechCorp Internal',
            role: 'Senior Distributed Systems Engineer',
            startDate: '2021-03',
            endDate: 'Present',
            isCurrent: true,
            responsibilities: 'Core contributor to low-latency microservices and high-throughput streaming pipelines.',
            achievements: 'Reduced p99 streaming consumer latency by 38% across 12 services.',
            technologies: ['Java', 'Kafka', 'Docker', 'Kubernetes', 'Go', 'SQL'],
          },
        ],
        projects: [
          {
            id: 'proj_elena_1',
            projectName: 'Streaming Ledger Engine',
            description: 'Ultra-low latency streaming transaction log with distributed consensus guarantees.',
            employeeContribution: 'Led protocol design and partition recovery implementations.',
            technologies: ['Java', 'Kafka', 'Distributed Systems', 'PostgreSQL'],
            outcomeAchievement: 'Processed $2.4B in annual transaction volume with zero consistency anomalies.',
          },
        ],
        learning: [
          {
            id: 'lr_elena_1',
            courseName: 'Advanced Distributed Systems & Consensus Protocols',
            provider: 'Enterprise Tech Academy',
            topicsCovered: ['Raft Consensus', 'Vector Clocks', 'Distributed Locking', 'Partition Tolerance'],
            completionDate: '2024-01',
          },
        ],
        certifications: [
          {
            id: 'cert_elena_1',
            certificationName: 'AWS Certified Solutions Architect – Professional',
            issuingOrganization: 'Amazon Web Services',
            issueDate: '2023-08',
            relatedSkills: ['Cloud', 'AWS', 'System Design'],
          },
        ],
        learningActivities: [],
        careerInterests: {
          desiredRoles: ['Staff Infrastructure Architect', 'Principal Engineer'],
          preferredDomains: ['Platform Infrastructure', 'High Performance Computing'],
          skillsToDevelop: ['Rust', 'eBPF', 'Kernel Networking'],
        },
        completedProjects: [],
        currentProjects: [
          {
            id: 'hp_elena_1',
            name: 'Global Event Bus Migration',
            description: 'Consolidating regional event streaming brokers into a unified multi-region cluster.',
            role: 'Lead Architect',
            status: 'in_progress',
            allocation: 70,
            startDate: '2026-06-01',
            expectedEndDate: '2026-11-30',
            skills: ['Java', 'Kafka', 'Kubernetes', 'AWS'],
            achievements: ['Completed Phase 1 broker staging ahead of schedule'],
            department: 'Core Platform Engineering',
          },
        ],
        upcomingProjects: [],
        availability: {
          currentAllocation: 70,
          upcomingAllocation: 0,
          availableCapacity: 30,
          status: 'partially_available',
        },
        lastUpdated: new Date().toISOString(),
      },
      {
        id: 'emp-marcus-02',
        name: 'Marcus Vance',
        email: 'marcus.vance@techcorp.internal',
        currentRole: 'ML Infrastructure Engineer',
        department: 'Applied AI & Analytics',
        experienceYears: 5,
        location: 'Distributed / San Francisco',
        bio: 'Specializing in GPU cluster orchestration, distributed training pipelines, and high-throughput model inference serving.',
        profileStrength: 88,
        skills: [
          {
            id: 'sk_marcus_1',
            name: 'Python',
            category: 'technical',
            validationStatus: 'assessment_verified',
            evidenceStrength: 'high',
            interpretation: 'Advanced Python for machine learning pipelines and FastAPI asynchronous model services.',
            evidence: [
              { type: 'work_experience', description: 'Maintained enterprise Python model inference microservices.' },
              { type: 'assessment', description: 'Validated in AI lab: Asynchronous IO, NumPy vectorized processing, PyTorch.' },
            ],
          },
          {
            id: 'sk_marcus_2',
            name: 'Docker',
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            interpretation: 'Built multi-stage CUDA container images optimized for low footprint model deployment.',
            evidence: [
              { type: 'project', description: 'Containerized ML serving infrastructure reducing container boot time by 60%.' },
            ],
          },
          {
            id: 'sk_marcus_3',
            name: 'Kubernetes',
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            interpretation: 'Managed multi-node GPU clusters with custom autoscalers based on inference queue latency.',
            evidence: [
              { type: 'work_experience', description: 'Operated Kubernetes training clusters running large language models.' },
            ],
          },
        ],
        transferableSkills: [
          {
            name: 'Cost Optimization',
            type: 'transferable',
            confidence: 86,
            evidence: 'Implemented spot instance fallback for batch ML evaluation, saving $140k annually in cloud compute.',
            sourceProject: 'Inference Accelerator',
          },
        ],
        hiddenCapabilities: [
          {
            name: 'ML Pipeline Engineering',
            type: 'hidden',
            confidence: 92,
            evidence: 'Designed continuous model retraining and automated evaluation pipeline with zero manual intervention.',
            sourceProject: 'Inference Accelerator',
          },
        ],
        potentialCapabilities: [],
        workExperience: [
          {
            id: 'we_marcus_1',
            company: 'TechCorp Internal',
            role: 'ML Infrastructure Engineer',
            startDate: '2022-01',
            endDate: 'Present',
            isCurrent: true,
            responsibilities: 'Deploy and scale model inference clusters across cloud regions.',
            technologies: ['Python', 'Docker', 'Kubernetes', 'MLOps', 'PyTorch', 'AWS'],
            achievements: 'Maintained 99.98% model inference availability during traffic surges.',
          },
        ],
        projects: [
          {
            id: 'proj_marcus_1',
            projectName: 'Inference Accelerator',
            description: 'Low latency model inference router with dynamic batching and tensor caching.',
            employeeContribution: 'Engineered Python asynchronous proxy with Redis feature store.',
            technologies: ['Python', 'Docker', 'Kubernetes', 'Redis', 'FastAPI'],
            outcomeAchievement: 'Reduced p95 model inference response time from 180ms to 42ms.',
          },
        ],
        learning: [
          {
            id: 'lr_marcus_1',
            courseName: 'Production Machine Learning with Kubernetes and Kubeflow',
            provider: 'Coursera DeepLearning.AI',
            topicsCovered: ['Model Packaging', 'Kubeflow Pipelines', 'Drift Detection', 'Triton Inference Server'],
            completionDate: '2023-11',
          },
        ],
        certifications: [
          {
            id: 'cert_marcus_1',
            certificationName: 'Certified Kubernetes Administrator (CKA)',
            issuingOrganization: 'Cloud Native Computing Foundation',
            issueDate: '2023-04',
            relatedSkills: ['Kubernetes', 'Docker', 'Linux'],
          },
        ],
        learningActivities: [],
        careerInterests: {
          desiredRoles: ['Lead MLOps Architect', 'Director of AI Infrastructure'],
          preferredDomains: ['AI Platform', 'Generative AI Engineering'],
          skillsToDevelop: ['vLLM', 'Ray Distributed', 'Triton Server'],
        },
        completedProjects: [],
        currentProjects: [
          {
            id: 'hp_marcus_1',
            name: 'LLM Multi-Tenant Serving Gateway',
            description: 'Centralized model serving gateway with token budgeting and streaming responses.',
            role: 'Platform Lead',
            status: 'in_progress',
            allocation: 80,
            startDate: '2026-07-15',
            expectedEndDate: '2026-12-15',
            skills: ['Python', 'Kubernetes', 'Docker', 'AWS'],
            department: 'Applied AI & Analytics',
          },
        ],
        upcomingProjects: [],
        availability: {
          currentAllocation: 80,
          upcomingAllocation: 0,
          availableCapacity: 20,
          status: 'partially_available',
        },
        lastUpdated: new Date().toISOString(),
      },
      {
        id: 'emp-priya-03',
        name: 'Priya Sharma',
        email: 'priya.sharma@techcorp.internal',
        currentRole: 'Full-Stack Software Engineer',
        department: 'Digital Experience Solutions',
        experienceYears: 4,
        location: 'Hybrid / New York',
        bio: 'Passionate about building responsive, accessible web applications and developer tools with TypeScript, React, and Node.js.',
        profileStrength: 85,
        skills: [
          {
            id: 'sk_priya_1',
            name: 'React',
            category: 'technical',
            validationStatus: 'assessment_verified',
            evidenceStrength: 'high',
            interpretation: 'Expertise in modern React component patterns, state management, and performance rendering optimization.',
            evidence: [
              { type: 'work_experience', description: 'Built enterprise web portal used by 12,000 daily internal users.' },
              { type: 'assessment', description: 'Validated in AI lab: Custom hooks, memoization, accessibility, state synchronization.' },
            ],
          },
          {
            id: 'sk_priya_2',
            name: 'TypeScript',
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            interpretation: 'Strict type modeling, generic abstractions, and end-to-end API type contracts.',
            evidence: [
              { type: 'project', description: 'Unified enterprise design system token library in TypeScript.' },
            ],
          },
          {
            id: 'sk_priya_3',
            name: 'Tailwind CSS',
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            interpretation: 'Fluid layouts, responsive breakpoints, accessible themes, and precision micro-interactions.',
            evidence: [
              { type: 'project', description: 'Redesigned internal customer portal with modern Tailwind aesthetic.' },
            ],
          },
        ],
        transferableSkills: [
          {
            name: 'UI/UX Design',
            type: 'transferable',
            confidence: 88,
            evidence: 'Designed interactive Figma component systems and led user research sessions with 30 internal employees.',
            sourceProject: 'Enterprise Component System',
          },
        ],
        hiddenCapabilities: [
          {
            name: 'Product Thinking',
            type: 'hidden',
            confidence: 85,
            evidence: 'Identified friction points in onboarding workflow and drove redesign reducing completion time by 40%.',
            sourceProject: 'Customer Experience Portal',
          },
        ],
        potentialCapabilities: [],
        workExperience: [
          {
            id: 'we_priya_1',
            company: 'TechCorp Internal',
            role: 'Full-Stack Software Engineer',
            startDate: '2022-06',
            endDate: 'Present',
            isCurrent: true,
            responsibilities: 'Deliver frontend features, reusable design components, and RESTful client integrations.',
            technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Next.js'],
            achievements: 'Improved page load Lighthouse performance score from 64 to 96.',
          },
        ],
        projects: [
          {
            id: 'proj_priya_1',
            projectName: 'Enterprise Component System',
            description: 'Accessible, unified design system and React component library with WCAG 2.1 AA compliance.',
            employeeContribution: 'Created core input, navigation, and modal components with zero external dependencies.',
            technologies: ['React', 'TypeScript', 'Tailwind CSS'],
            outcomeAchievement: 'Adopted across 8 product engineering squads, reducing sprint cycle time by 25%.',
          },
        ],
        learning: [
          {
            id: 'lr_priya_1',
            courseName: 'Advanced Web Accessibility & Responsive Design Engineering',
            provider: 'Enterprise Frontend Guild',
            topicsCovered: ['WAI-ARIA', 'Keyboard Navigation', 'Color Contrast Tokens', 'Screen Reader Testing'],
            completionDate: '2024-02',
          },
        ],
        certifications: [],
        learningActivities: [],
        careerInterests: {
          desiredRoles: ['Frontend Tech Lead', 'Product Engineer Lead'],
          preferredDomains: ['Design Systems', 'Developer Tools'],
          skillsToDevelop: ['GraphQL', 'WebAssembly', 'State Machine Architecture'],
        },
        completedProjects: [],
        currentProjects: [],
        upcomingProjects: [],
        availability: {
          currentAllocation: 0,
          upcomingAllocation: 0,
          availableCapacity: 100,
          status: 'available',
        },
        lastUpdated: new Date().toISOString(),
      },
    ];

    demoRoster.forEach((emp) => talentStorageService.upsertEmployee(emp));
    refreshData();
  };

  const clearWorkforceRoster = () => {
    try {
      localStorage.setItem('talent_platform_canonical_employees_v2', JSON.stringify([]));
      refreshData();
    } catch {
      // ignore
    }
  };

  return (
    <HRContext.Provider
      value={{
        employees,
        roles,
        dashboardStats,
        talentRadar,
        selectedEmployee,
        selectedRole,
        isSearching,
        searchResults,
        refreshData,
        createRole,
        updateRole,
        getEmployeeById,
        getRoleById,
        searchTalent,
        runSimulator,
        selectEmployee,
        selectRole,
        loadDemoWorkforceRoster,
        clearWorkforceRoster,
      }}
    >
      {children}
    </HRContext.Provider>
  );
}

export function useHR() {
  const context = useContext(HRContext);
  if (!context) {
    throw new Error('useHR must be used within an HRProvider');
  }
  return context;
}
