import type { Employee } from '@/types/hr';

export const mockEmployees: Employee[] = [
  // -------------------------------------------------------
  // 1. Arjun Kumar — Software Engineer / ML focus
  // -------------------------------------------------------
  {
    id: 'emp001',
    name: 'Arjun Kumar',
    email: 'arjun.kumar@company.com',
    currentRole: 'Software Engineer',
    department: 'Engineering',
    experienceYears: 3,
    profileStrength: 92,
    skills: [
      { name: 'Python', category: 'technical', proficiency: 90, confidence: 95, evidence: 'Built fraud detection system using Python. Primary language on 3 major projects.', yearsOfExperience: 3 },
      { name: 'Machine Learning', category: 'technical', proficiency: 82, confidence: 88, evidence: 'Designed and deployed ML pipeline for fraud detection. Applied NLP for chatbot project.', yearsOfExperience: 2 },
      { name: 'SQL', category: 'technical', proficiency: 78, confidence: 85, evidence: 'Used SQL for data extraction in fraud detection and reporting pipelines.', yearsOfExperience: 3 },
      { name: 'FastAPI', category: 'technical', proficiency: 75, confidence: 82, evidence: 'Built REST APIs using FastAPI for AI chatbot backend.', yearsOfExperience: 1 },
      { name: 'AWS', category: 'cloud', proficiency: 65, confidence: 75, evidence: 'Deployed services on AWS EC2 and S3. Used Lambda functions for serverless processing.', yearsOfExperience: 1 },
      { name: 'LLM Integration', category: 'technical', proficiency: 72, confidence: 80, evidence: 'Integrated OpenAI and local LLM models in the Internal AI Chatbot project.', yearsOfExperience: 1 },
      { name: 'Vector Search', category: 'technical', proficiency: 60, confidence: 70, evidence: 'Implemented semantic search using vector embeddings for chatbot knowledge retrieval.', yearsOfExperience: 0.5 },
    ],
    transferableSkills: [
      { name: 'System Design', type: 'transferable', confidence: 78, evidence: 'Designed end-to-end architecture for fraud detection pipeline and AI chatbot service.', sourceProject: 'Fraud Detection Platform' },
    ],
    hiddenCapabilities: [
      { name: 'Technical Leadership', type: 'hidden', confidence: 84, evidence: 'Led technical implementation of the fraud detection project and coordinated integration between backend and ML components across a 5-person team.' },
      { name: 'Mentoring', type: 'hidden', confidence: 72, evidence: 'Informally mentored 2 junior engineers on ML concepts and Python best practices during the chatbot project.' },
    ],
    potentialCapabilities: [
      { name: 'ML Ops', type: 'potential', confidence: 65, evidence: 'Strong ML foundation and AWS exposure positions Arjun well for MLOps upskilling.', sourceProject: 'Internal AI Chatbot' },
    ],
    completedProjects: [
      {
        id: 'proj_c001',
        name: 'Fraud Detection Platform',
        description: 'Built a real-time fraud detection system using ML models to flag suspicious transactions.',
        role: 'ML Developer',
        status: 'completed',
        allocation: 100,
        startDate: '2024-01-15',
        expectedEndDate: '2024-08-30',
        skills: ['Python', 'Machine Learning', 'SQL', 'AWS'],
        achievements: ['Improved fraud detection accuracy by 23%', 'Reduced false positive rate by 15%', 'Processed 10K+ transactions per second'],
        teamSize: 5,
        department: 'Engineering',
      },
      {
        id: 'proj_c002',
        name: 'Customer Analytics Dashboard',
        description: 'Developed a data analytics dashboard for customer behavior analysis and reporting.',
        role: 'Backend Developer',
        status: 'completed',
        allocation: 80,
        startDate: '2023-06-01',
        expectedEndDate: '2023-12-15',
        skills: ['Python', 'SQL', 'FastAPI'],
        achievements: ['Delivered on time', 'Reduced report generation time by 60%'],
        teamSize: 3,
        department: 'Engineering',
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr001',
        name: 'Internal AI Chatbot',
        description: 'Building an internal AI-powered chatbot for employee support using LLMs and vector search.',
        role: 'AI Engineer',
        status: 'in_progress',
        allocation: 60,
        startDate: '2026-04-01',
        expectedEndDate: '2026-06-30',
        skills: ['Python', 'LLM Integration', 'FastAPI', 'Vector Search', 'AWS'],
        teamSize: 4,
        department: 'Engineering',
      },
    ],
    upcomingProjects: [
      {
        id: 'proj_up001',
        name: 'Cloud Migration',
        description: 'Migrating legacy on-premise services to AWS cloud infrastructure.',
        role: 'Backend Engineer',
        status: 'upcoming',
        allocation: 40,
        startDate: '2026-07-05',
        expectedEndDate: '2026-10-05',
        skills: ['AWS', 'Docker', 'Kubernetes'],
        teamSize: 6,
        department: 'Engineering',
      },
    ],
    learningActivities: [
      { title: 'AWS Solutions Architect', type: 'certification', provider: 'Amazon', completedDate: '2025-11-01', skills: ['AWS', 'Cloud Architecture'] },
      { title: 'LLM Fine-tuning Workshop', type: 'workshop', completedDate: '2026-02-15', skills: ['LLM Integration', 'Machine Learning'] },
    ],
    certifications: [
      { name: 'AWS Solutions Architect – Associate', issuer: 'Amazon Web Services', issuedDate: '2025-11-01', expiryDate: '2028-11-01', skills: ['AWS', 'Cloud Architecture'] },
    ],
    availability: {
      currentAllocation: 60,
      upcomingAllocation: 40,
      availableCapacity: 20,
      status: 'partially_available',
    },
    location: 'Bangalore',
  },

  // -------------------------------------------------------
  // 2. Priya Sharma — Product Analyst
  // -------------------------------------------------------
  {
    id: 'emp002',
    name: 'Priya Sharma',
    email: 'priya.sharma@company.com',
    currentRole: 'Product Analyst',
    department: 'Product',
    experienceYears: 5,
    profileStrength: 88,
    skills: [
      { name: 'Product Analytics', category: 'product', proficiency: 88, confidence: 92, evidence: 'Led product analytics initiatives across 4 product launches.', yearsOfExperience: 5 },
      { name: 'SQL', category: 'technical', proficiency: 82, confidence: 88, evidence: 'Advanced SQL queries for product metrics and funnel analysis.', yearsOfExperience: 5 },
      { name: 'Customer Research', category: 'product', proficiency: 85, confidence: 90, evidence: 'Conducted 40+ customer interviews and synthesized insights for product roadmap.', yearsOfExperience: 4 },
      { name: 'Data Visualization', category: 'data', proficiency: 78, confidence: 85, evidence: 'Built dashboards using Tableau and Looker for executive reporting.', yearsOfExperience: 3 },
      { name: 'A/B Testing', category: 'product', proficiency: 80, confidence: 87, evidence: 'Designed and analyzed 15+ A/B experiments improving conversion by 18%.', yearsOfExperience: 3 },
      { name: 'Python', category: 'technical', proficiency: 55, confidence: 65, evidence: 'Used Python for data analysis scripts and automation.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Stakeholder Communication', type: 'transferable', confidence: 90, evidence: 'Regularly presented findings to C-level executives and cross-functional teams.', sourceProject: 'Mobile App Relaunch' },
    ],
    hiddenCapabilities: [
      { name: 'Product Strategy', type: 'hidden', confidence: 86, evidence: 'Identified market opportunity and proposed product pivot that became a key roadmap item. Led product strategy workshops.', sourceProject: 'Customer Insights Platform' },
      { name: 'Team Coordination', type: 'hidden', confidence: 79, evidence: 'Coordinated analytics delivery across 3 teams during the Mobile App Relaunch, managing timelines and dependencies.', sourceProject: 'Mobile App Relaunch' },
    ],
    potentialCapabilities: [
      { name: 'AI Product Management', type: 'potential', confidence: 70, evidence: 'Strong analytics foundation combined with customer research skills aligns well with AI product management responsibilities.' },
    ],
    completedProjects: [
      {
        id: 'proj_c003',
        name: 'Mobile App Relaunch Analytics',
        description: 'Led analytics strategy for the mobile app relaunch including KPI definition and tracking infrastructure.',
        role: 'Lead Product Analyst',
        status: 'completed',
        allocation: 100,
        startDate: '2024-03-01',
        expectedEndDate: '2024-09-30',
        skills: ['Product Analytics', 'SQL', 'Data Visualization', 'A/B Testing'],
        achievements: ['Identified 3 key drop-off points', 'Recommendations drove 22% retention improvement'],
        teamSize: 4,
      },
      {
        id: 'proj_c004',
        name: 'Customer Insights Platform',
        description: 'Built a self-serve customer insights platform for product managers.',
        role: 'Product Analyst',
        status: 'completed',
        allocation: 100,
        startDate: '2023-01-01',
        expectedEndDate: '2023-10-30',
        skills: ['Product Analytics', 'Customer Research', 'SQL', 'Python'],
        achievements: ['Reduced time-to-insight by 40%', 'Adopted by 8 product teams'],
        teamSize: 3,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr002',
        name: 'AI Feature Adoption Study',
        description: 'Analyzing adoption patterns of AI features across enterprise customers.',
        role: 'Senior Product Analyst',
        status: 'in_progress',
        allocation: 50,
        startDate: '2026-05-01',
        expectedEndDate: '2026-07-31',
        skills: ['Product Analytics', 'Customer Research', 'Data Visualization'],
        teamSize: 2,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'AI Product Management Fundamentals', type: 'course', provider: 'Product School', inProgress: true, skills: ['AI Product Management', 'Product Strategy'] },
    ],
    certifications: [
      { name: 'Certified Analytics Professional', issuer: 'INFORMS', issuedDate: '2024-05-01', skills: ['Product Analytics', 'Data Analysis'] },
    ],
    availability: {
      currentAllocation: 50,
      upcomingAllocation: 0,
      availableCapacity: 50,
      status: 'partially_available',
    },
    location: 'Mumbai',
  },

  // -------------------------------------------------------
  // 3. Rahul Menon — Frontend Engineer
  // -------------------------------------------------------
  {
    id: 'emp003',
    name: 'Rahul Menon',
    email: 'rahul.menon@company.com',
    currentRole: 'Frontend Engineer',
    department: 'Engineering',
    experienceYears: 4,
    profileStrength: 85,
    skills: [
      { name: 'React', category: 'technical', proficiency: 92, confidence: 95, evidence: 'Built 5+ production React applications. Led frontend architecture on 2 products.', yearsOfExperience: 4 },
      { name: 'TypeScript', category: 'technical', proficiency: 88, confidence: 92, evidence: 'Used TypeScript on all major projects for type safety and maintainability.', yearsOfExperience: 3 },
      { name: 'Node.js', category: 'technical', proficiency: 75, confidence: 80, evidence: 'Built BFF (Backend for Frontend) services in Node.js for 2 projects.', yearsOfExperience: 2 },
      { name: 'CSS/Tailwind', category: 'technical', proficiency: 88, confidence: 90, evidence: 'Extensive UI work using Tailwind CSS and custom design systems.', yearsOfExperience: 3 },
      { name: 'Next.js', category: 'technical', proficiency: 82, confidence: 87, evidence: 'Built production Next.js app for the customer portal.', yearsOfExperience: 2 },
      { name: 'GraphQL', category: 'technical', proficiency: 65, confidence: 72, evidence: 'Used GraphQL for data fetching in the customer portal project.', yearsOfExperience: 1.5 },
    ],
    transferableSkills: [
      { name: 'UI/UX Design', type: 'transferable', confidence: 75, evidence: 'Contributed to design system, created component documentation, and ran usability reviews.', sourceProject: 'Design System Initiative' },
    ],
    hiddenCapabilities: [
      { name: 'Technical Documentation', type: 'hidden', confidence: 82, evidence: 'Authored the frontend engineering handbook and component documentation adopted by the entire engineering team.' },
      { name: 'Code Review Leadership', type: 'hidden', confidence: 78, evidence: 'Led code review processes for a 6-person frontend team, establishing review standards and quality gates.' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c005',
        name: 'Customer Self-Service Portal',
        description: 'Built a full-featured customer self-service portal with account management, billing, and support.',
        role: 'Lead Frontend Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2024-01-01',
        expectedEndDate: '2024-10-30',
        skills: ['React', 'TypeScript', 'Next.js', 'GraphQL'],
        achievements: ['Reduced support ticket volume by 30%', 'Achieved 98% Lighthouse performance score'],
        teamSize: 6,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr003',
        name: 'Design System v2',
        description: 'Revamping the company design system with updated components and accessibility improvements.',
        role: 'Frontend Engineer',
        status: 'in_progress',
        allocation: 40,
        startDate: '2026-03-15',
        expectedEndDate: '2026-08-15',
        skills: ['React', 'TypeScript', 'CSS/Tailwind'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [
      {
        id: 'proj_up002',
        name: 'AI Customer Support Platform - Frontend',
        description: 'Building the frontend for the new AI-powered customer support platform.',
        role: 'Lead Frontend Engineer',
        status: 'upcoming',
        allocation: 80,
        startDate: '2026-09-01',
        expectedEndDate: '2026-12-31',
        skills: ['React', 'TypeScript', 'Next.js', 'Node.js'],
        teamSize: 4,
      },
    ],
    learningActivities: [
      { title: 'Accessibility in React Applications', type: 'course', completedDate: '2026-01-15', skills: ['React', 'Accessibility'] },
    ],
    certifications: [],
    availability: {
      currentAllocation: 40,
      upcomingAllocation: 80,
      availableCapacity: 20,
      status: 'partially_available',
    },
    location: 'Chennai',
  },

  // -------------------------------------------------------
  // 4. Gokul Raj — Engineering Lead
  // -------------------------------------------------------
  {
    id: 'emp004',
    name: 'Gokul Raj',
    email: 'gokul.raj@company.com',
    currentRole: 'Engineering Lead',
    department: 'Engineering',
    experienceYears: 9,
    profileStrength: 96,
    skills: [
      { name: 'Leadership', category: 'leadership', proficiency: 90, confidence: 95, evidence: 'Led engineering teams of 8-12 people across 4 major product launches.', yearsOfExperience: 5 },
      { name: 'System Architecture', category: 'technical', proficiency: 88, confidence: 92, evidence: 'Designed microservices architecture for 3 enterprise products.', yearsOfExperience: 6 },
      { name: 'Python', category: 'technical', proficiency: 80, confidence: 85, evidence: 'Strong Python background from early career, used for automation and backend services.', yearsOfExperience: 7 },
      { name: 'AWS', category: 'cloud', proficiency: 82, confidence: 88, evidence: 'Architected AWS infrastructure for 2 products. Certified Solutions Architect.', yearsOfExperience: 5 },
      { name: 'Docker', category: 'technical', proficiency: 85, confidence: 88, evidence: 'Used Docker extensively for containerization and local development environments.', yearsOfExperience: 5 },
      { name: 'Kubernetes', category: 'technical', proficiency: 75, confidence: 80, evidence: 'Managed Kubernetes clusters for production workloads.', yearsOfExperience: 3 },
      { name: 'Go', category: 'technical', proficiency: 70, confidence: 75, evidence: 'Used Go for high-performance backend services.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Strategic Planning', type: 'transferable', confidence: 85, evidence: 'Developed engineering roadmap and technical strategy for 2 product lines. Presented to board level.', sourceProject: 'Platform Modernization' },
    ],
    hiddenCapabilities: [
      { name: 'Cross-functional Leadership', type: 'hidden', confidence: 91, evidence: 'Led cross-departmental initiative involving Engineering, Product, and Data teams. Managed stakeholder expectations and delivery.', sourceProject: 'Platform Modernization' },
      { name: 'Mentoring', type: 'hidden', confidence: 88, evidence: 'Mentored 6 engineers who were subsequently promoted. Established internal tech talks program.' },
      { name: 'Process Optimization', type: 'hidden', confidence: 83, evidence: 'Redesigned sprint planning and code review processes, reducing deployment cycle from 2 weeks to 3 days.' },
    ],
    potentialCapabilities: [
      { name: 'Engineering Director', type: 'potential', confidence: 80, evidence: 'Demonstrated scope of leadership and strategic thinking is aligned with director-level responsibilities.' },
    ],
    completedProjects: [
      {
        id: 'proj_c006',
        name: 'Platform Modernization',
        description: 'Led complete technical modernization of legacy monolith to microservices architecture.',
        role: 'Engineering Lead',
        status: 'completed',
        allocation: 100,
        startDate: '2023-01-01',
        expectedEndDate: '2024-06-30',
        skills: ['Leadership', 'System Architecture', 'AWS', 'Docker', 'Kubernetes'],
        achievements: ['Reduced infrastructure costs by 40%', 'Improved deployment frequency from monthly to daily', 'Zero downtime migration'],
        teamSize: 12,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr004',
        name: 'Security Compliance Initiative',
        description: 'Overseeing engineering compliance with SOC2 and ISO 27001 security standards.',
        role: 'Engineering Lead',
        status: 'in_progress',
        allocation: 30,
        startDate: '2026-04-01',
        expectedEndDate: '2026-09-30',
        skills: ['Leadership', 'System Architecture', 'AWS'],
        teamSize: 8,
      },
    ],
    upcomingProjects: [
      {
        id: 'proj_up003',
        name: 'AI Infrastructure Build-out',
        description: 'Designing and building the infrastructure for AI product capabilities.',
        role: 'Engineering Lead',
        status: 'upcoming',
        allocation: 50,
        startDate: '2026-10-01',
        expectedEndDate: '2027-03-31',
        skills: ['Leadership', 'System Architecture', 'AWS', 'Kubernetes', 'Docker'],
        teamSize: 10,
      },
    ],
    learningActivities: [
      { title: 'Engineering Leadership Program', type: 'course', provider: 'Reforge', completedDate: '2025-06-01', skills: ['Leadership', 'Strategic Planning'] },
    ],
    certifications: [
      { name: 'AWS Solutions Architect – Professional', issuer: 'Amazon Web Services', issuedDate: '2024-03-01', expiryDate: '2027-03-01', skills: ['AWS', 'Cloud Architecture'] },
    ],
    availability: {
      currentAllocation: 30,
      upcomingAllocation: 50,
      availableCapacity: 50,
      status: 'partially_available',
    },
    location: 'Bangalore',
  },

  // -------------------------------------------------------
  // 5. Sneha Iyer — Data Scientist
  // -------------------------------------------------------
  {
    id: 'emp005',
    name: 'Sneha Iyer',
    email: 'sneha.iyer@company.com',
    currentRole: 'Data Scientist',
    department: 'AI & Data',
    experienceYears: 4,
    profileStrength: 90,
    skills: [
      { name: 'Python', category: 'technical', proficiency: 88, confidence: 92, evidence: 'Primary language for all ML and data science work.', yearsOfExperience: 4 },
      { name: 'Machine Learning', category: 'technical', proficiency: 90, confidence: 94, evidence: 'Built and deployed 6 ML models across classification, regression, and NLP tasks.', yearsOfExperience: 4 },
      { name: 'Data Analytics', category: 'data', proficiency: 85, confidence: 90, evidence: 'Extensive data analysis for business intelligence and model evaluation.', yearsOfExperience: 4 },
      { name: 'SQL', category: 'technical', proficiency: 82, confidence: 88, evidence: 'Complex SQL for data extraction and feature engineering.', yearsOfExperience: 4 },
      { name: 'Deep Learning', category: 'technical', proficiency: 75, confidence: 80, evidence: 'Built deep learning models for image classification and NLP using PyTorch.', yearsOfExperience: 2 },
      { name: 'MLOps', category: 'technical', proficiency: 60, confidence: 68, evidence: 'Basic MLOps — model versioning with MLflow, CI/CD for ML pipelines.', yearsOfExperience: 1 },
      { name: 'NLP', category: 'technical', proficiency: 80, confidence: 85, evidence: 'NLP projects including sentiment analysis and text classification.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Research Methodology', type: 'transferable', confidence: 88, evidence: 'Applied academic research methodology to industry ML problems. Published 2 internal technical papers.', sourceProject: 'NLP Sentiment Analysis Engine' },
    ],
    hiddenCapabilities: [
      { name: 'Technical Writing', type: 'hidden', confidence: 82, evidence: 'Authored 3 well-received internal technical blogs and 2 model documentation papers used across the AI team.' },
      { name: 'ML Mentoring', type: 'hidden', confidence: 76, evidence: 'Ran ML study group for junior data analysts. Reviewed and guided 4 junior team members through their first ML projects.' },
    ],
    potentialCapabilities: [
      { name: 'LLM Engineering', type: 'potential', confidence: 75, evidence: 'NLP background and Python expertise provides strong foundation for LLM engineering work.' },
    ],
    completedProjects: [
      {
        id: 'proj_c007',
        name: 'NLP Sentiment Analysis Engine',
        description: 'Built a real-time sentiment analysis engine for customer feedback processing.',
        role: 'Lead Data Scientist',
        status: 'completed',
        allocation: 100,
        startDate: '2024-06-01',
        expectedEndDate: '2025-01-31',
        skills: ['Python', 'Machine Learning', 'NLP', 'SQL'],
        achievements: ['94% sentiment classification accuracy', 'Processes 50K reviews/day in real time'],
        teamSize: 3,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr005',
        name: 'Recommendation Engine v2',
        description: 'Upgrading the product recommendation system with deep learning models.',
        role: 'Senior Data Scientist',
        status: 'in_progress',
        allocation: 80,
        startDate: '2026-03-01',
        expectedEndDate: '2026-08-31',
        skills: ['Python', 'Machine Learning', 'Deep Learning', 'SQL'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'MLOps Specialization', type: 'course', provider: 'Coursera', inProgress: true, skills: ['MLOps', 'Docker', 'Kubernetes'] },
    ],
    certifications: [
      { name: 'Google Professional Data Engineer', issuer: 'Google Cloud', issuedDate: '2025-08-01', expiryDate: '2027-08-01', skills: ['Data Analytics', 'SQL', 'Machine Learning'] },
    ],
    availability: {
      currentAllocation: 80,
      upcomingAllocation: 0,
      availableCapacity: 20,
      status: 'partially_available',
    },
    location: 'Hyderabad',
  },

  // -------------------------------------------------------
  // 6. Vikram Nair — Backend Engineer
  // -------------------------------------------------------
  {
    id: 'emp006',
    name: 'Vikram Nair',
    email: 'vikram.nair@company.com',
    currentRole: 'Backend Engineer',
    department: 'Engineering',
    experienceYears: 6,
    profileStrength: 87,
    skills: [
      { name: 'Java', category: 'technical', proficiency: 90, confidence: 93, evidence: 'Primary language for 6+ years. Built enterprise-grade microservices.', yearsOfExperience: 6 },
      { name: 'Spring Boot', category: 'technical', proficiency: 88, confidence: 92, evidence: 'Built production Spring Boot microservices for 4 products.', yearsOfExperience: 5 },
      { name: 'PostgreSQL', category: 'technical', proficiency: 85, confidence: 88, evidence: 'Designed database schemas and optimized queries for high-load applications.', yearsOfExperience: 6 },
      { name: 'AWS', category: 'cloud', proficiency: 75, confidence: 80, evidence: 'RDS, EC2, SQS, SNS usage in production environments.', yearsOfExperience: 4 },
      { name: 'Docker', category: 'technical', proficiency: 82, confidence: 86, evidence: 'Containerized all backend services. Wrote Dockerfiles and compose configs.', yearsOfExperience: 4 },
      { name: 'Kafka', category: 'technical', proficiency: 70, confidence: 75, evidence: 'Used Kafka for event-driven architecture in payment processing system.', yearsOfExperience: 2 },
      { name: 'Kubernetes', category: 'technical', proficiency: 65, confidence: 70, evidence: 'Deployed services to Kubernetes. Wrote Helm charts.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Cloud Architecture', type: 'transferable', confidence: 78, evidence: 'Migrated monolithic payment service to cloud-native microservices, demonstrating cloud architecture capability.', sourceProject: 'Payment Gateway Migration' },
    ],
    hiddenCapabilities: [
      { name: 'Process Optimization', type: 'hidden', confidence: 80, evidence: 'Redesigned CI/CD pipelines reducing deployment time from 45 minutes to 8 minutes. Introduced automated testing gates.', sourceProject: 'DevOps Improvement Initiative' },
      { name: 'Technical Interviewing', type: 'hidden', confidence: 75, evidence: 'Conducted 30+ technical interviews and helped define engineering hiring rubrics for backend roles.' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c008',
        name: 'Payment Gateway Migration',
        description: 'Migrated legacy payment processing system to modern cloud-native microservices architecture.',
        role: 'Senior Backend Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2023-08-01',
        expectedEndDate: '2024-12-31',
        skills: ['Java', 'Spring Boot', 'Kafka', 'AWS', 'PostgreSQL'],
        achievements: ['99.99% uptime achieved', 'Processing latency reduced by 65%', 'Zero payment failures during migration'],
        teamSize: 7,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr006',
        name: 'API Gateway Consolidation',
        description: 'Consolidating multiple internal API gateways into a unified gateway service.',
        role: 'Backend Engineer',
        status: 'in_progress',
        allocation: 100,
        startDate: '2026-05-01',
        expectedEndDate: '2026-09-30',
        skills: ['Java', 'Spring Boot', 'Docker', 'AWS'],
        teamSize: 4,
      },
    ],
    upcomingProjects: [],
    learningActivities: [],
    certifications: [
      { name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', issuedDate: '2024-10-01', expiryDate: '2027-10-01', skills: ['AWS', 'Cloud Architecture'] },
    ],
    availability: {
      currentAllocation: 100,
      upcomingAllocation: 0,
      availableCapacity: 0,
      status: 'fully_allocated',
    },
    location: 'Pune',
  },

  // -------------------------------------------------------
  // 7. Meera Pillai — UX Designer
  // -------------------------------------------------------
  {
    id: 'emp007',
    name: 'Meera Pillai',
    email: 'meera.pillai@company.com',
    currentRole: 'UX Designer',
    department: 'Design',
    experienceYears: 5,
    profileStrength: 83,
    skills: [
      { name: 'UX Design', category: 'design', proficiency: 92, confidence: 95, evidence: 'Led UX design for 6 products. Ran user research and usability studies.', yearsOfExperience: 5 },
      { name: 'Figma', category: 'design', proficiency: 95, confidence: 98, evidence: 'Primary design tool. Created full design systems and prototypes.', yearsOfExperience: 4 },
      { name: 'User Research', category: 'product', proficiency: 88, confidence: 92, evidence: 'Conducted 60+ user interviews, surveys, and usability tests.', yearsOfExperience: 5 },
      { name: 'Prototyping', category: 'design', proficiency: 90, confidence: 93, evidence: 'Built interactive prototypes for all major product features.', yearsOfExperience: 4 },
      { name: 'Design Systems', category: 'design', proficiency: 85, confidence: 88, evidence: 'Designed and maintained company design system with 200+ components.', yearsOfExperience: 3 },
      { name: 'Data Visualization', category: 'data', proficiency: 72, confidence: 78, evidence: 'Designed data visualization components and dashboards for analytics products.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Customer Empathy', type: 'transferable', confidence: 92, evidence: 'Deep customer research practice including empathy mapping, journey maps, and continuous discovery habits.', sourceProject: 'Mobile App Redesign' },
    ],
    hiddenCapabilities: [
      { name: 'Product Thinking', type: 'hidden', confidence: 85, evidence: 'Identified core UX issues that reshaped product priorities. Product managers frequently cite UX research findings in roadmap decisions.' },
      { name: 'AI Product Design', type: 'hidden', confidence: 72, evidence: 'Designed AI feature interactions including progressive disclosure of confidence scores and explainability UI patterns.', sourceProject: 'AI Recommendation UI' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c009',
        name: 'Mobile App Redesign',
        description: 'Complete redesign of the mobile application for improved usability and accessibility.',
        role: 'Lead UX Designer',
        status: 'completed',
        allocation: 100,
        startDate: '2024-02-01',
        expectedEndDate: '2024-11-30',
        skills: ['UX Design', 'User Research', 'Figma', 'Prototyping'],
        achievements: ['Task completion rate improved from 64% to 89%', 'App Store rating improved from 3.2 to 4.6'],
        teamSize: 5,
      },
    ],
    currentProjects: [],
    upcomingProjects: [
      {
        id: 'proj_up004',
        name: 'AI Customer Support Platform - UX',
        description: 'Designing UX for the AI-powered customer support platform.',
        role: 'UX Designer',
        status: 'upcoming',
        allocation: 60,
        startDate: '2026-08-01',
        expectedEndDate: '2026-12-31',
        skills: ['UX Design', 'User Research', 'Figma', 'AI Product Design'],
        teamSize: 4,
      },
    ],
    learningActivities: [
      { title: 'Designing AI Interactions', type: 'course', provider: 'NN/g', completedDate: '2026-03-01', skills: ['AI Product Design', 'UX Design'] },
    ],
    certifications: [
      { name: 'UX Design Professional Certificate', issuer: 'Google', issuedDate: '2022-06-01', skills: ['UX Design', 'User Research', 'Prototyping'] },
    ],
    availability: {
      currentAllocation: 0,
      upcomingAllocation: 60,
      availableCapacity: 40,
      status: 'available',
    },
    location: 'Kochi',
  },

  // -------------------------------------------------------
  // 8. Aditya Bose — Cloud Engineer
  // -------------------------------------------------------
  {
    id: 'emp008',
    name: 'Aditya Bose',
    email: 'aditya.bose@company.com',
    currentRole: 'Cloud Engineer',
    department: 'Infrastructure',
    experienceYears: 7,
    profileStrength: 91,
    skills: [
      { name: 'AWS', category: 'cloud', proficiency: 94, confidence: 97, evidence: 'AWS SME. Designed and manages cloud infrastructure for 3 production environments.', yearsOfExperience: 7 },
      { name: 'Kubernetes', category: 'technical', proficiency: 90, confidence: 93, evidence: 'Manages production Kubernetes clusters. Built cluster autoscaling configuration.', yearsOfExperience: 5 },
      { name: 'Docker', category: 'technical', proficiency: 92, confidence: 95, evidence: 'Containerized entire product suite. Managed container registry and image pipelines.', yearsOfExperience: 6 },
      { name: 'Terraform', category: 'technical', proficiency: 88, confidence: 91, evidence: 'IaC for all infrastructure using Terraform. Managed 500+ resources.', yearsOfExperience: 5 },
      { name: 'Python', category: 'technical', proficiency: 72, confidence: 78, evidence: 'Automation scripts and Lambda functions in Python.', yearsOfExperience: 4 },
      { name: 'CI/CD', category: 'technical', proficiency: 88, confidence: 91, evidence: 'Built and managed CI/CD pipelines using GitHub Actions and Jenkins.', yearsOfExperience: 5 },
      { name: 'Cloud Security', category: 'technical', proficiency: 78, confidence: 83, evidence: 'IAM policy design, VPC security groups, GuardDuty configuration for security compliance.', yearsOfExperience: 4 },
    ],
    transferableSkills: [
      { name: 'Cost Optimization', type: 'transferable', confidence: 85, evidence: 'Reduced AWS infrastructure costs by $180K/year through Reserved Instance planning and rightsizing.', sourceProject: 'Infrastructure Cost Optimization' },
    ],
    hiddenCapabilities: [
      { name: 'Architecture Consulting', type: 'hidden', confidence: 80, evidence: 'Consulted on architecture decisions for 4 product teams. Architecture reviews resulted in better scalability.', sourceProject: 'Platform Architecture Reviews' },
      { name: 'Incident Management', type: 'hidden', confidence: 86, evidence: 'Led incident response for 3 critical production outages. Implemented blameless postmortem culture.' },
    ],
    potentialCapabilities: [
      { name: 'MLOps Infrastructure', type: 'potential', confidence: 78, evidence: 'Cloud infrastructure expertise and Kubernetes knowledge positions Aditya well to build ML infrastructure and MLOps pipelines.' },
    ],
    completedProjects: [
      {
        id: 'proj_c010',
        name: 'Infrastructure Cost Optimization',
        description: 'Comprehensive AWS cost review and optimization initiative across all product environments.',
        role: 'Cloud Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2025-01-01',
        expectedEndDate: '2025-08-31',
        skills: ['AWS', 'Terraform', 'Cloud Security'],
        achievements: ['Reduced AWS costs by $180K/year', 'Improved resource utilization from 34% to 71%'],
        teamSize: 2,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr007',
        name: 'Multi-Region Disaster Recovery',
        description: 'Implementing multi-region disaster recovery for production systems.',
        role: 'Lead Cloud Engineer',
        status: 'in_progress',
        allocation: 70,
        startDate: '2026-04-01',
        expectedEndDate: '2026-10-31',
        skills: ['AWS', 'Terraform', 'Kubernetes', 'CI/CD'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'Kubernetes Security Essentials', type: 'certification', provider: 'CNCF', inProgress: true, skills: ['Kubernetes', 'Cloud Security'] },
    ],
    certifications: [
      { name: 'AWS Solutions Architect – Professional', issuer: 'Amazon Web Services', issuedDate: '2023-05-01', expiryDate: '2026-05-01', skills: ['AWS', 'Cloud Architecture'] },
      { name: 'Certified Kubernetes Administrator', issuer: 'CNCF', issuedDate: '2024-01-01', expiryDate: '2027-01-01', skills: ['Kubernetes', 'Docker'] },
    ],
    availability: {
      currentAllocation: 70,
      upcomingAllocation: 0,
      availableCapacity: 30,
      status: 'partially_available',
    },
    location: 'Kolkata',
  },

  // -------------------------------------------------------
  // 9. Divya Krishnan — QA Engineer
  // -------------------------------------------------------
  {
    id: 'emp009',
    name: 'Divya Krishnan',
    email: 'divya.krishnan@company.com',
    currentRole: 'QA Engineer',
    department: 'Engineering',
    experienceYears: 4,
    profileStrength: 79,
    skills: [
      { name: 'Test Automation', category: 'technical', proficiency: 88, confidence: 92, evidence: 'Built automated test suites using Selenium, Playwright, and Cypress.', yearsOfExperience: 4 },
      { name: 'Python', category: 'technical', proficiency: 72, confidence: 78, evidence: 'Used Python for test automation scripts and API testing.', yearsOfExperience: 3 },
      { name: 'API Testing', category: 'technical', proficiency: 85, confidence: 88, evidence: 'Extensive API testing using Postman, REST Assured, and custom Python scripts.', yearsOfExperience: 4 },
      { name: 'Performance Testing', category: 'technical', proficiency: 78, confidence: 82, evidence: 'Led performance testing using JMeter and k6 for 3 major releases.', yearsOfExperience: 2 },
      { name: 'SQL', category: 'technical', proficiency: 70, confidence: 75, evidence: 'Database validation and test data management using SQL.', yearsOfExperience: 3 },
    ],
    transferableSkills: [
      { name: 'Risk Analysis', type: 'transferable', confidence: 82, evidence: 'Created risk-based test strategies for 4 major product releases. Risk analysis reduced critical production bugs by 40%.', sourceProject: 'Payment Gateway Testing' },
    ],
    hiddenCapabilities: [
      { name: 'Process Optimization', type: 'hidden', confidence: 80, evidence: 'Redesigned the QA process to shift-left testing, integrating automated tests into the CI pipeline and reducing regression time by 70%.', sourceProject: 'DevOps Quality Initiative' },
      { name: 'Technical Documentation', type: 'hidden', confidence: 75, evidence: 'Authored comprehensive QA handbook and test strategy templates used across 3 engineering teams.' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c011',
        name: 'Payment Gateway Testing',
        description: 'End-to-end testing strategy and execution for payment gateway migration.',
        role: 'QA Lead',
        status: 'completed',
        allocation: 100,
        startDate: '2023-08-01',
        expectedEndDate: '2024-12-31',
        skills: ['Test Automation', 'API Testing', 'Performance Testing', 'SQL'],
        achievements: ['Zero payment processing errors post-launch', 'Test coverage increased to 94%'],
        teamSize: 4,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr008',
        name: 'API Gateway QA',
        description: 'QA testing for API Gateway Consolidation project.',
        role: 'QA Engineer',
        status: 'in_progress',
        allocation: 60,
        startDate: '2026-05-01',
        expectedEndDate: '2026-09-30',
        skills: ['Test Automation', 'API Testing', 'Python'],
        teamSize: 2,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'AI Testing Fundamentals', type: 'course', inProgress: true, skills: ['AI Testing', 'Python'] },
    ],
    certifications: [
      { name: 'ISTQB Certified Tester – Advanced Level', issuer: 'ISTQB', issuedDate: '2024-09-01', skills: ['Test Automation', 'Risk Analysis'] },
    ],
    availability: {
      currentAllocation: 60,
      upcomingAllocation: 0,
      availableCapacity: 40,
      status: 'partially_available',
    },
    location: 'Pune',
  },

  // -------------------------------------------------------
  // 10. Rohan Desai — Data Engineer
  // -------------------------------------------------------
  {
    id: 'emp010',
    name: 'Rohan Desai',
    email: 'rohan.desai@company.com',
    currentRole: 'Data Engineer',
    department: 'AI & Data',
    experienceYears: 5,
    profileStrength: 86,
    skills: [
      { name: 'Python', category: 'technical', proficiency: 85, confidence: 90, evidence: 'Data pipelines, ETL, and data transformation using Python.', yearsOfExperience: 5 },
      { name: 'SQL', category: 'technical', proficiency: 90, confidence: 93, evidence: 'Expert SQL. Complex queries, stored procedures, and performance tuning.', yearsOfExperience: 5 },
      { name: 'Apache Spark', category: 'technical', proficiency: 80, confidence: 85, evidence: 'Large-scale data processing using Spark for 3 data platform projects.', yearsOfExperience: 3 },
      { name: 'AWS', category: 'cloud', proficiency: 75, confidence: 80, evidence: 'AWS Glue, S3, Redshift, and EMR for data platform infrastructure.', yearsOfExperience: 3 },
      { name: 'Data Modeling', category: 'data', proficiency: 85, confidence: 88, evidence: 'Designed star schema and data vault models for enterprise data warehouse.', yearsOfExperience: 4 },
      { name: 'Airflow', category: 'technical', proficiency: 82, confidence: 86, evidence: 'Built and managed complex Airflow DAGs for data pipeline orchestration.', yearsOfExperience: 3 },
      { name: 'dbt', category: 'technical', proficiency: 78, confidence: 82, evidence: 'Used dbt for data transformation and documentation in data warehouse.', yearsOfExperience: 2 },
    ],
    transferableSkills: [
      { name: 'Platform Design', type: 'transferable', confidence: 78, evidence: 'Designed the internal data platform architecture serving 15 analytics teams.', sourceProject: 'Enterprise Data Platform' },
    ],
    hiddenCapabilities: [
      { name: 'Data Governance', type: 'hidden', confidence: 78, evidence: 'Designed and implemented data governance framework including data catalog, lineage tracking, and quality standards.', sourceProject: 'Data Governance Initiative' },
      { name: 'ML Pipeline Engineering', type: 'hidden', confidence: 72, evidence: 'Built feature engineering pipelines used by ML team, demonstrating understanding of ML workflow requirements.', sourceProject: 'ML Feature Store' },
    ],
    potentialCapabilities: [
      { name: 'MLOps Engineering', type: 'potential', confidence: 70, evidence: 'Data pipeline and infrastructure experience is highly transferable to ML pipeline management and MLOps.' },
    ],
    completedProjects: [
      {
        id: 'proj_c012',
        name: 'Enterprise Data Platform',
        description: 'Built a scalable enterprise data platform serving all business intelligence and analytics needs.',
        role: 'Senior Data Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2023-06-01',
        expectedEndDate: '2025-02-28',
        skills: ['Python', 'SQL', 'Apache Spark', 'AWS', 'Airflow', 'dbt', 'Data Modeling'],
        achievements: ['Serving 15 analytics teams', 'Reduced data latency from 24h to 4h', 'Saved $90K/year vs previous vendor'],
        teamSize: 4,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr009',
        name: 'ML Feature Store',
        description: 'Building a centralized feature store for machine learning feature management.',
        role: 'Data Engineer',
        status: 'in_progress',
        allocation: 80,
        startDate: '2026-04-01',
        expectedEndDate: '2026-09-30',
        skills: ['Python', 'SQL', 'Apache Spark', 'AWS', 'Airflow'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'Vector Databases for ML Engineers', type: 'course', inProgress: true, skills: ['Vector Databases', 'ML Pipeline Engineering'] },
    ],
    certifications: [],
    availability: {
      currentAllocation: 80,
      upcomingAllocation: 0,
      availableCapacity: 20,
      status: 'partially_available',
    },
    location: 'Mumbai',
  },

  // -------------------------------------------------------
  // 11. Ananya Reddy — Product Manager
  // -------------------------------------------------------
  {
    id: 'emp011',
    name: 'Ananya Reddy',
    email: 'ananya.reddy@company.com',
    currentRole: 'Product Manager',
    department: 'Product',
    experienceYears: 6,
    profileStrength: 93,
    skills: [
      { name: 'Product Management', category: 'product', proficiency: 92, confidence: 95, evidence: 'Led 4 product launches from 0 to production. Full lifecycle ownership.', yearsOfExperience: 6 },
      { name: 'Leadership', category: 'leadership', proficiency: 85, confidence: 88, evidence: 'Led cross-functional teams of 10-15 people across engineering, design, and data.', yearsOfExperience: 4 },
      { name: 'Customer Research', category: 'product', proficiency: 88, confidence: 90, evidence: 'Ran discovery programs including interviews, surveys, and prototype testing.', yearsOfExperience: 5 },
      { name: 'Data Analytics', category: 'data', proficiency: 78, confidence: 82, evidence: 'Used analytics to drive product decisions. SQL for self-serve data analysis.', yearsOfExperience: 4 },
      { name: 'Roadmap Planning', category: 'product', proficiency: 90, confidence: 93, evidence: 'Annual and quarterly roadmap planning with OKR alignment.', yearsOfExperience: 5 },
      { name: 'Stakeholder Management', category: 'communication', proficiency: 88, confidence: 91, evidence: 'Regular executive stakeholder updates and cross-functional alignment.', yearsOfExperience: 5 },
    ],
    transferableSkills: [
      { name: 'Strategic Communication', type: 'transferable', confidence: 90, evidence: 'Presented to board-level stakeholders and secured funding for 2 product initiatives.', sourceProject: 'AI Product Strategy 2025' },
    ],
    hiddenCapabilities: [
      { name: 'AI Product Strategy', type: 'hidden', confidence: 82, evidence: 'Defined AI product strategy for the company including LLM integration roadmap and AI feature prioritization framework.', sourceProject: 'AI Product Strategy 2025' },
      { name: 'Team Building', type: 'hidden', confidence: 80, evidence: 'Hired and onboarded 5 engineers, 2 designers, and 1 data scientist for the platform team.' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c013',
        name: 'AI Product Strategy 2025',
        description: 'Defined company-wide AI product strategy and secured executive alignment and investment.',
        role: 'Product Manager',
        status: 'completed',
        allocation: 40,
        startDate: '2024-10-01',
        expectedEndDate: '2025-03-31',
        skills: ['Product Management', 'Leadership', 'Stakeholder Management', 'Data Analytics'],
        achievements: ['Secured $2M AI product investment', 'Defined 3-year AI product roadmap', 'Aligned 5 executive stakeholders'],
        teamSize: 8,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr010',
        name: 'AI Customer Support Platform',
        description: 'Leading the product delivery for AI-powered customer support platform.',
        role: 'Product Manager',
        status: 'in_progress',
        allocation: 100,
        startDate: '2026-04-01',
        expectedEndDate: '2026-12-31',
        skills: ['Product Management', 'Leadership', 'Customer Research', 'Stakeholder Management'],
        teamSize: 12,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'AI for Product Managers', type: 'course', provider: 'Product School', completedDate: '2026-01-15', skills: ['AI Product Strategy', 'Machine Learning'] },
    ],
    certifications: [
      { name: 'Certified Product Manager', issuer: 'Product School', issuedDate: '2022-09-01', skills: ['Product Management', 'Roadmap Planning'] },
    ],
    availability: {
      currentAllocation: 100,
      upcomingAllocation: 0,
      availableCapacity: 0,
      status: 'fully_allocated',
    },
    location: 'Hyderabad',
  },

  // -------------------------------------------------------
  // 12. Karthik Suresh — ML Engineer
  // -------------------------------------------------------
  {
    id: 'emp012',
    name: 'Karthik Suresh',
    email: 'karthik.suresh@company.com',
    currentRole: 'ML Engineer',
    department: 'AI & Data',
    experienceYears: 3,
    profileStrength: 84,
    skills: [
      { name: 'Python', category: 'technical', proficiency: 85, confidence: 88, evidence: 'Primary ML development language. Used on all ML projects.', yearsOfExperience: 3 },
      { name: 'Machine Learning', category: 'technical', proficiency: 80, confidence: 84, evidence: 'Built classification, regression, and ranking models for production use.', yearsOfExperience: 3 },
      { name: 'MLOps', category: 'technical', proficiency: 75, confidence: 80, evidence: 'Set up MLflow experiment tracking, model registry, and CI/CD for ML.', yearsOfExperience: 1.5 },
      { name: 'Docker', category: 'technical', proficiency: 78, confidence: 82, evidence: 'Containerized ML training and serving environments.', yearsOfExperience: 2 },
      { name: 'FastAPI', category: 'technical', proficiency: 72, confidence: 78, evidence: 'Built ML model serving APIs using FastAPI.', yearsOfExperience: 1.5 },
      { name: 'SQL', category: 'technical', proficiency: 72, confidence: 77, evidence: 'Feature extraction and model evaluation using SQL.', yearsOfExperience: 3 },
    ],
    transferableSkills: [
      { name: 'Experiment Design', type: 'transferable', confidence: 78, evidence: 'Designed and ran 20+ ML experiments with rigorous evaluation methodology and documented findings.', sourceProject: 'Churn Prediction Model' },
    ],
    hiddenCapabilities: [
      { name: 'Technical Blogging', type: 'hidden', confidence: 74, evidence: 'Published 4 technical articles on ML engineering practices, each receiving 500+ reads internally.' },
    ],
    potentialCapabilities: [
      { name: 'LLM Engineering', type: 'potential', confidence: 72, evidence: 'ML engineering background combined with Python skills provides strong foundation for LLM fine-tuning and evaluation work.' },
    ],
    completedProjects: [
      {
        id: 'proj_c014',
        name: 'Churn Prediction Model',
        description: 'Built customer churn prediction model with 88% AUC deployed to production.',
        role: 'ML Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2025-06-01',
        expectedEndDate: '2025-12-31',
        skills: ['Python', 'Machine Learning', 'MLOps', 'SQL'],
        achievements: ['88% AUC accuracy', 'Prevented ~$1.2M annual churn', 'Reduced intervention team workload by 35%'],
        teamSize: 2,
      },
    ],
    currentProjects: [],
    upcomingProjects: [
      {
        id: 'proj_up005',
        name: 'LLM Evaluation Framework',
        description: 'Building a standardized framework for evaluating LLM model outputs and safety.',
        role: 'ML Engineer',
        status: 'upcoming',
        allocation: 80,
        startDate: '2026-10-01',
        expectedEndDate: '2027-02-28',
        skills: ['Python', 'Machine Learning', 'MLOps', 'LLM Integration'],
        teamSize: 3,
      },
    ],
    learningActivities: [
      { title: 'LLM Engineering Bootcamp', type: 'course', inProgress: true, skills: ['LLM Integration', 'Vector Databases'] },
    ],
    certifications: [],
    availability: {
      currentAllocation: 0,
      upcomingAllocation: 80,
      availableCapacity: 20,
      status: 'available_soon',
    },
    location: 'Bangalore',
  },

  // -------------------------------------------------------
  // 13. Lalitha Mohan — Communications Lead
  // -------------------------------------------------------
  {
    id: 'emp013',
    name: 'Lalitha Mohan',
    email: 'lalitha.mohan@company.com',
    currentRole: 'Communications Lead',
    department: 'Marketing',
    experienceYears: 8,
    profileStrength: 82,
    skills: [
      { name: 'Communication', category: 'communication', proficiency: 95, confidence: 97, evidence: 'Led communications for 3 major product launches and company rebranding.', yearsOfExperience: 8 },
      { name: 'Content Strategy', category: 'communication', proficiency: 90, confidence: 93, evidence: 'Defined and executed content strategy across multiple channels.', yearsOfExperience: 7 },
      { name: 'Stakeholder Management', category: 'communication', proficiency: 88, confidence: 91, evidence: 'Managed communications with enterprise clients, partners, and internal executives.', yearsOfExperience: 6 },
      { name: 'Data Analytics', category: 'data', proficiency: 65, confidence: 70, evidence: 'Used analytics to measure campaign effectiveness and content performance.', yearsOfExperience: 3 },
      { name: 'Project Management', category: 'process', proficiency: 80, confidence: 84, evidence: 'Managed complex multi-channel communications campaigns with cross-functional teams.', yearsOfExperience: 5 },
    ],
    transferableSkills: [
      { name: 'Change Management', type: 'transferable', confidence: 82, evidence: 'Led internal communications strategy for Platform Modernization, managing change messaging across 200+ employees.', sourceProject: 'Platform Modernization Communications' },
    ],
    hiddenCapabilities: [
      { name: 'Executive Presence', type: 'hidden', confidence: 88, evidence: 'Frequently represents the company in external speaking engagements and media interviews.', sourceProject: 'Company Rebranding' },
      { name: 'Customer Communication', type: 'hidden', confidence: 90, evidence: 'Designed enterprise customer communication frameworks and escalation protocols adopted company-wide.' },
    ],
    potentialCapabilities: [],
    completedProjects: [
      {
        id: 'proj_c015',
        name: 'Company Rebranding',
        description: 'Led complete company rebranding including messaging, visual identity, and launch communications.',
        role: 'Communications Lead',
        status: 'completed',
        allocation: 100,
        startDate: '2024-09-01',
        expectedEndDate: '2025-06-30',
        skills: ['Communication', 'Content Strategy', 'Stakeholder Management', 'Project Management'],
        achievements: ['Brand awareness increased 45%', 'Consistent brand adoption across 8 markets'],
        teamSize: 6,
      },
    ],
    currentProjects: [],
    upcomingProjects: [
      {
        id: 'proj_up006',
        name: 'AI Product Launch Communications',
        description: 'Communications planning for the AI Customer Support Platform launch.',
        role: 'Communications Lead',
        status: 'upcoming',
        allocation: 70,
        startDate: '2026-11-01',
        expectedEndDate: '2027-01-31',
        skills: ['Communication', 'Content Strategy', 'Stakeholder Management'],
        teamSize: 4,
      },
    ],
    learningActivities: [],
    certifications: [],
    availability: {
      currentAllocation: 0,
      upcomingAllocation: 70,
      availableCapacity: 30,
      status: 'available',
    },
    location: 'Delhi',
  },

  // -------------------------------------------------------
  // 14. Siddharth Joshi — DevOps Engineer
  // -------------------------------------------------------
  {
    id: 'emp014',
    name: 'Siddharth Joshi',
    email: 'siddharth.joshi@company.com',
    currentRole: 'DevOps Engineer',
    department: 'Infrastructure',
    experienceYears: 5,
    profileStrength: 88,
    skills: [
      { name: 'CI/CD', category: 'technical', proficiency: 92, confidence: 95, evidence: 'Built CI/CD pipelines for 8 product teams using GitHub Actions, Jenkins, and ArgoCD.', yearsOfExperience: 5 },
      { name: 'Docker', category: 'technical', proficiency: 88, confidence: 91, evidence: 'Containerization expert. Managed container registry and security scanning.', yearsOfExperience: 5 },
      { name: 'Kubernetes', category: 'technical', proficiency: 85, confidence: 89, evidence: 'Production Kubernetes administration and workload optimization.', yearsOfExperience: 3 },
      { name: 'Python', category: 'technical', proficiency: 75, confidence: 80, evidence: 'Automation scripts and infrastructure tooling in Python.', yearsOfExperience: 4 },
      { name: 'Terraform', category: 'technical', proficiency: 80, confidence: 84, evidence: 'Infrastructure-as-code for development and staging environments.', yearsOfExperience: 3 },
      { name: 'Monitoring', category: 'technical', proficiency: 82, confidence: 86, evidence: 'Set up observability stack: Prometheus, Grafana, and PagerDuty for all services.', yearsOfExperience: 3 },
    ],
    transferableSkills: [
      { name: 'Developer Experience', type: 'transferable', confidence: 80, evidence: 'Led developer experience initiative reducing developer setup time from 4 hours to 20 minutes.', sourceProject: 'DevX Initiative' },
    ],
    hiddenCapabilities: [
      { name: 'ML Infrastructure', type: 'hidden', confidence: 72, evidence: 'Built GPU cluster infrastructure for ML team and containerized ML training jobs — demonstrating practical ML infrastructure knowledge.', sourceProject: 'ML Infrastructure Setup' },
      { name: 'Technical Training', type: 'hidden', confidence: 76, evidence: 'Ran 3 internal DevOps training sessions attended by 25 engineers. Created self-paced learning materials.' },
    ],
    potentialCapabilities: [
      { name: 'MLOps Engineering', type: 'potential', confidence: 76, evidence: 'DevOps expertise with ML infrastructure experience is a natural pathway to MLOps engineering.' },
    ],
    completedProjects: [
      {
        id: 'proj_c016',
        name: 'ML Infrastructure Setup',
        description: 'Built GPU cluster and ML training infrastructure for the AI team.',
        role: 'DevOps Engineer',
        status: 'completed',
        allocation: 100,
        startDate: '2025-03-01',
        expectedEndDate: '2025-09-30',
        skills: ['Docker', 'Kubernetes', 'Python', 'CI/CD'],
        achievements: ['ML training time reduced by 50%', 'Set up automated model deployment pipeline'],
        teamSize: 2,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr011',
        name: 'Observability Platform',
        description: 'Building company-wide observability platform with unified monitoring and alerting.',
        role: 'DevOps Engineer',
        status: 'in_progress',
        allocation: 80,
        startDate: '2026-06-01',
        expectedEndDate: '2026-11-30',
        skills: ['Monitoring', 'Docker', 'Kubernetes', 'Python', 'Terraform'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'MLOps on Kubernetes', type: 'course', inProgress: true, skills: ['MLOps', 'Kubernetes', 'Python'] },
    ],
    certifications: [
      { name: 'Certified Kubernetes Administrator', issuer: 'CNCF', issuedDate: '2025-01-01', expiryDate: '2028-01-01', skills: ['Kubernetes', 'Docker'] },
    ],
    availability: {
      currentAllocation: 80,
      upcomingAllocation: 0,
      availableCapacity: 20,
      status: 'partially_available',
    },
    location: 'Ahmedabad',
  },

  // -------------------------------------------------------
  // 15. Nisha Gupta — Business Analyst
  // -------------------------------------------------------
  {
    id: 'emp015',
    name: 'Nisha Gupta',
    email: 'nisha.gupta@company.com',
    currentRole: 'Business Analyst',
    department: 'Operations',
    experienceYears: 7,
    profileStrength: 81,
    skills: [
      { name: 'Business Analysis', category: 'product', proficiency: 90, confidence: 93, evidence: 'Led business analysis for 5 enterprise transformation projects.', yearsOfExperience: 7 },
      { name: 'SQL', category: 'technical', proficiency: 78, confidence: 82, evidence: 'Complex SQL queries for business reporting and analysis.', yearsOfExperience: 5 },
      { name: 'Data Analytics', category: 'data', proficiency: 82, confidence: 85, evidence: 'Business intelligence dashboards and financial analysis for leadership reporting.', yearsOfExperience: 5 },
      { name: 'Process Mapping', category: 'process', proficiency: 88, confidence: 91, evidence: 'Documented and redesigned 20+ business processes for digitization.', yearsOfExperience: 7 },
      { name: 'Stakeholder Management', category: 'communication', proficiency: 85, confidence: 88, evidence: 'Managed stakeholder requirements across business and IT for transformation projects.', yearsOfExperience: 6 },
      { name: 'Project Management', category: 'process', proficiency: 80, confidence: 84, evidence: 'Formal PM training and managed delivery timelines for 3 projects.', yearsOfExperience: 4 },
    ],
    transferableSkills: [
      { name: 'Requirements Engineering', type: 'transferable', confidence: 88, evidence: 'Expert in requirement gathering and specification. Created requirements frameworks used by 3 business units.', sourceProject: 'ERP Implementation' },
    ],
    hiddenCapabilities: [
      { name: 'Product Thinking', type: 'hidden', confidence: 78, evidence: 'Translated complex business requirements into clear product specifications. Product teams regularly use Nisha\'s analysis as product input.', sourceProject: 'ERP Implementation' },
      { name: 'Data Storytelling', type: 'hidden', confidence: 80, evidence: 'Created executive data narratives that drove budget decisions for 2 major initiatives.' },
    ],
    potentialCapabilities: [
      { name: 'AI Business Analysis', type: 'potential', confidence: 65, evidence: 'Business analysis expertise combined with data analytics creates a natural path toward AI use case identification and requirements for AI products.' },
    ],
    completedProjects: [
      {
        id: 'proj_c017',
        name: 'ERP Implementation',
        description: 'Led business analysis for company-wide ERP system implementation across 6 departments.',
        role: 'Lead Business Analyst',
        status: 'completed',
        allocation: 100,
        startDate: '2023-01-01',
        expectedEndDate: '2024-08-31',
        skills: ['Business Analysis', 'Process Mapping', 'SQL', 'Stakeholder Management'],
        achievements: ['Delivered on schedule for 6/6 departments', 'Zero critical post-go-live issues', 'Process efficiency improved 35%'],
        teamSize: 8,
      },
    ],
    currentProjects: [
      {
        id: 'proj_curr012',
        name: 'Operations Intelligence Dashboard',
        description: 'Building real-time operations intelligence dashboard for leadership reporting.',
        role: 'Business Analyst',
        status: 'in_progress',
        allocation: 60,
        startDate: '2026-04-01',
        expectedEndDate: '2026-08-31',
        skills: ['Business Analysis', 'Data Analytics', 'SQL', 'Process Mapping'],
        teamSize: 3,
      },
    ],
    upcomingProjects: [],
    learningActivities: [
      { title: 'AI for Business Analysts', type: 'course', provider: 'Udemy', completedDate: '2026-05-01', skills: ['AI Business Analysis', 'Machine Learning'] },
    ],
    certifications: [
      { name: 'CBAP – Certified Business Analysis Professional', issuer: 'IIBA', issuedDate: '2023-11-01', skills: ['Business Analysis', 'Requirements Engineering', 'Process Mapping'] },
    ],
    availability: {
      currentAllocation: 60,
      upcomingAllocation: 0,
      availableCapacity: 40,
      status: 'partially_available',
    },
    location: 'Delhi',
  },
];

export const getEmployeeById = (id: string): Employee | undefined =>
  mockEmployees.find((e) => e.id === id);

export const getAllDepartments = (): string[] =>
  [...new Set(mockEmployees.map((e) => e.department))].sort();

export const getAllRoles = (): string[] =>
  [...new Set(mockEmployees.map((e) => e.currentRole))].sort();

export const getAllSkills = (): string[] => {
  const skills = new Set<string>();
  mockEmployees.forEach((e) => e.skills.forEach((s) => skills.add(s.name)));
  return [...skills].sort();
};
