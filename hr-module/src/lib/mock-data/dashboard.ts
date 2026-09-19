import type { WorkforceDashboardStats } from '@/types/hr';

export const workforceDashboardStats: WorkforceDashboardStats = {
  totalEmployees: 250,
  skillsIdentified: 1680,
  openInternalRoles: 18,
  criticalSkillGaps: 6,

  skillDistribution: [
    { skill: 'Python', employeeCount: 64, percentage: 26 },
    { skill: 'React', employeeCount: 58, percentage: 23 },
    { skill: 'AWS', employeeCount: 43, percentage: 17 },
    { skill: 'SQL', employeeCount: 71, percentage: 28 },
    { skill: 'Machine Learning', employeeCount: 31, percentage: 12 },
    { skill: 'Leadership', employeeCount: 22, percentage: 9 },
    { skill: 'Product Management', employeeCount: 18, percentage: 7 },
    { skill: 'Cloud Architecture', employeeCount: 15, percentage: 6 },
    { skill: 'Data Analytics', employeeCount: 48, percentage: 19 },
    { skill: 'Communication', employeeCount: 89, percentage: 36 },
  ],

  topSkills: [
    { skill: 'Communication', employeeCount: 89, percentage: 36 },
    { skill: 'SQL', employeeCount: 71, percentage: 28 },
    { skill: 'Python', employeeCount: 64, percentage: 26 },
    { skill: 'React', employeeCount: 58, percentage: 23 },
    { skill: 'Data Analytics', employeeCount: 48, percentage: 19 },
    { skill: 'AWS', employeeCount: 43, percentage: 17 },
    { skill: 'Machine Learning', employeeCount: 31, percentage: 12 },
    { skill: 'Docker', employeeCount: 29, percentage: 12 },
    { skill: 'Leadership', employeeCount: 22, percentage: 9 },
    { skill: 'Product Management', employeeCount: 18, percentage: 7 },
  ],

  emergingGaps: [
    {
      skill: 'MLOps',
      currentCount: 8,
      requiredCount: 18,
      gap: 10,
      severity: 'critical',
      suggestedAction: 'Upskill existing backend and ML engineers with strong Python and Docker experience.',
    },
    {
      skill: 'Vector Databases',
      currentCount: 3,
      requiredCount: 12,
      gap: 9,
      severity: 'critical',
      suggestedAction: 'Run vector database training for data engineers. Prioritize engineers currently working on ML pipelines.',
    },
    {
      skill: 'LLM Evaluation',
      currentCount: 4,
      requiredCount: 10,
      gap: 6,
      severity: 'high',
      suggestedAction: 'Upskill existing ML engineers and data scientists. Consider bringing in an external LLM evaluation expert for knowledge transfer.',
    },
    {
      skill: 'Cloud Security',
      currentCount: 6,
      requiredCount: 14,
      gap: 8,
      severity: 'high',
      suggestedAction: 'Certify existing cloud engineers in AWS Security Specialty. Invest in cloud security training program.',
    },
    {
      skill: 'AI Product Management',
      currentCount: 2,
      requiredCount: 8,
      gap: 6,
      severity: 'high',
      suggestedAction: 'Upskill senior product managers with AI fundamentals. Consider internal mobility from technical to product roles.',
    },
    {
      skill: 'Generative AI / LLM',
      currentCount: 5,
      requiredCount: 15,
      gap: 10,
      severity: 'critical',
      suggestedAction: 'Fast-track LLM training for ML engineers and backend engineers. Explore internal AI champion program.',
    },
  ],

  workforceInsight:
    'Your organization has strong Python and React coverage, but MLOps, Vector Database, and LLM evaluation capabilities are limited. Several employees — including Arjun Kumar, Sneha Iyer, and Karthik Suresh — have transferable ML and cloud experience that could be upskilled for emerging AI projects. DevOps engineers (Siddharth Joshi) and data engineers (Rohan Desai) are well-positioned for MLOps upskilling. Immediate action on the 6 critical skill gaps is recommended to support planned AI product initiatives.',
};
