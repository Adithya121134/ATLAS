import { LearningEntry } from '../../types/employee';
import { CourseKnowledgeGraph, CourseTopic } from '../../types/validation';

export interface CourseAnalyzer {
  analyzeCourse(course: LearningEntry): Promise<CourseKnowledgeGraph>;
}

export const PREDEFINED_COURSE_KNOWLEDGES: Record<string, CourseKnowledgeGraph> = {
  // Demo Course 1: Java Fundamentals
  'demo-java-fund': {
    courseId: 'demo-java-fund',
    courseName: 'Java Fundamentals',
    provider: 'Oracle University / Enterprise Academy',
    isDemoCourse: true,
    description:
      'Foundational core Java programming covering object-oriented architecture, data encapsulation, class hierarchies, and key collection structures.',
    topics: [
      {
        id: 'oop',
        name: 'Object-Oriented Programming',
        description:
          'Core pillars of object orientation in Java including classes, state representation, encapsulation, and inheritance.',
        difficulty: 'foundation',
        concepts: [
          {
            id: 'classes-objects',
            name: 'Classes & Objects',
            description: 'Class blueprints, object instantiation with new, reference variables, and heap allocation.',
            difficulty: 'foundation',
            keyTerms: ['class', 'object', 'instance', 'constructor', 'new keyword'],
            isInterviewable: true,
          },
          {
            id: 'encapsulation',
            name: 'Encapsulation',
            description: 'Bundling data and methods that manipulate that data, hiding internal state via access control.',
            difficulty: 'foundation',
            keyTerms: ['private fields', 'getters/setters', 'data hiding', 'access modifiers', 'invariants'],
            isInterviewable: true,
          },
          {
            id: 'inheritance',
            name: 'Inheritance & Polymorphism',
            description: 'Class extension with extends keyword, method overriding, super calls, and dynamic method dispatch.',
            difficulty: 'intermediate',
            keyTerms: ['extends', 'override', 'polymorphism', 'super', 'subclass', 'base class'],
            isInterviewable: true,
          },
        ],
      },
      {
        id: 'collections',
        name: 'Collections Framework',
        description: 'Java utility data structures for storing, organizing, and accessing grouped objects in memory.',
        difficulty: 'intermediate',
        concepts: [
          {
            id: 'list-interface',
            name: 'List Interface & ArrayList',
            description: 'Ordered indexed collections, random access performance, and array-backed resizing.',
            difficulty: 'foundation',
            keyTerms: ['List', 'ArrayList', 'index-based', 'LinkedList', 'order preservation'],
            isInterviewable: true,
          },
          {
            id: 'set-interface',
            name: 'Set Interface & Uniqueness',
            description: 'Collections containing no duplicate elements and backed by hash codes.',
            difficulty: 'intermediate',
            keyTerms: ['Set', 'HashSet', 'uniqueness', 'duplicates', 'hashCode'],
            isInterviewable: true,
          },
          {
            id: 'map-interface',
            name: 'Map Interface & Key-Value Pairs',
            description: 'Key-to-value associations, hash buckets, collision resolution basics, and uniqueness of keys.',
            difficulty: 'intermediate',
            keyTerms: ['Map', 'HashMap', 'key-value', 'buckets', 'keySet', 'entrySet'],
            isInterviewable: true,
          },
        ],
      },
    ],
    allowedTopics: ['Object-Oriented Programming', 'Collections Framework'],
    allowedConcepts: [
      'Classes & Objects',
      'Encapsulation',
      'Inheritance & Polymorphism',
      'List Interface & ArrayList',
      'Set Interface & Uniqueness',
      'Map Interface & Key-Value Pairs',
    ],
    excludedTopics: [
      'Spring Boot / Spring Framework',
      'Hibernate / JPA / Database ORMs',
      'JVM Bytecode & Garbage Collection Internals',
      'Java Virtual Threads (Project Loom)',
      'Distributed Microservices Architecture',
      'Docker & Container Orchestration',
    ],
    strictBoundaryStatement:
      'This interview is strictly restricted to Java language fundamentals (OOP and basic collections). Questions regarding enterprise frameworks (Spring, Hibernate), JVM native internals, or cloud containerization are forbidden.',
    estimatedCoverage: '6 Core Concepts across 2 Foundational Topics',
  },

  // Standard Course Knowledge Graph: Java Modern Concurrency
  'learn-1': {
    courseId: 'learn-1',
    courseName: 'Java Modern Concurrency & Enterprise Systems',
    provider: 'Coursera / Oracle Partner Academy',
    isDemoCourse: false,
    description:
      'Advanced concurrent programming in modern Java, emphasizing Virtual Threads (Project Loom), asynchronous CompletableFuture pipelines, and memory model invariants.',
    topics: [
      {
        id: 'virtual-threads',
        name: 'Java Virtual Threads (Project Loom)',
        description: 'Lightweight user-mode threads scheduled by the JVM over carrier platform threads.',
        difficulty: 'intermediate',
        concepts: [
          {
            id: 'virtual-vs-platform',
            name: 'Virtual vs Platform Threads',
            description: 'Differences between OS-managed threads and JVM-managed lightweight virtual threads for blocking I/O.',
            difficulty: 'intermediate',
            keyTerms: ['virtual threads', 'carrier threads', 'unmounting', 'blocking I/O', 'thread-per-request'],
            isInterviewable: true,
          },
          {
            id: 'pinning-avoidance',
            name: 'Carrier Thread Pinning',
            description: 'Why synchronized blocks or native code can pin virtual threads and how to replace them with ReentrantLock.',
            difficulty: 'advanced',
            keyTerms: ['pinning', 'synchronized block', 'ReentrantLock', 'monitors'],
            isInterviewable: true,
          },
        ],
      },
      {
        id: 'completable-future',
        name: 'CompletableFuture & Async Primitives',
        description: 'Composing non-blocking asynchronous workflows and functional pipeline processing.',
        difficulty: 'intermediate',
        concepts: [
          {
            id: 'chaining-combining',
            name: 'Pipeline Chaining & Combining',
            description: 'thenApply, thenCompose, and thenCombine mechanics for chaining asynchronous tasks without blocking.',
            difficulty: 'intermediate',
            keyTerms: ['thenApply', 'thenCompose', 'thenCombine', 'join', 'exceptionally'],
            isInterviewable: true,
          },
          {
            id: 'thread-pools-executors',
            name: 'Custom ThreadPools & ForkJoinPool',
            description: 'Configuring custom executors versus default common ForkJoinPool for compute vs I/O tasks.',
            difficulty: 'advanced',
            keyTerms: ['ForkJoinPool', 'commonPool', 'ExecutorService', 'thread allocation'],
            isInterviewable: true,
          },
        ],
      },
      {
        id: 'memory-model',
        name: 'Memory Model & Thread Safety',
        description: 'Visibility, ordering, and synchronization guarantees defined by the Java Memory Model (JMM).',
        difficulty: 'advanced',
        concepts: [
          {
            id: 'volatile-happens-before',
            name: 'Volatile & Happens-Before',
            description: 'Memory visibility barriers, instruction reordering prevention, and volatile read/write semantics.',
            difficulty: 'advanced',
            keyTerms: ['volatile', 'happens-before', 'memory barrier', 'cache visibility'],
            isInterviewable: true,
          },
          {
            id: 'atomic-variables',
            name: 'Atomic Variables & CAS',
            description: 'Lock-free concurrency using Compare-And-Swap primitives (AtomicInteger, AtomicReference).',
            difficulty: 'intermediate',
            keyTerms: ['AtomicInteger', 'CAS', 'compare-and-swap', 'lock-free'],
            isInterviewable: true,
          },
        ],
      },
    ],
    allowedTopics: [
      'Java Virtual Threads (Project Loom)',
      'CompletableFuture & Async Primitives',
      'Memory Model & Thread Safety',
    ],
    allowedConcepts: [
      'Virtual vs Platform Threads',
      'Carrier Thread Pinning',
      'Pipeline Chaining & Combining',
      'Custom ThreadPools & ForkJoinPool',
      'Volatile & Happens-Before',
      'Atomic Variables & CAS',
    ],
    excludedTopics: [
      'Spring Boot Web MVC controllers or security filters',
      'JPA / Hibernate SQL relational mappings',
      'Kafka distributed brokers and partition rebalancing',
      'Kubernetes pod networking and ingress',
    ],
    strictBoundaryStatement:
      'This interview is restricted exclusively to Java concurrency primitives, Virtual Threads, CompletableFuture, and the Java Memory Model. Enterprise application framework setups or distributed infrastructure tools are strictly outside scope.',
    estimatedCoverage: '6 Advanced Concurrency Concepts across 3 Specialized Modules',
  },

  // Standard Course Knowledge Graph: Practical Machine Learning
  'learn-2': {
    courseId: 'learn-2',
    courseName: 'Practical Machine Learning Fundamentals',
    provider: 'DeepLearning.AI',
    isDemoCourse: false,
    description:
      'Fundamental machine learning algorithms, model training mechanics, tree-based ensemble methods, and generalization evaluation.',
    topics: [
      {
        id: 'supervised-regression',
        name: 'Supervised Learning & Regression',
        description: 'Predicting continuous numerical outcomes using cost functions and gradient optimization.',
        difficulty: 'foundation',
        concepts: [
          {
            id: 'cost-function-gradient',
            name: 'Cost Function & Gradient Descent',
            description: 'Mean Squared Error minimization through iterative weight updates guided by gradients.',
            difficulty: 'foundation',
            keyTerms: ['MSE', 'cost function', 'gradient descent', 'learning rate', 'weights'],
            isInterviewable: true,
          },
          {
            id: 'feature-scaling',
            name: 'Feature Scaling & Normalization',
            description: 'Why standardizing or normalizing features prevents gradient descent oscillation and accelerates convergence.',
            difficulty: 'foundation',
            keyTerms: ['standardization', 'normalization', 'scaling', 'convergence'],
            isInterviewable: true,
          },
        ],
      },
      {
        id: 'decision-trees-ensembles',
        name: 'Decision Trees & Random Forests',
        description: 'Non-linear tree classification, splitting heuristics, and ensemble aggregation through bagging.',
        difficulty: 'intermediate',
        concepts: [
          {
            id: 'tree-splitting',
            name: 'Tree Splitting & Impurity',
            description: 'Recursive binary splitting based on Gini Impurity or Information Gain/Entropy.',
            difficulty: 'intermediate',
            keyTerms: ['Gini impurity', 'information gain', 'entropy', 'decision node', 'split threshold'],
            isInterviewable: true,
          },
          {
            id: 'random-forest-bagging',
            name: 'Random Forest Bagging & Feature Subsampling',
            description: 'Ensemble variance reduction via bootstrap aggregating and random feature subsets at each split.',
            difficulty: 'intermediate',
            keyTerms: ['bagging', 'bootstrap', 'variance reduction', 'feature subset', 'ensemble'],
            isInterviewable: true,
          },
        ],
      },
      {
        id: 'model-evaluation',
        name: 'Model Evaluation & Overfitting Prevention',
        description: 'Diagnosing model generalization errors, bias-variance tradeoff, and regularization.',
        difficulty: 'intermediate',
        concepts: [
          {
            id: 'overfitting-bias-variance',
            name: 'Overfitting & Bias-Variance Tradeoff',
            description: 'High variance versus high bias diagnosis on training versus test datasets.',
            difficulty: 'foundation',
            keyTerms: ['overfitting', 'high variance', 'high bias', 'underfitting', 'generalization'],
            isInterviewable: true,
          },
          {
            id: 'cross-validation-regularization',
            name: 'Cross-Validation & Regularization (L1/L2)',
            description: 'K-fold validation and parameter penalization (Ridge/Lasso) to constrain model complexity.',
            difficulty: 'intermediate',
            keyTerms: ['k-fold cross validation', 'L1 Lasso', 'L2 Ridge', 'penalty', 'regularization'],
            isInterviewable: true,
          },
        ],
      },
    ],
    allowedTopics: [
      'Supervised Learning & Regression',
      'Decision Trees & Random Forests',
      'Model Evaluation & Overfitting Prevention',
    ],
    allowedConcepts: [
      'Cost Function & Gradient Descent',
      'Feature Scaling & Normalization',
      'Tree Splitting & Impurity',
      'Random Forest Bagging & Feature Subsampling',
      'Overfitting & Bias-Variance Tradeoff',
      'Cross-Validation & Regularization (L1/L2)',
    ],
    excludedTopics: [
      'Deep Learning Transformers & Attention Heads',
      'Convolutional Neural Networks (CNNs) & Image Kernels',
      'Large Language Models (LLMs) & RAG Vector Pipelines',
      'Reinforcement Learning (Q-learning, Actor-Critic)',
      'Production ML Kubernetes Deployment (KFServing, Triton)',
    ],
    strictBoundaryStatement:
      'This interview evaluates core classical machine learning (regression, decision trees, evaluation metrics). Deep neural networks, transformers, generative AI, or specialized vision architectures are strictly excluded.',
    estimatedCoverage: '6 Foundational ML Concepts across 3 Mathematical Modules',
  },
};

