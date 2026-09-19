import type { InternalRole } from '@/types/hr';

export const mockRoles: InternalRole[] = [
  {
    id: 'role001',
    title: 'ML Engineer',
    department: 'AI & Data',
    description:
      'Build, train, and deploy machine learning models for production AI products. Work closely with data engineering, backend, and product teams to deliver ML-powered features.',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Docker', 'MLOps'],
    preferredSkills: ['AWS', 'Kubernetes', 'FastAPI', 'Deep Learning'],
    minExperienceYears: 2,
    status: 'open',
    createdDate: '2026-09-01',
    startDate: '2026-10-15',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 4,
    postedBy: 'AI & Data Team',
  },
  {
    id: 'role002',
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    description:
      'Lead frontend development for the AI Customer Support Platform. Define frontend architecture, mentor junior engineers, and ensure high performance and accessibility.',
    requiredSkills: ['React', 'TypeScript', 'Next.js'],
    preferredSkills: ['Node.js', 'GraphQL', 'CSS/Tailwind', 'Performance Optimization'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-09-05',
    startDate: '2026-10-01',
    duration: '6 months',
    allocationRequired: 80,
    potentialMatches: 2,
    postedBy: 'Engineering Team',
  },
  {
    id: 'role003',
    title: 'Cloud / MLOps Engineer',
    department: 'Infrastructure',
    description:
      'Design and maintain cloud infrastructure for ML workloads. Build MLOps pipelines, manage GPU clusters, and establish model deployment and monitoring standards.',
    requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Python'],
    preferredSkills: ['Terraform', 'MLOps', 'Monitoring', 'Machine Learning'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-08-20',
    startDate: '2026-10-01',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 3,
    postedBy: 'Infrastructure Team',
  },
  {
    id: 'role004',
    title: 'AI Product Manager',
    department: 'Product',
    description:
      'Own the roadmap for AI-powered product capabilities. Work with engineering, data science, and design to define, prioritize, and launch AI features used by enterprise customers.',
    requiredSkills: ['Product Management', 'Customer Research', 'Data Analytics', 'Stakeholder Management'],
    preferredSkills: ['AI Product Strategy', 'Machine Learning', 'Leadership'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-09-10',
    startDate: '2026-11-01',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 2,
    postedBy: 'Product Team',
  },
  {
    id: 'role005',
    title: 'Data Engineer – ML Platform',
    department: 'AI & Data',
    description:
      'Build and maintain the ML data platform including feature store, data pipelines, and model training data infrastructure. Enable the ML team to work with high-quality, reliable data.',
    requiredSkills: ['Python', 'SQL', 'Apache Spark', 'Airflow', 'Data Modeling'],
    preferredSkills: ['AWS', 'dbt', 'MLOps', 'Vector Databases'],
    minExperienceYears: 3,
    status: 'open',
    createdDate: '2026-08-15',
    startDate: '2026-10-01',
    duration: '12 months',
    allocationRequired: 100,
    potentialMatches: 1,
    postedBy: 'AI & Data Team',
  },
  {
    id: 'role006',
    title: 'Engineering Lead – AI Products',
    department: 'Engineering',
    description:
      'Lead a cross-functional engineering team building next-generation AI products. Own technical strategy, architecture decisions, and engineering quality for AI product delivery.',
    requiredSkills: ['Leadership', 'System Architecture', 'Python', 'AWS'],
    preferredSkills: ['Machine Learning', 'Docker', 'Kubernetes', 'Strategic Planning'],
    minExperienceYears: 7,
    status: 'on_hold',
    createdDate: '2026-07-01',
    startDate: '2026-12-01',
    duration: '24 months',
    allocationRequired: 100,
    potentialMatches: 1,
    postedBy: 'Engineering Team',
  },
];

export const getRoleById = (id: string): InternalRole | undefined =>
  mockRoles.find((r) => r.id === id);

export const getOpenRoles = (): InternalRole[] =>
  mockRoles.filter((r) => r.status === 'open');
