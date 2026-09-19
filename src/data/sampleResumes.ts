export interface SampleResumeData {
  id: string;
  name: string;
  role: string;
  fileName: string;
  fileType: 'pdf' | 'docx';
  rawText: string;
}

export const SAMPLE_RESUMES: SampleResumeData[] = [
  {
    id: 'adithya-kumar',
    name: 'Adithya Kumar',
    role: 'Software Engineer',
    fileName: 'Adithya_Kumar_Resume.pdf',
    fileType: 'pdf',
    rawText: `ADITHYA KUMAR
adithya.kumar@abctech.internal | +1 (555) 234-5678 | San Francisco, CA

PROFESSIONAL SUMMARY
Results-driven Software Engineer with 2 years of experience building reliable backend services, microservices, and distributed streaming pipelines. Experienced with Java, Spring Boot, PostgreSQL, and REST API engineering in high-throughput enterprise environments.

WORK EXPERIENCE
Software Engineer
ABC Technologies | June 2024 - Present | San Francisco, CA
- Architected and deployed microservices handling 15M+ daily transaction requests with 99.98% uptime.
- Engineered automated REST API gateway layers in Java and Spring Boot, reducing query latency by 35%.
- Implemented real-time transactional fraud detection rules collaborating with risk and compliance teams.
- Technologies: Java, Spring Boot, PostgreSQL, REST APIs, Docker, Apache Kafka

Associate Software Engineer
ABC Technologies | July 2023 - May 2024 | San Francisco, CA
- Developed database migration scripts and optimized complex SQL queries for transaction persistence.
- Maintained CI/CD pipelines with automated unit and integration tests achieving 88% code coverage.
- Technologies: Java, SQL, Git, JUnit, Redis

PROJECTS
Fraud Detection Platform
ABC Technologies | 2024
- Contribution: Led backend development for real-time anomaly detection engine.
- Responsibilities: Designed event listeners, REST endpoints, and persistence models for alert triage.
- Outcomes: Decreased false-positive alerts by 24% while maintaining sub-50ms evaluation latency.
- Technologies: Java, SQL, Apache Kafka, Spring Boot, REST APIs

API Gateway Modernization
ABC Technologies | 2023
- Contribution: Migrated legacy RPC endpoints to standardized JSON REST architecture.
- Outcomes: Improved developer onboarding time and unified enterprise authentication middleware.
- Technologies: Java, OpenAPI, Docker

EDUCATION
Bachelor of Science in Computer Science
State University of California | 2019 - 2023
Relevant Coursework: Distributed Systems, Database Management Systems, Algorithm Design

LEARNING & CERTIFICATIONS
Certifications:
- AWS Certified Cloud Practitioner | Amazon Web Services | September 2024
Skills validated: Cloud Architecture, Identity and Access Management

Continuing Education:
- Advanced Reactive Systems in Java | Coursera Enterprise | March 2024
Topics: Asynchronous programming, Akka, Non-blocking I/O`,
  },
  {
    id: 'elena-rostova',
    name: 'Elena Rostova',
    role: 'Product Operations Specialist',
    fileName: 'Elena_Rostova_Resume.docx',
    fileType: 'docx',
    rawText: `ELENA ROSTOVA
elena.rostova@enterprise.org | New York, NY

PROFESSIONAL SUMMARY
Detail-oriented Product Operations Specialist with 4 years of experience optimizing cross-functional product delivery workflows, customer feedback pipelines, and operational readiness metrics across enterprise SaaS applications.

WORK EXPERIENCE
Product Operations Specialist
Meridian Cloud Solutions | January 2023 - Present | New York, NY
- Established operational metrics frameworks for 4 core product teams, tracking launch readiness and defect triage.
- Standardized cross-departmental product incident response playbooks, reducing operational resolution time by 30%.
- Technologies: Jira, SQL, Tableau, Confluence, Productboard

Associate Operations Analyst
Apex Enterprise Systems | August 2021 - December 2022 | Boston, MA
- Analyzed enterprise customer onboarding funnels and synthesized recurring operational bottlenecks for engineering.
- Automated monthly SLA reporting workflows using SQL and dashboard automation.
- Technologies: SQL, Excel, Python, Tableau

PROJECTS
Cross-Functional Launch Readiness Tracker
Meridian Cloud Solutions | 2023
- Contribution: Designed unified release readiness dashboard linking engineering, support, and sales enablement.
- Outcomes: 100% on-time product release compliance across 6 consecutive quarterly releases.
- Technologies: Jira API, Tableau, SQL

EDUCATION & LEARNING
Bachelor of Arts in Economics
Boston University | 2017 - 2021

Certifications:
- Professional Scrum Product Owner (PSPO I) | Scrum.org | 2022
Related Skills: Agile Methodology, Release Planning, Product Governance`,
  },
];
