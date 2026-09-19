import {
  InterviewQuestion,
  InterviewSession,
  QuestionType,
  AnswerEvaluation,
} from '../../types/validation';

export interface InterviewAgent {
  generateQuestion(
    session: InterviewSession,
    targetTopic: string,
    targetConcept: string,
    questionType: QuestionType,
    followUpContext?: { previousEvaluation: AnswerEvaluation; reason: string }
  ): Promise<InterviewQuestion>;
}

// Calibrated question bank mapped by (courseId -> conceptName)
interface QuestionTemplate {
  text: string;
  questionType: QuestionType;
  difficulty: 'foundation' | 'intermediate' | 'advanced';
  boundaryJustification: string;
  expectedKeyElements: string[];
  sampleAnswers: {
    strong: string;
    partial: string;
    misconception: string;
  };
}

const QUESTION_BANK: Record<string, Record<string, QuestionTemplate[]>> = {
  'demo-java-fund': {
    'Encapsulation': [
      {
        text: 'Can you explain the concept of encapsulation in Java in your own words? Walk through a concrete example of how you hide internal object state using access modifiers.',
        questionType: 'explain_in_own_words',
        difficulty: 'foundation',
        boundaryJustification: 'Directly covers the Encapsulation concept defined in the Object-Oriented Programming module of Java Fundamentals.',
        expectedKeyElements: [
          'Hiding internal fields using the private modifier',
          'Providing public getter and setter methods to control access',
          'Enforcing invariants/validation inside setters before mutating state',
          'Preventing external classes from directly modifying critical variables',
        ],
        sampleAnswers: {
          strong:
            'Encapsulation is the OOP principle of bundling data and methods within a class while restricting direct access to internal state. In Java, we declare instance variables as private and expose public getter/setter methods. For instance, in a BankAccount class, balance is private; a withdraw() method validates that the requested amount is positive and does not exceed balance before updating it, preserving class invariants.',
          partial:
            'Encapsulation means hiding data by making variables private and creating getters and setters for them so other classes can read or write the data.',
          misconception:
            'Encapsulation is the same as inheritance where a subclass inherits protected fields from a parent class so they cannot be accessed outside the package.',
        },
      },
      {
        text: 'Adaptive Follow-up: You described getters and setters. If a getter returns a direct reference to a mutable internal object (like a Date or ArrayList), how can external code break encapsulation, and how would you protect it?',
        questionType: 'targeted_follow_up',
        difficulty: 'intermediate',
        boundaryJustification: 'Follow-up exploring encapsulation depth and reference protection strictly within Java fundamentals.',
        expectedKeyElements: [
          'External caller can mutate the internal object through the returned reference',
          'Returning defensive copies (e.g., new ArrayList<>(internalList)) or unmodifiable collections',
          'Preventing reference leaks that bypass class validation',
        ],
        sampleAnswers: {
          strong:
            'If a getter returns a reference to an internal mutable collection or object, external code can modify its contents directly without going through our class methods. To defend against this, we should return a defensive copy (e.g. Collections.unmodifiableList(list) or new ArrayList<>(internalList)), so the original state remains encapsulated.',
          partial:
            'If they have the reference they can change it. You can make the getter return a clone or copy so they cannot modify the original.',
          misconception:
            'Making the getter final will prevent external code from modifying the returned list or date.',
        },
      },
    ],
    'Classes & Objects': [
      {
        text: 'What happens in memory when an object is instantiated using the new keyword in Java, and how does a reference variable relate to that instance?',
        questionType: 'conceptual_understanding',
        difficulty: 'foundation',
        boundaryJustification: 'Covers Classes & Objects module in Java Fundamentals.',
        expectedKeyElements: [
          'Object memory allocated on the heap',
          'Constructor executes to initialize instance fields',
          'Reference variable on the stack holds address pointing to heap object',
        ],
        sampleAnswers: {
          strong:
            'When new is called, the JVM allocates memory for the new object on the heap, initializes its fields to default and then constructor values, and returns a reference. The reference variable typically lives on the call stack and holds the memory reference pointing to the object on the heap.',
          partial:
            'The new keyword calls the constructor and creates the object in memory and assigns it to a variable.',
          misconception:
            'The new keyword puts the entire object and its methods directly inside the stack frame.',
        },
      },
    ],
    'Inheritance & Polymorphism': [
      {
        text: 'Consider class Dog extending class Animal, where both implement a makeSound() method. How does Java dynamic method dispatch determine which method to execute at runtime when using Animal a = new Dog()?',
        questionType: 'scenario_based',
        difficulty: 'intermediate',
        boundaryJustification: 'Assesses runtime polymorphism and method overriding within core Java OOP.',
        expectedKeyElements: [
          'Compile-time check verifies method exists on declared reference type (Animal)',
          'Runtime dispatch resolves method on actual object instance in heap (Dog)',
          'Method overriding enables polymorphic behavior without knowing exact concrete subtype in advance',
        ],
        sampleAnswers: {
          strong:
            'At compile-time, the compiler checks that makeSound() exists on the reference type Animal. At runtime, Java uses dynamic method dispatch (virtual method table lookup) on the actual object instance on the heap, which is Dog. Therefore, Dog.makeSound() is invoked. This allows code to work abstractly against Animal while executing specific subclass behavior.',
          partial:
            'It calls Dog because the new object is Dog. Polymorphism overrides the animal method at runtime.',
          misconception:
            'It calls Animal because the variable is declared as Animal, unless you explicitly cast it.',
        },
      },
    ],
    'List Interface & ArrayList': [
      {
        text: 'In the Java Collections Framework, when would you choose an ArrayList over an array, and how does ArrayList manage its underlying storage when adding elements beyond initial capacity?',
        questionType: 'compare_and_contrast',
        difficulty: 'foundation',
        boundaryJustification: 'Collections Framework module covering List and ArrayList.',
        expectedKeyElements: [
          'Arrays are fixed size; ArrayList grows dynamically',
          'Underlying array reallocation with copy (typically 1.5x capacity growth)',
          'Fast random access O(1) by index',
        ],
        sampleAnswers: {
          strong:
            'An ArrayList is chosen when the number of elements is dynamic or unknown at compile time. Internally, ArrayList is backed by a standard Object array. When its capacity is exceeded, it allocates a new larger array (typically 1.5x original capacity) and copies the elements over, providing amortized O(1) add and O(1) index-based access.',
          partial:
            'ArrayList is dynamic while arrays have a fixed size. When it gets full, it automatically grows bigger to fit more items.',
          misconception:
            'ArrayList is a linked list under the hood so elements can be inserted anywhere without any array copying.',
        },
      },
    ],
    'Set Interface & Uniqueness': [
      {
        text: 'How does HashSet determine whether an element is a duplicate, and why is it crucial to properly implement both equals() and hashCode() on objects stored in a Set?',
        questionType: 'debugging_reasoning',
        difficulty: 'intermediate',
        boundaryJustification: 'Collections Framework module covering Set and equality contracts.',
        expectedKeyElements: [
          'hashCode() determines bucket location in hash table',
          'equals() checks exact equality among items with matching hash codes',
          'Contract: if two objects are equal by equals(), they MUST have identical hashCode()',
        ],
        sampleAnswers: {
          strong:
            'HashSet is backed by a HashMap. When adding an element, it first computes the element hashCode() to find the target bucket. If a collision exists, it iterates and calls equals() to verify if the object is already present. If equals() is overridden without hashCode(), equal objects may land in different buckets, violating the Set uniqueness guarantee.',
          partial:
            'HashSet uses hashCode to put it in a bucket and equals to check if it matches. You need both so the hash matches when checking equality.',
          misconception:
            'HashSet only uses equals() to check every element in the collection sequentially.',
        },
      },
    ],
    'Map Interface & Key-Value Pairs': [
      {
        text: 'Explain the relationship between keys and values in a Java HashMap. What occurs internally when two distinct keys yield the exact same hash code?',
        questionType: 'conceptual_understanding',
        difficulty: 'intermediate',
        boundaryJustification: 'Map Interface module in Java Collections Framework.',
        expectedKeyElements: [
          'Unique keys map to values',
          'Hash collision occurs when two keys produce identical bucket indices',
          'Entries are stored in a linked list or balanced tree (Red-Black tree in Java 8+) within that bucket',
          'equals() is used to locate the specific key within the collision bucket',
        ],
        sampleAnswers: {
          strong:
            'In HashMap, keys must be unique while values can be duplicated. When two keys produce identical bucket indices, a hash collision occurs. The entries are chained into that bucket as a linked list (or converted to a red-black tree if bucket size exceeds 8 in Java 8+). During a get() operation, the bucket is found via hash, and equals() is called sequentially on entries in the bucket to find the matching key.',
          partial:
            'A Map has keys and values. If two keys have the same hash code, it is a collision and HashMap puts them in the same bucket linked list.',
          misconception:
            'If two keys have the same hash code, HashMap overwrites the first key with the second one.',
        },
      },
    ],
  },

  'learn-1': {
    'Virtual vs Platform Threads': [
      {
        text: 'Explain the fundamental difference between Java Virtual Threads (Project Loom) and traditional OS Platform Threads. Why do Virtual Threads dramatically increase throughput for I/O-bound enterprise systems?',
        questionType: 'compare_and_contrast',
        difficulty: 'intermediate',
        boundaryJustification: 'Java Modern Concurrency course: Virtual Threads module.',
        expectedKeyElements: [
          'Platform threads are 1:1 mapped to OS threads with high memory (~1MB stack) and kernel context switch overhead',
          'Virtual threads are M:N user-mode threads managed by JVM scheduler on top of carrier threads',
          'When a virtual thread blocks on I/O, JVM unmounts it from the carrier thread so other virtual threads can run',
          'Permits thread-per-request model with millions of concurrent connections',
        ],
        sampleAnswers: {
          strong:
            'Traditional platform threads map 1:1 to OS threads with significant memory footprint (~1MB stack) and kernel context switching costs, limiting scalability to thousands of threads. Virtual threads in Loom are lightweight JVM-managed user-mode threads. When a virtual thread encounters blocking I/O (like network or database calls), the JVM unmounts it from its carrier OS thread, freeing the carrier thread to execute other work. This enables writing clean synchronous thread-per-request code with the throughput of reactive systems.',
          partial:
            'Platform threads use OS resources while virtual threads are lightweight threads created by the JVM that take very little memory so you can create millions of them.',
          misconception:
            'Virtual threads make CPU-intensive computations run 10x faster because the JVM runs them on virtual CPU cores.',
        },
      },
      {
        text: 'Adaptive Follow-up: What is carrier thread pinning in Java Virtual Threads, and why should developers avoid synchronized blocks in code executed by virtual threads?',
        questionType: 'targeted_follow_up',
        difficulty: 'advanced',
        boundaryJustification: 'Virtual threads module: carrier thread pinning and ReentrantLock replacement.',
        expectedKeyElements: [
          'Pinning occurs when a virtual thread cannot be unmounted from its underlying carrier thread when blocked',
          'Causes: executing inside a synchronized block/method or native JNI call',
          'Consequence: carrier thread is blocked from servicing other virtual threads',
          'Fix: replace synchronized blocks with java.util.concurrent.locks.ReentrantLock',
        ],
        sampleAnswers: {
          strong:
            'Pinning happens when a virtual thread cannot be unmounted from its carrier thread upon encountering a blocking operation. This occurs when executing inside a synchronized block or holding a monitor, or during native JNI calls. When pinned, the underlying carrier OS thread remains blocked, which can starve the carrier pool. The recommended solution is replacing synchronized blocks with ReentrantLock.',
          partial:
            'Pinning is when a thread gets stuck on the carrier thread because of synchronized blocks, so other threads cannot use that carrier.',
          misconception:
            'Pinning is a feature that binds a virtual thread to a specific CPU core for maximum performance.',
        },
      },
    ],
    'Carrier Thread Pinning': [
      {
        text: 'Explain carrier thread pinning in Project Loom. Under what conditions does it occur, and how do you diagnose or mitigate it?',
        questionType: 'debugging_reasoning',
        difficulty: 'advanced',
        boundaryJustification: 'Virtual threads concurrency course module.',
        expectedKeyElements: [
          'Synchronized keyword binds virtual thread to carrier frame',
          'Mitigated by ReentrantLock',
          'JVM system property jdk.tracePinnedThreads can diagnose pinning in logs',
        ],
        sampleAnswers: {
          strong:
            'Carrier thread pinning occurs when a virtual thread runs blocking code while holding an object monitor (synchronized block) or inside native code. As a result, the JVM cannot unmount it from the OS carrier thread, reducing worker thread availability. We diagnose it with -Djdk.tracePinnedThreads=full and mitigate it by refactoring synchronized blocks to ReentrantLock.',
          partial:
            'It happens when using synchronized. You replace synchronized with ReentrantLock to prevent it.',
          misconception:
            'Pinning only happens when memory runs out in the JVM heap.',
        },
      },
    ],
    'Pipeline Chaining & Combining': [
      {
        text: 'Walk through how CompletableFuture allows non-blocking asynchronous pipeline chaining. What is the key semantic difference between thenApply() and thenCompose()?',
        questionType: 'conceptual_understanding',
        difficulty: 'intermediate',
        boundaryJustification: 'CompletableFuture & Async Primitives course module.',
        expectedKeyElements: [
          'thenApply transforms result synchronously with Function<T, R> returning CompletableFuture<R>',
          'thenCompose is flatMap: takes Function<T, CompletableFuture<R>> to prevent nested CompletableFuture<CompletableFuture<R>>',
          'Pipelines execute asynchronously without blocking worker threads with .get()',
        ],
        sampleAnswers: {
          strong:
            'CompletableFuture enables building non-blocking reactive chains where callbacks trigger upon task completion. thenApply is used for synchronous transformations of the result, mapping T to R (analogous to map). In contrast, thenCompose is like flatMap: when the transformation itself returns another CompletableFuture, thenCompose unwraps it, preventing nested CompletableFuture<CompletableFuture<R>> and cleanly chaining dependent async steps.',
          partial:
            'thenApply maps the result to another value, while thenCompose chains another future together so you do not have nested futures.',
          misconception:
            'thenApply runs asynchronously on a new thread while thenCompose runs synchronously on the main thread.',
        },
      },
    ],
    'Volatile & Happens-Before': [
      {
        text: 'In the Java Memory Model, what visibility and ordering guarantees does the volatile keyword provide? Why is declaring a volatile int counter insufficient for a thread-safe counter.increment() operation?',
        questionType: 'debugging_reasoning',
        difficulty: 'advanced',
        boundaryJustification: 'Memory Model & Thread Safety module.',
        expectedKeyElements: [
          'volatile ensures writes are immediately visible to all threads (memory barrier)',
          'volatile establishes happens-before relationship, preventing instruction reordering across read/write',
          'increment (counter++) is not atomic: involves read, modify, write',
          'Race condition: two threads can read the same value before writing back, causing lost updates; needs AtomicInteger or lock',
        ],
        sampleAnswers: {
          strong:
            'Under the JMM, volatile provides memory visibility and ordering guarantees: every read of a volatile variable reads from main memory, and writes are immediately flushed, with hardware memory barriers preventing instruction reordering. However, counter++ is a composite operation consisting of three distinct steps: read, increment, write. If two threads execute this concurrently, both can read the same stale value and overwrite each other, causing lost updates. Atomicity requires atomic CAS operations like AtomicInteger or explicit locks.',
          partial:
            'volatile guarantees threads see the updated value right away. But counter++ is three steps (read, add, write), so two threads can write at the same time and lose an increment.',
          misconception:
            'volatile makes any method or operation on that variable completely atomic and thread-safe without locks.',
        },
      },
    ],
  },

  'learn-2': {
    'Cost Function & Gradient Descent': [
      {
        text: 'Explain the role of the Cost Function and Gradient Descent in training a linear regression model. What happens if the learning rate alpha is chosen too large or too small?',
        questionType: 'conceptual_understanding',
        difficulty: 'foundation',
        boundaryJustification: 'Practical Machine Learning Fundamentals: Supervised Learning module.',
        expectedKeyElements: [
          'Cost function (e.g. Mean Squared Error) quantifies discrepancy between model predictions and true targets',
          'Gradient descent iteratively calculates partial derivatives of the cost function with respect to weights',
          'Weights update in the opposite direction of the gradient: w = w - alpha * gradient',
          'Too small learning rate: very slow convergence; too large: overshoot and diverge',
        ],
        sampleAnswers: {
          strong:
            'The cost function (typically MSE) measures total prediction error across training examples. Gradient descent minimizes this cost by computing partial derivatives with respect to each model parameter (weights and bias) to find the direction of steepest descent. Parameters are updated iteratively by subtracting the gradient scaled by the learning rate alpha. If alpha is too small, convergence is agonizingly slow. If alpha is too large, the algorithm can overshoot the minimum and diverge.',
          partial:
            'The cost function measures how wrong the model is, and gradient descent updates the weights to minimize that cost using learning rate. If learning rate is too big it overshoots; if too small it takes too long.',
          misconception:
            'Gradient descent directly sets the cost function to zero in one single mathematical formula.',
        },
      },
    ],
    'Tree Splitting & Impurity': [
      {
        text: 'How does a Decision Tree decide where to split a feature at a node? Explain the concept of Gini Impurity or Information Gain/Entropy.',
        questionType: 'conceptual_understanding',
        difficulty: 'intermediate',
        boundaryJustification: 'Decision Trees module in Practical Machine Learning course.',
        expectedKeyElements: [
          'Recursive binary splitting evaluating all candidate feature thresholds',
          'Gini Impurity measures probability of misclassifying a randomly chosen element from the split',
          'Split is chosen that maximizes the reduction in impurity (impurity decrease / information gain)',
        ],
        sampleAnswers: {
          strong:
            'A decision tree evaluates candidate split thresholds across all features to find the split that maximizes impurity reduction. Gini Impurity measures how mixed the classes are at a node (0 means completely pure). The algorithm computes the weighted impurity of the left and right child subsets; the feature and split point yielding the lowest weighted impurity (highest information gain) is selected.',
          partial:
            'It checks features and splits at the threshold with lowest Gini impurity where the data is divided into the cleanest groups.',
          misconception:
            'Decision trees split randomly until every single leaf node contains exactly one sample.',
        },
      },
    ],
    'Random Forest Bagging & Feature Subsampling': [
      {
        text: 'Why does a Random Forest generalize better to unseen test data than a single deep decision tree? Explain the roles of bagging (bootstrap aggregating) and random feature subsampling.',
        questionType: 'compare_and_contrast',
        difficulty: 'intermediate',
        boundaryJustification: 'Decision Trees & Ensembles module.',
        expectedKeyElements: [
          'Single deep trees suffer from high variance and overfit training noise',
          'Bagging: each tree trained on a random bootstrap sample with replacement, reducing variance upon averaging',
          'Feature subsampling: at each split, only a random subset of features is evaluated, decorrelating the trees',
        ],
        sampleAnswers: {
          strong:
            'A single deep tree has high variance and easily overfits noise in training data. Random Forest solves this by combining two techniques: first, bootstrap aggregating (bagging), where each tree is trained on a distinct random sample with replacement, and predictions are averaged (or voted), reducing overall variance. Second, feature subsampling: at every split, only a random subset of m features (typically sqrt(p)) is considered. This prevents one dominant feature from appearing at the root of every tree, decorrelating the ensemble and improving generalization.',
          partial:
            'Random forest trains multiple trees on bootstrap data and averages them. It also chooses random features so the trees do not all look the same, which stops overfitting.',
          misconception:
            'Random Forest increases model variance because having 100 trees introduces 100x more variance than one tree.',
        },
      },
    ],
    'Overfitting & Bias-Variance Tradeoff': [
      {
        text: 'How do you detect whether a trained machine learning model suffers from high bias (underfitting) versus high variance (overfitting) using training and validation error curves?',
        questionType: 'debugging_reasoning',
        difficulty: 'foundation',
        boundaryJustification: 'Model Evaluation & Overfitting Prevention module.',
        expectedKeyElements: [
          'High bias: both training error and validation error are high, plateauing well above acceptable threshold',
          'High variance: training error is very low, but validation/test error is significantly higher (large generalization gap)',
          'High bias remedy: increase model complexity, add features; High variance remedy: add training data, regularization, decrease complexity',
        ],
        sampleAnswers: {
          strong:
            'By observing training and validation error curves: High bias (underfitting) is diagnosed when both training error and validation error are high and close together, indicating the model lacks capacity to capture underlying patterns. High variance (overfitting) is diagnosed when training error is low, but validation error is significantly higher, showing a wide generalization gap where the model memorized training noise. Regularization or more data resolves high variance, while adding features or model complexity resolves high bias.',
          partial:
            'High bias means both train and test error are bad. High variance means training error is low but test error is high because it overfit.',
          misconception:
            'High variance means the model works well on all datasets with high accuracy variance.',
        },
      },
    ],
  },
};

