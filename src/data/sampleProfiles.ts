import { EmployeeProfile } from '../types';

export const SAMPLE_PROFILES: EmployeeProfile[] = [
  {
    id: 'emp-arjun-kumar',
    name: 'Arjun Kumar',
    currentRole: {
      title: 'Software Engineer',
      department: 'Engineering',
      level: 'Mid-Level (L4)',
      tenureYears: 3,
      summary: 'Software Engineer with 3 years of experience developing machine learning systems and driving cloud migration initiatives.'
    },
    workExperience: [
      {
        company: 'Enterprise Technology Solutions',
        role: 'Software Engineer',
        duration: '3 years',
        responsibilities: [
          'Developed a fraud detection system using Python and machine learning algorithms',
          'Migrated internal legacy application to AWS cloud infrastructure',
          'Led a four-member development team during the cloud migration project',
          'Collaborated closely with product managers to understand and refine customer requirements',
          'Mentored two junior developers in software engineering practices'
        ],
        quantifiedImpact: [
          'Successfully migrated core internal application to AWS with 4-member cross-functional team',
          'Built and deployed Python machine learning model for automated fraud detection'
        ]
      }
    ],
    projects: [
      {
        name: 'Fraud Detection System',
        role: 'Core ML / Software Engineer',
        technologies: ['Python', 'Machine Learning', 'Data Pipelines'],
        description: 'Developed an automated fraud detection system utilizing Python and machine learning algorithms.',
        scaleAndComplexity: 'Production fraud evaluation engine analyzing transactional patterns.',
        businessOutcome: 'Identified anomalous and fraudulent behavior patterns to mitigate business loss.'
      },
      {
        name: 'Internal Application Cloud Migration to AWS',
        role: 'Team Lead & Software Engineer',
        technologies: ['AWS', 'Cloud Architecture', 'Python'],
        description: 'Migrated an internal application to AWS while leading a four-member development team.',
        scaleAndComplexity: 'Full cloud migration of internal production service coordinating 4 engineers.',
        businessOutcome: 'Modernized deployment infrastructure and improved application availability.'
      }
    ],
    achievements: [
      'Led a four-member development team to deliver internal AWS migration',
      'Mentored two junior software developers'
    ],
    certifications: [
      {
        name: 'Machine Learning Certification',
        issuer: 'Professional Certification Body',
        year: 2024
      }
    ],
    courses: [
      {
        title: 'Machine Learning Engineering',
        provider: 'Accredited Program',
        completionYear: 2024,
        keyTopics: ['Supervised Learning', 'Model Evaluation', 'Feature Engineering']
      }
    ],
    learningActivities: [
      {
        activity: 'Containerization & DevOps with Docker',
        description: 'Actively learning Docker container packaging and orchestration workflows.'
      }
    ],
    careerInterests: {
      targetDirections: [
        'Cloud & Machine Learning Systems Engineering',
        'Technical Team Leadership'
      ],
      aspirationalAreas: [
        'Applied Machine Learning at Scale',
        'Cloud-Native Containerized Architectures'
      ],
      preferredLearningDomains: [
        'Docker & Container Orchestration',
        'Advanced AWS Architecture & MLOps'
      ]
    }
  },
  {
    id: 'emp-1042',
    name: 'Elena Vance',
    currentRole: {
      title: 'Staff Distributed Systems Engineer',
      department: 'Core Platform Engineering',
      level: 'L6 (Staff)',
      tenureYears: 4.5,
      summary: 'Leads distributed consensus and high-throughput real-time stream ingestion architecture supporting 80M daily active users.'
    },
    workExperience: [
      {
        company: 'Apex Global Cloud',
        role: 'Staff Platform Engineer',
        duration: '2022 - Present (2.5 yrs)',
        responsibilities: [
          'Architect of multi-region event mesh handling 4.2M events/sec peak load',
          'Lead technical design reviews across 7 platform and data infrastructure teams',
          'Drive zero-downtime migration of legacy monolithic data queues to Apache Kafka and Apache Flink'
        ],
        quantifiedImpact: [
          'Decreased end-to-end event latency from 420ms to 24ms at p99',
          'Reduced compute infrastructure expenditure by $1.8M annually through memory footprint optimization in Rust and Go',
          'Maintained 99.995% service availability across 6 global data center regions during Black Friday surges'
        ]
      },
      {
        company: 'Nexus Real-Time Systems',
        role: 'Senior Backend Engineer',
        duration: '2019 - 2022 (3 yrs)',
        responsibilities: [
          'Designed high-concurrency order-matching engine in Go and C++',
          'Implemented distributed raft consensus protocol for cross-node state replication',
          'Mentored 6 junior and mid-level software engineers through promotional milestones'
        ],
        quantifiedImpact: [
          'Scaled system throughput 8x from 25,000 to 200,000 transactions/second',
          'Eliminated race conditions that previously caused 0.02% transactional reconciliation drifts'
        ]
      }
    ],
    projects: [
      {
        name: 'Project Chronos (Next-Gen Event Mesh)',
        role: 'Chief Architect & Technical Lead',
        technologies: ['Go', 'Rust', 'Apache Kafka', 'Apache Flink', 'Kubernetes', 'gRPC', 'Protobuf'],
        description: 'Designed unified distributed message streaming fabric enabling sub-millisecond asynchronous inter-service communication across hybrid cloud environments.',
        scaleAndComplexity: 'Over 4 million events/sec, multi-tenant partitioning, strict ordered delivery guarantees with zero data loss under network partitions.',
        businessOutcome: 'Standardized messaging across 42 microservices, reducing inter-service timeouts by 94%.'
      },
      {
        name: 'Self-Healing Consensus Node Failover',
        role: 'Initiator & Lead Developer',
        technologies: ['Rust', 'eBPF', 'Prometheus', 'Raft Consensus'],
        description: 'Implemented automated partition detection and instant leader re-election module using kernel-level network telemetry.',
        scaleAndComplexity: 'Automated remediation under split-brain and grey failure network conditions in under 350ms.',
        businessOutcome: 'Prevented 14 potential cascading outages in 2023 with zero manual on-call engineer intervention.'
      }
    ],
    achievements: [
      'Recipient of Enterprise Technical Fellow Excellence Award (Q4 2023) for Project Chronos delivery',
      'Co-inventor on US Patent pending: "Fault-Tolerant High-Throughput Stream Ingestion in Multi-Zone Clusters"',
      'Promoted from Senior to Staff Engineer in 22 months (top 2% fastest engineering promotion band)'
    ],
    certifications: [
      {
        name: 'Confluent Certified Distributed Systems Expert (CCAKE)',
        issuer: 'Confluent',
        year: 2023
      },
      {
        name: 'AWS Certified Solutions Architect - Professional',
        issuer: 'Amazon Web Services',
        year: 2022
      },
      {
        name: 'Certified Kubernetes Administrator (CKA)',
        issuer: 'Cloud Native Computing Foundation',
        year: 2021
      }
    ],
    courses: [
      {
        title: 'Deep Learning Systems & High-Performance LLM Serving',
        provider: 'Stanford Online / DeepLearning.AI',
        completionYear: 2024,
        keyTopics: ['vLLM engine optimization', 'Kernel fusion with Triton', 'PagedAttention memory models', 'GPU cluster topologies']
      },
      {
        title: 'Advanced Distributed Systems Design & Verification (TLA+)',
        provider: 'MIT Professional Education',
        completionYear: 2022,
        keyTopics: ['Formal methods', 'TLA+ specification proofs', 'Liveness and safety verification', 'Byzantine fault tolerance']
      }
    ],
    learningActivities: [
      {
        activity: 'Internal AI Infrastructure Working Group',
        description: 'Co-chairing internal exploratory taskforce evaluating distributed inference runtime topologies for internal 70B parameter enterprise models.'
      },
      {
        activity: 'Open-Source Contribution to vLLM & Flink',
        description: 'Authored 5 upstream pull requests improving batch scheduling efficiency in distributed stream operators.'
      },
      {
        activity: 'Keynote Speaker at QCon / Distributed Systems Summit',
        description: 'Delivered technical presentation on "Mitigating Tail Latency in Asynchronous Multi-Region Raft Clusters" to 800+ attendees.'
      }
    ],
    careerInterests: {
      targetDirections: [
        'AI Infrastructure & Inference Platform Architecture',
        'Large-Scale Distributed Systems Fellowship',
        'Technical Principal Strategy for Core Infrastructure'
      ],
      aspirationalAreas: [
        'High-Performance Computing (HPC) for Foundation Model Training & Serving',
        'Custom Hardware/Accelerator Workload Orchestration'
      ],
      preferredLearningDomains: [
        'CUDA / GPU Kernel Programming',
        'Model Quantization & Distributed Sharding Strategies',
        'Silicon-Level Interconnects (NVLink/InfiniBand)'
      ]
    }
  },
  {
    id: 'emp-2089',
    name: 'Marcus Thorne',
    currentRole: {
      title: 'Principal Product Manager',
      department: 'Global Fintech & Settlement Solutions',
      level: 'L7 (Principal PM)',
      tenureYears: 3.8,
      summary: 'Owns product strategy for enterprise treasury management, cross-border payment orchestration, and ISO 20022 messaging rails processing $14B monthly.'
    },
    workExperience: [
      {
        company: 'Vanguard Payments International',
        role: 'Principal Product Manager, Core Settlement',
        duration: '2021 - Present (3.5 yrs)',
        responsibilities: [
          'Define multi-year vision and roadmap for next-gen cross-border settlement engine across 34 currencies',
          'Direct cross-functional squads comprising 28 engineers, 4 product designers, and regulatory compliance counsels',
          'Interface with banking partners (SWIFT, central bank clearinghouses) to negotiate direct API settlement integrations'
        ],
        quantifiedImpact: [
          'Expanded settlement corridor coverage by 40% across APAC and EMEA, unlocking $18.4M incremental net revenue',
          'Decreased settlement transaction failure rates from 3.8% to 0.4% via intelligent payment routing algorithms',
          'Secured regulatory licensing approval across 3 financial jurisdictions (FCA, MAS, BaFin) without compliance deficiencies'
        ]
      },
      {
        company: 'Starlight Financial Tech',
        role: 'Senior Product Manager, Payment APIs',
        duration: '2018 - 2021 (3 yrs)',
        responsibilities: [
          'Led launch of developer-first merchant payment SDKs and webhooks used by 12,000 corporate clients',
          'Conducted quantitative churn analysis and user research interviews with Enterprise CFOs and Treasury Leads'
        ],
        quantifiedImpact: [
          'Grew gross processed volume from $800M to $3.5B within 24 months',
          'Achieved Net Promoter Score (NPS) increase from +34 to +68 among enterprise tier partners'
        ]
      }
    ],
    projects: [
      {
        name: 'ISO 20022 Global Rail Modernization',
        role: 'Product Executive & Strategic Lead',
        technologies: ['XML/JSON Schema Validation', 'SWIFT MX', 'REST APIs', 'PostgreSQL', 'Kafka', 'Tableau'],
        description: 'Spearheaded enterprise-wide transition to rich structured ISO 20022 financial data formatting ahead of central bank deadlines.',
        scaleAndComplexity: 'Impacted 140 enterprise banking pipelines, zero business interruption during multi-country cutovers.',
        businessOutcome: 'Enabled 100% compliant data transmission and unlocked automated straight-through reconciliation for 98.2% of corporate wires.'
      },
      {
        name: 'Real-Time FX Hedging & Routing Engine',
        role: 'Lead Product Manager',
        technologies: ['Algorithmic Execution', 'Dynamic Spread Pricing', 'Python Models', 'Datadog'],
        description: 'Launched automated FX micro-hedging capability allowing merchants to lock in exchange rates at point-of-sale without market exposure risk.',
        scaleAndComplexity: 'Real-time quotes under 40ms, automated liquidity rebalancing across 8 treasury accounts.',
        businessOutcome: 'Generated $6.2M in high-margin treasury float revenue in first full fiscal year.'
      }
    ],
    achievements: [
      'Global Product Innovation Award (2023) for pioneering sub-second ISO 20022 automated clearing',
      'Author of industry whitepaper: "The Future of Real-Time Cross-Border Liquidity: ISO 20022 and Beyond"',
      'Recognized as Enterprise Mentor of the Year for developing 4 Associate PMs into Senior PM roles'
    ],
    certifications: [
      {
        name: 'Certified Treasury Professional (CTP)',
        issuer: 'Association for Financial Professionals',
        year: 2022
      },
      {
        name: 'Executive Product Leadership Credential',
        issuer: 'Reforge',
        year: 2021
      }
    ],
    courses: [
      {
        title: 'Data-Driven Algorithmic Decisioning & Financial Machine Learning',
        provider: 'Columbia Business School Executive Education',
        completionYear: 2023,
        keyTopics: ['Predictive risk modeling', 'Reinforcement learning in order routing', 'Regulatory compliance for AI models']
      },
      {
        title: 'Central Bank Digital Currencies (CBDC) & Modern Financial Infrastructure',
        provider: 'University of Oxford',
        completionYear: 2024,
        keyTopics: ['Wholesale CBDC models', 'Interoperability protocols', 'Smart legal contracts']
      }
    ],
    learningActivities: [
      {
        activity: 'Executive AI Steering Committee Member',
        description: 'Advising executive leadership on risk and governance frameworks for incorporating LLMs into customer dispute resolutions.'
      },
      {
        activity: 'Fintech Regulatory Forum Panelist',
        description: 'Regular invited contributor to national central bank roundtables on cross-border payments harmonization.'
      }
    ],
    careerInterests: {
      targetDirections: [
        'VP of Product / Head of Global Payment Products',
        'General Manager - Enterprise Fintech & Treasury Platform',
        'Chief Product Officer (CPO) Track'
      ],
      aspirationalAreas: [
        'AI-Autonomous Financial Operations & Treasury Automation',
        'Programmable Digital Assets & Multi-Currency Liquidity Protocols'
      ],
      preferredLearningDomains: [
        'AI Governance & Algorithmic Auditing in Banking',
        'Macroeconomic Liquidity Dynamics',
        'Global M&A Tech Due Diligence'
      ]
    }
  },
  {
    id: 'emp-3310',
    name: 'Devina Nair',
    currentRole: {
      title: 'Senior Site Reliability & Cloud Resilience Lead',
      department: 'Infrastructure Operations & Security',
      level: 'L5 (Senior)',
      tenureYears: 3.0,
      summary: 'Drives multi-cloud resilience engineering, automated chaos testing, and incident response governance for Tier-1 healthcare data pipelines.'
    },
    workExperience: [
      {
        company: 'MedSecure Cloud Systems',
        role: 'Senior SRE & Incident Commander',
        duration: '2022 - Present (2 yrs)',
        responsibilities: [
          'Design and govern automated chaos engineering experiments across AWS and Google Cloud environments',
          'Serve as Principal Incident Commander for high-severity patient portal outages and data synchronizations',
          'Maintain compliance with HIPAA, HITECH, and SOC2 Type II controls across 1,200 Kubernetes nodes'
        ],
        quantifiedImpact: [
          'Reduced Mean Time to Resolution (MTTR) by 58% (from 48 mins to 20 mins) via automated runbooks and anomaly triggers',
          'Eliminated single points of failure across critical EHR (Electronic Health Record) ingestion pipelines',
          'Achieved 100% compliance audit pass rate without single non-conformity across 3 consecutive years'
        ]
      },
      {
        company: 'BioData Solutions',
        role: 'Cloud Infrastructure Engineer',
        duration: '2020 - 2022 (2 yrs)',
        responsibilities: [
          'Provisioned multi-region Terraform infrastructure as code (IaC) modules',
          'Maintained Prometheus, Thanos, and Grafana telemetry stacks tracking 350,000 metrics/sec'
        ],
        quantifiedImpact: [
          'Automated deployment canary rollouts, dropping release incident frequency by 72%',
          'Saved $340K annually through spot instance orchestration and right-sizing workloads'
        ]
      }
    ],
    projects: [
      {
        name: 'Project Aegis (Continuous Chaos Testing)',
        role: 'Creator & Resilience Lead',
        technologies: ['Chaos Mesh', 'Kubernetes', 'Go', 'Prometheus', 'Slack API', 'Terraform'],
        description: 'Built automated continuous chaos testing framework that injects latency, pod failures, and network packet loss during staging and canary cycles.',
        scaleAndComplexity: 'Over 60 weekly simulated failure scenarios across 8 microservice clusters under load test conditions.',
        businessOutcome: 'Discovered and resolved 22 dormant cascading failover bugs before production deployment.'
      },
      {
        name: 'Zero-Trust Service Mesh Migration',
        role: 'Co-Lead SRE',
        technologies: ['Istio', 'mTLS', 'SPIFFE/SPIRE', 'Envoy', 'Vault'],
        description: 'Upgraded inter-service communication to cryptographic mutual TLS with automated short-lived certificate rotation.',
        scaleAndComplexity: 'Enforced zero-trust networking across 240 internal services without adding more than 1.2ms latency.',
        businessOutcome: 'Fulfilled strict healthcare regulatory mandate 4 months ahead of federal deadline.'
      }
    ],
    achievements: [
      'Engineering Resilience Award (2023) for orchestrating zero-downtime recovery during regional AWS datacenter blackout',
      'Certified Master Incident Commander designation (internal peer board)',
      'Organized internal SRE "GameDay" simulations training 90+ engineers in crisis triage'
    ],
    certifications: [
      {
        name: 'Certified Kubernetes Security Specialist (CKS)',
        issuer: 'Linux Foundation / CNCF',
        year: 2023
      },
      {
        name: 'AWS Certified DevOps Engineer - Professional',
        issuer: 'Amazon Web Services',
        year: 2022
      },
      {
        name: 'HashiCorp Certified: Terraform Associate',
        issuer: 'HashiCorp',
        year: 2021
      }
    ],
    courses: [
      {
        title: 'Zero-Trust Architecture & Cloud Threat Modeling',
        provider: 'SANS Institute',
        completionYear: 2023,
        keyTopics: ['Microsegmentation', 'Identity-aware proxies', 'Cloud forensics', 'Threat modeling with STRIDE']
      },
      {
        title: 'FinOps Certified Practitioner & Cloud Cost Architecture',
        provider: 'FinOps Foundation',
        completionYear: 2024,
        keyTopics: ['Unit economics', 'Cost allocation tags', 'Anomaly detection', 'Forecasting compute consumption']
      }
    ],
    learningActivities: [
      {
        activity: 'Open-Source SRE Community Mentor',
        description: 'Volunteers 4 hours monthly mentoring underrepresented engineers transitioning into site reliability and DevOps.'
      },
      {
        activity: 'Internal Post-Mortem Culture Guild Lead',
        description: 'Standardized blameless post-mortem retrospective processes adopted by all 14 engineering departments.'
      }
    ],
    careerInterests: {
      targetDirections: [
        'Staff SRE / Cloud Resilience Architect',
        'Head of Infrastructure Security & Governance',
        'Director of Platform Reliability Engineering'
      ],
      aspirationalAreas: [
        'Autonomous AI-Driven Anomaly Detection & Self-Remediating Infrastructure',
        'FinOps & Multi-Cloud Carbon-Aware Compute Scheduling'
      ],
      preferredLearningDomains: [
        'eBPF-based observability and security profiling',
        'Large-Scale Incident AI Copilots',
        'Distributed Storage Consistency & Disaster Recovery'
      ]
    }
  }
];