export class MockCourseAnalyzer implements CourseAnalyzer {
  async analyzeCourse(course: LearningEntry): Promise<CourseKnowledgeGraph> {
    // Artificial slight async delay to represent agentic parsing
    await new Promise((resolve) => setTimeout(resolve, 250));

    // Check predefined knowledge graph first
    if (PREDEFINED_COURSE_KNOWLEDGES[course.id]) {
      return PREDEFINED_COURSE_KNOWLEDGES[course.id];
    }

    // Dynamic generation for user-added course
    const generatedTopics: CourseTopic[] = course.topicsCovered.map((topicStr, idx) => {
      const topicId = `topic-${idx + 1}`;
      return {
        id: topicId,
        name: topicStr,
        description: `Grounded concept module covering ${topicStr} as specified in course completion records.`,
        difficulty: idx === 0 ? 'foundation' : 'intermediate',
        concepts: [
          {
            id: `${topicId}-concept-1`,
            name: `${topicStr}: Core Principles`,
            description: `Theoretical understanding and architectural definition of ${topicStr}.`,
            difficulty: 'foundation',
            keyTerms: [topicStr.toLowerCase(), 'definition', 'core principle'],
            isInterviewable: true,
          },
          {
            id: `${topicId}-concept-2`,
            name: `${topicStr}: Practical Application`,
            description: `Application and operational tradeoffs of ${topicStr} within the course scope.`,
            difficulty: 'intermediate',
            keyTerms: [topicStr.toLowerCase(), 'tradeoffs', 'application', 'implementation'],
            isInterviewable: true,
          },
        ],
      };
    });

    const allowedConcepts = generatedTopics.flatMap((t) => t.concepts.map((c) => c.name));

    return {
      courseId: course.id,
      courseName: course.courseName,
      provider: course.provider,
      isDemoCourse: false,
      description: `Course knowledge boundary constructed from employee learning record: ${course.courseName}.`,
      topics: generatedTopics,
      allowedTopics: course.topicsCovered,
      allowedConcepts,
      excludedTopics: [
        'Unrelated external frameworks and proprietary tools',
        'Advanced system design outside covered syllabus',
        'General software engineering topics not declared in learning record',
      ],
      strictBoundaryStatement: `Assessment is confined strictly to: ${course.topicsCovered.join(', ')}. No external technologies outside this syllabus will be evaluated.`,
      estimatedCoverage: `${allowedConcepts.length} Interviewable Concepts across ${generatedTopics.length} Topics`,
    };
  }
}

export const defaultCourseAnalyzer: CourseAnalyzer = new MockCourseAnalyzer();