export class MockInterviewAgent implements InterviewAgent {
  async generateQuestion(
    session: InterviewSession,
    targetTopic: string,
    targetConcept: string,
    questionType: QuestionType,
    followUpContext?: { previousEvaluation: AnswerEvaluation; reason: string }
  ): Promise<InterviewQuestion> {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const questionNumber = session.questionsAsked.length + 1;
    const courseId = session.courseKnowledge.courseId;

    // Check pre-calibrated bank for this course and concept
    const courseBank = QUESTION_BANK[courseId];
    if (courseBank) {
      // Find matching concept or fallback concept in this topic
      let conceptTemplates = courseBank[targetConcept];

      if (!conceptTemplates) {
        // Try loose matching
        const matchingKey = Object.keys(courseBank).find(
          (k) =>
            k.toLowerCase().includes(targetConcept.toLowerCase()) ||
            targetConcept.toLowerCase().includes(k.toLowerCase())
        );
        if (matchingKey) conceptTemplates = courseBank[matchingKey];
      }

      if (conceptTemplates && conceptTemplates.length > 0) {
        // If follow-up requested and we have a follow-up template
        let template: QuestionTemplate;
        if (followUpContext && conceptTemplates.length > 1) {
          template = conceptTemplates[1]; // Follow-up template
        } else {
          template = conceptTemplates[0];
        }

        return {
          id: `q-${questionNumber}-${Date.now()}`,
          questionNumber,
          text: template.text,
          topicId: targetTopic.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          topicName: targetTopic,
          conceptId: targetConcept.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          conceptName: targetConcept,
          questionType: template.questionType,
          difficulty: template.difficulty,
          boundaryJustification: template.boundaryJustification,
          expectedKeyElements: template.expectedKeyElements,
          isFollowUp: Boolean(followUpContext),
          followUpReason: followUpContext?.reason,
          sampleAnswers: template.sampleAnswers,
        };
      }
    }

    // Dynamic grounded fallback question for custom courses or concepts
    const isFollowUp = Boolean(followUpContext);
    let questionText = '';
    if (isFollowUp) {
      questionText = `Adaptive Follow-up: In your previous response regarding [${targetConcept}], you outlined the initial concept. Could you dive deeper into how [${targetConcept}] behaves under edge cases or constraints within the [${targetTopic}] syllabus?`;
    } else {
      questionText = `Explain the core principles of [${targetConcept}] within the context of [${targetTopic}]. How does it operate in practice, and what are the essential trade-offs to keep in mind?`;
    }

    return {
      id: `q-${questionNumber}-${Date.now()}`,
      questionNumber,
      text: questionText,
      topicId: targetTopic.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      topicName: targetTopic,
      conceptId: targetConcept.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      conceptName: targetConcept,
      questionType: isFollowUp ? 'targeted_follow_up' : questionType,
      difficulty: session.config.preferredDifficulty === 'challenging' ? 'intermediate' : 'foundation',
      boundaryJustification: `Grounded in ${targetTopic} -> ${targetConcept} from ${session.courseKnowledge.courseName} syllabus.`,
      expectedKeyElements: [
        `Accurate definition of ${targetConcept}`,
        `Practical operational mechanisms within ${targetTopic}`,
        `Demonstrated awareness of core constraints and scope`,
      ],
      isFollowUp,
      followUpReason: followUpContext?.reason,
      sampleAnswers: {
        strong: `${targetConcept} is a fundamental component of ${targetTopic}. It provides structured guarantees by enforcing clear boundaries and managing operational state effectively without relying on external non-syllabus tools.`,
        partial: `${targetConcept} is used in ${targetTopic} to handle basic tasks and organize components.`,
        misconception: `${targetConcept} handles everything automatically without needing any explicit class structure or parameter configuration.`,
      },
    };
  }
}

export const defaultInterviewAgent: InterviewAgent = new MockInterviewAgent();
