import { syllabusByCourse } from "@/lib/dashboard-data";
export { syllabusByCourse };

export type Difficulty = "Easy" | "Med" | "Hard";

export interface PracticeTopic {
  id: string;
  topic: string;
  problemCount: number;
  difficulty: Difficulty;
  term: "mid" | "final";
}

export interface PracticeProblem {
  id: string;
  topicId: string;
  question: string;
  answer: string;
  difficulty: Difficulty;
  term: "mid" | "final";
  questionImage?: string;
  answerImage?: string;
}

const DIFFS: Difficulty[] = ["Easy", "Med", "Hard"];

export const TOPIC_DIFFICULTY_DATABASE: Record<string, Difficulty> = {};

export function saveTopicDifficultyToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem("disciplan:topic-difficulty:db", JSON.stringify(TOPIC_DIFFICULTY_DATABASE));
  }
}

function buildTopics(topics: string[], courseCode: string): PracticeTopic[] {
  return topics.map((t, i) => {
    const key = t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const diffKey = `${courseCode}:${t}`;
    return {
      id: `${i}-${key}`,
      topic: t,
      problemCount: PROBLEMS_DATABASE[key]?.length || 0,
      difficulty: TOPIC_DIFFICULTY_DATABASE[diffKey] || DIFFS[(i + t.length) % 3],
      term: i < Math.ceil(topics.length / 2) ? "mid" : "final",
    };
  });
}

export function practiceTopicsFor(code: string): PracticeTopic[] {
  const topics = syllabusByCourse[code] ?? [];
  return buildTopics(topics, code);
}

// Mock database of practice problems for common topics
const PROBLEMS_DATABASE: Record<string, Array<{ question: string; answer: string; difficulty: Difficulty }>> = {
  "classes-objects": [
    {
      question: "What is the difference between a class and an object in OOP?",
      answer: "A Class is a blueprint or template that defines the structure and behavior (variables and methods) of a type. An Object is an instance of a class that occupies memory and contains actual values.",
      difficulty: "Easy"
    },
    {
      question: "What is a default constructor and when is it created in Java?",
      answer: "A default constructor is a no-argument constructor automatically provided by the Java compiler if no explicit constructors are defined in the class. It initializes instance variables to their default values (e.g. 0, null).",
      difficulty: "Easy"
    },
    {
      question: "How do you implement encapsulation in a Java class?",
      answer: "By declaring instance variables as private and providing public getter and setter methods to access and modify them. This controls how the data is read or written and protects it from direct modification.",
      difficulty: "Med"
    },
    {
      question: "What is the purpose of the 'this' keyword in Java?",
      answer: "The 'this' keyword is a reference to the current object instance. It is commonly used to resolve ambiguity between instance variables and parameters with identical names, or to pass the current object as an argument.",
      difficulty: "Med"
    }
  ],
  "inheritance": [
    {
      question: "Explain the concept of inheritance and why it is useful.",
      answer: "Inheritance is a mechanism where a child class acquires the fields and methods of a parent class (IS-A relationship). It promotes code reusability, simplifies maintenance, and enables polymorphism.",
      difficulty: "Easy"
    },
    {
      question: "What is the difference between Single and Multilevel inheritance?",
      answer: "Single inheritance involves one class inheriting from a single parent class (A -> B). Multilevel inheritance involves a class inheriting from a child class, creating a chain (A -> B -> C).",
      difficulty: "Easy"
    },
    {
      question: "Why doesn't Java support multiple inheritance of classes, and how does it solve this?",
      answer: "To avoid the Diamond Problem (ambiguity when two parent classes implement the same method). Java solves this by allowing a class to inherit from only one parent class, but implement multiple Interfaces.",
      difficulty: "Hard"
    },
    {
      question: "What is the role of the 'super' keyword in inheritance?",
      answer: "The 'super' keyword refers to the immediate parent class. It can be used to call the parent class's constructor (super()), invoke overridden parent methods (super.methodName()), or access parent variables.",
      difficulty: "Med"
    }
  ],
  "polymorphism": [
    {
      question: "What is Method Overloading and is it resolved at compile-time or runtime?",
      answer: "Method Overloading is declaring multiple methods in the same class with the same name but different signatures (parameter types or counts). It is resolved at compile-time (static binding).",
      difficulty: "Easy"
    },
    {
      question: "What is Method Overriding and is it resolved at compile-time or runtime?",
      answer: "Method Overriding is defining a method in a child class that has the exact same name, return type, and signatures as a method in its parent class. It is resolved at runtime (dynamic binding).",
      difficulty: "Med"
    },
    {
      question: "What is dynamic method dispatch (Upcasting) in Java polymorphism?",
      answer: "It is the mechanism by which a call to an overridden method is resolved at runtime rather than compile-time. An example is: 'Animal myDog = new Dog(); myDog.makeSound()'. Java calls Dog's method.",
      difficulty: "Hard"
    },
    {
      question: "Can we override static or private methods in Java? Explain.",
      answer: "No. Static methods are bound to the class at compile-time (method hiding, not overriding). Private methods are not visible to subclass definitions and are implicitly final, so they cannot be overridden.",
      difficulty: "Hard"
    }
  ],
  "interfaces": [
    {
      question: "What is an Interface and how does it differ from an Abstract Class?",
      answer: "An interface defines a contract. In Java, classes implement interfaces. Abstract classes can have state (instance variables) and constructors, whereas interfaces cannot (only public static final constants). Classes can implement multiple interfaces but extend only one class.",
      difficulty: "Easy"
    },
    {
      question: "Can interfaces have concrete method implementations in modern Java?",
      answer: "Yes, since Java 8, interfaces can define default concrete methods (using the 'default' keyword) and static methods. Since Java 9, private methods are also supported inside interfaces.",
      difficulty: "Med"
    },
    {
      question: "What is a functional interface and what are they used for?",
      answer: "A functional interface is an interface that contains exactly one abstract method (e.g. Runnable, Comparable). They are used as target types for lambda expressions and method references in Java.",
      difficulty: "Hard"
    },
    {
      question: "How do you resolve conflict if a class implements two interfaces that contain default methods with identical signatures?",
      answer: "The compiler will throw a compile error. The implementing class must explicitly override the conflicting method and specify which interface's method to call (e.g., InterfaceA.super.methodName()).",
      difficulty: "Hard"
    }
  ],
  "exception-handling": [
    {
      question: "What is the difference between Checked and Unchecked exceptions?",
      answer: "Checked exceptions (e.g. IOException) are checked at compile-time and must be declared or caught. Unchecked exceptions (subclasses of RuntimeException like NullPointerException) are checked at runtime.",
      difficulty: "Easy"
    },
    {
      question: "What is the purpose of the 'finally' block in exception handling?",
      answer: "The 'finally' block is always executed whether an exception is thrown/caught or not. It is typically used to execute cleanup code, like closing database connections or open files.",
      difficulty: "Easy"
    },
    {
      question: "What is 'try-with-resources' introduced in Java 7?",
      answer: "A try statement that declares one or more resources (objects implementing AutoCloseable). It ensures that each resource is closed automatically at the end of the statement, eliminating boilerplates.",
      difficulty: "Med"
    },
    {
      question: "Explain the difference between 'throw' and 'throws' keywords.",
      answer: "'throw' is used to explicitly throw a single exception object in code. 'throws' is part of a method signature declaring that this method might throw specific checked exceptions to its caller.",
      difficulty: "Med"
    }
  ],
  "pointers": [
    {
      question: "What is a pointer in C and how do you declare it?",
      answer: "A pointer is a variable that stores the memory address of another variable. You declare it using the asterisk operator, e.g., 'int* ptr;' declares a pointer to an integer.",
      difficulty: "Easy"
    },
    {
      question: "Explain the difference between the referencing (&) and dereferencing (*) operators.",
      answer: "The referencing operator (&) returns the memory address of a variable. The dereferencing operator (*) accesses the value stored at the address contained in the pointer variable.",
      difficulty: "Easy"
    },
    {
      question: "What is a dangling pointer and how do you avoid it?",
      answer: "A pointer pointing to a memory location that has already been deallocated/freed. To avoid it, set pointers to NULL after freeing them: 'free(ptr); ptr = NULL;'.",
      difficulty: "Med"
    },
    {
      question: "What is a memory leak and how does it happen in C?",
      answer: "A memory leak occurs when dynamically allocated memory (via malloc/calloc) is no longer needed but is not released using free(). Over time, this consumes available memory, crashing the app.",
      difficulty: "Hard"
    }
  ],
  "recursion": [
    {
      question: "What is recursion and what are its two essential parts?",
      answer: "Recursion is a programming technique where a function calls itself. Its two parts are: 1. The Base Case (condition to stop recursion) and 2. The Recursive Step (making the problem smaller).",
      difficulty: "Easy"
    },
    {
      question: "What causes a StackOverflowError in recursive functions?",
      answer: "Failing to reach the base case, or forgetting to define a base case, which results in infinite recursive calls that fill up the call stack memory bounds.",
      difficulty: "Easy"
    },
    {
      question: "Explain the difference between Direct and Indirect recursion.",
      answer: "Direct recursion occurs when function A calls function A directly. Indirect recursion occurs when function A calls function B, which then calls function A, forming a cycle.",
      difficulty: "Med"
    },
    {
      question: "What is tail recursion and why is it optimized?",
      answer: "Tail recursion is a form of recursion where the recursive call is the absolute last operation in the function. Compilers can optimize tail recursion to loop structures, avoiding call stack frame overhead.",
      difficulty: "Hard"
    }
  ],
  "sql-basics": [
    {
      question: "What is SQL and what are the main command subsets?",
      answer: "SQL is structured query language for databases. Main subsets are: DDL (Data Definition Language like CREATE, ALTER), DML (Data Manipulation like SELECT, INSERT, UPDATE, DELETE), and DCL.",
      difficulty: "Easy"
    },
    {
      question: "What is a Primary Key and how does it differ from a Unique Key?",
      answer: "A Primary Key uniquely identifies rows, cannot contain NULL values, and there can be only one per table. A Unique Key also ensures uniqueness, can contain NULL values, and you can have multiple per table.",
      difficulty: "Easy"
    },
    {
      question: "Explain the difference between WHERE and HAVING clauses.",
      answer: "WHERE filters rows individually before aggregation (GROUP BY). HAVING filters aggregated groups (e.g. HAVING COUNT(*) > 5) after the GROUP BY operation.",
      difficulty: "Med"
    },
    {
      question: "What is a Foreign Key and what is referential integrity?",
      answer: "A Foreign Key is a field in one table that links to a Primary Key in another table. Referential integrity ensures that relationships between tables remain consistent (e.g., preventing orphan records).",
      difficulty: "Med"
    }
  ]
};

// Returns practice problems for a given topic
export function practiceProblemsForTopic(topicId: string, topicName: string, term: "mid" | "final"): PracticeProblem[] {
  // Parse clean ID key (matching PROBLEMS_DATABASE structure)
  const key = topicId.substring(2); // Remove leading indexes like "0-"
  const dbProblems = PROBLEMS_DATABASE[key];

  if (dbProblems && dbProblems.length > 0) {
    return dbProblems.map((p, idx) => ({
      id: `${topicId}-q-${idx}`,
      topicId,
      question: p.question,
      answer: p.answer,
      difficulty: p.difficulty,
      term,
      questionImage: (p as any).questionImage,
      answerImage: (p as any).answerImage,
    }));
  }

  // Fallback generator for other topics
  const fallbacks = [
    {
      question: `Explain the core concepts and principles behind the topic "${topicName}".`,
      answer: `The core principles of "${topicName}" focus on organizing variables, structuring logic paths, and optimizing computation scopes to solve related coding exercises reliably.`,
      difficulty: "Easy" as Difficulty,
    },
    {
      question: `What are the most common challenges developer face when implementing ${topicName}?`,
      answer: `Developers commonly face challenges related to debugging edge cases, resource cleanup, managing scopes, and maintaining performant operational complexities when implementing ${topicName}.`,
      difficulty: "Med" as Difficulty,
    },
    {
      question: `Discuss the structural optimization strategies for complex applications utilizing ${topicName}.`,
      answer: `Optimization strategies include dividing logic patterns into reusable helper files, caching calculations, avoiding deep nested scopes, and choosing appropriate container interfaces.`,
      difficulty: "Hard" as Difficulty,
    },
    {
      question: `How does modern framework features improve developer productivity when working with ${topicName}?`,
      answer: `Modern frameworks provide automated memory collection, simplified syntax scopes, linting validations, and hot module replacements to streamline working with ${topicName}.`,
      difficulty: "Med" as Difficulty,
    },
  ];

  return fallbacks.map((p, idx) => ({
    id: `${topicId}-q-${idx}`,
    topicId,
    question: p.question,
    answer: p.answer,
    difficulty: p.difficulty,
    term,
    questionImage: undefined,
    answerImage: undefined,
  }));
}

// ---------------- LOCAL STORAGE SYNC ----------------
const SYLLABUS_STORAGE_KEY = "disciplan:syllabus:db";
const PROBLEMS_STORAGE_KEY = "disciplan:problems:db";

export function saveSyllabusToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem(SYLLABUS_STORAGE_KEY, JSON.stringify(syllabusByCourse));
  }
}

export function saveProblemsToStorage() {
  if (typeof window !== "undefined") {
    localStorage.setItem(PROBLEMS_STORAGE_KEY, JSON.stringify(PROBLEMS_DATABASE));
  }
}

export function addPracticeProblemToDb(
  topicKey: string, 
  question: string, 
  answer: string, 
  difficulty: Difficulty,
  questionImage?: string,
  answerImage?: string
) {
  if (!PROBLEMS_DATABASE[topicKey]) {
    PROBLEMS_DATABASE[topicKey] = [];
  }
  PROBLEMS_DATABASE[topicKey].push({ question, answer, difficulty, questionImage, answerImage });
  saveProblemsToStorage();
}

export function deletePracticeProblem(topicId: string, topicName: string, term: "mid" | "final", questionIndex: number): boolean {
  const key = topicId.substring(2);
  
  if (!PROBLEMS_DATABASE[key]) {
    const fallbacks = [
      {
        question: `Explain the core concepts and principles behind the topic "${topicName}".`,
        answer: `The core principles of "${topicName}" focus on organizing variables, structuring logic paths, and optimizing computation scopes to solve related coding exercises reliably.`,
        difficulty: "Easy" as Difficulty,
      },
      {
        question: `What are the most common challenges developer face when implementing ${topicName}?`,
        answer: `Developers commonly face challenges related to debugging edge cases, resource cleanup, managing scopes, and maintaining performant operational complexities when implementing ${topicName}.`,
        difficulty: "Med" as Difficulty,
      },
      {
        question: `Discuss the structural optimization strategies for complex applications utilizing ${topicName}.`,
        answer: `Optimization strategies include dividing logic patterns into reusable helper files, caching calculations, avoiding deep nested scopes, and choosing appropriate container interfaces.`,
        difficulty: "Hard" as Difficulty,
      },
      {
        question: `How does modern framework features improve developer productivity when working with ${topicName}?`,
        answer: `Modern frameworks provide automated memory collection, simplified syntax scopes, linting validations, and hot module replacements to streamline working with ${topicName}.`,
        difficulty: "Med" as Difficulty,
      },
    ];
    PROBLEMS_DATABASE[key] = fallbacks.map(f => ({
      question: f.question,
      answer: f.answer,
      difficulty: f.difficulty
    }));
  }
  
  const dbProblems = PROBLEMS_DATABASE[key];
  if (dbProblems && dbProblems[questionIndex] !== undefined) {
    dbProblems.splice(questionIndex, 1);
    saveProblemsToStorage();
    return true;
  }
  return false;
}

export function renameSyllabusTopic(courseCode: string, oldTopicName: string, newTopicName: string): boolean {
  return updateSyllabusTopic(courseCode, oldTopicName, newTopicName, TOPIC_DIFFICULTY_DATABASE[`${courseCode}:${oldTopicName}`] || "Med");
}

export function updateSyllabusTopic(courseCode: string, oldTopicName: string, newTopicName: string, difficulty: Difficulty): boolean {
  const list = syllabusByCourse[courseCode] || [];
  const idx = list.indexOf(oldTopicName);
  if (idx !== -1) {
    list[idx] = newTopicName;
    saveSyllabusToStorage();
    
    // Sync PROBLEMS_DATABASE
    const oldKey = oldTopicName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newKey = newTopicName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (PROBLEMS_DATABASE[oldKey] && oldKey !== newKey) {
      PROBLEMS_DATABASE[newKey] = PROBLEMS_DATABASE[oldKey];
      delete PROBLEMS_DATABASE[oldKey];
      saveProblemsToStorage();
    }

    // Sync TOPIC_DIFFICULTY_DATABASE
    const oldDiffKey = `${courseCode}:${oldTopicName}`;
    const newDiffKey = `${courseCode}:${newTopicName}`;
    delete TOPIC_DIFFICULTY_DATABASE[oldDiffKey];
    TOPIC_DIFFICULTY_DATABASE[newDiffKey] = difficulty;
    saveTopicDifficultyToStorage();

    return true;
  }
  return false;
}

export function deleteSyllabusTopic(courseCode: string, topicName: string): boolean {
  const list = syllabusByCourse[courseCode] || [];
  const updated = list.filter(t => t !== topicName);
  syllabusByCourse[courseCode] = updated;
  saveSyllabusToStorage();
  
  // Delete from PROBLEMS_DATABASE
  const key = topicName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (PROBLEMS_DATABASE[key]) {
    delete PROBLEMS_DATABASE[key];
    saveProblemsToStorage();
  }

  // Delete from TOPIC_DIFFICULTY_DATABASE
  const diffKey = `${courseCode}:${topicName}`;
  delete TOPIC_DIFFICULTY_DATABASE[diffKey];
  saveTopicDifficultyToStorage();

  return true;
}

export function updatePracticeProblem(
  topicId: string, 
  topicName: string, 
  term: "mid" | "final", 
  questionIndex: number, 
  question: string, 
  answer: string, 
  difficulty: Difficulty,
  questionImage?: string,
  answerImage?: string
): boolean {
  const key = topicId.substring(topicId.indexOf("-") + 1);
  
  if (!PROBLEMS_DATABASE[key]) {
    const fallbacks = [
      {
        question: `Explain the core concepts and principles behind the topic "${topicName}".`,
        answer: `The core principles of "${topicName}" focus on organizing variables, structuring logic paths, and optimizing computation scopes to solve related coding exercises reliably.`,
        difficulty: "Easy" as Difficulty,
      },
      {
        question: `What are the most common challenges developer face when implementing ${topicName}?`,
        answer: `Developers commonly face challenges related to debugging edge cases, resource cleanup, managing scopes, and maintaining performant operational complexities when implementing ${topicName}.`,
        difficulty: "Med" as Difficulty,
      },
      {
        question: `Discuss the structural optimization strategies for complex applications utilizing ${topicName}.`,
        answer: `Optimization strategies include dividing logic patterns into reusable helper files, caching calculations, avoiding deep nested scopes, and choosing appropriate container interfaces.`,
        difficulty: "Hard" as Difficulty,
      },
      {
        question: `How does modern framework features improve developer productivity when working with ${topicName}?`,
        answer: `Modern frameworks provide automated memory collection, simplified syntax scopes, linting validations, and hot module replacements to streamline working with ${topicName}.`,
        difficulty: "Med" as Difficulty,
      },
    ];
    PROBLEMS_DATABASE[key] = fallbacks.map(f => ({
      question: f.question,
      answer: f.answer,
      difficulty: f.difficulty
    }));
  }
  
  const dbProblems = PROBLEMS_DATABASE[key];
  if (dbProblems && dbProblems[questionIndex] !== undefined) {
    dbProblems[questionIndex] = { question, answer, difficulty, questionImage, answerImage };
    saveProblemsToStorage();
    return true;
  }
  return false;
}

if (typeof window !== "undefined") {
  try {
    const savedSyllabus = localStorage.getItem(SYLLABUS_STORAGE_KEY);
    if (savedSyllabus) {
      const parsed = JSON.parse(savedSyllabus);
      Object.keys(syllabusByCourse).forEach(k => delete syllabusByCourse[k]);
      Object.assign(syllabusByCourse, parsed);
    }
    const savedProblems = localStorage.getItem(PROBLEMS_STORAGE_KEY);
    if (savedProblems) {
      const parsed = JSON.parse(savedProblems);
      Object.keys(PROBLEMS_DATABASE).forEach(k => delete PROBLEMS_DATABASE[k]);
      Object.assign(PROBLEMS_DATABASE, parsed);
    }
    const savedTopicDiffs = localStorage.getItem("disciplan:topic-difficulty:db");
    if (savedTopicDiffs) {
      const parsed = JSON.parse(savedTopicDiffs);
      Object.keys(TOPIC_DIFFICULTY_DATABASE).forEach(k => delete TOPIC_DIFFICULTY_DATABASE[k]);
      Object.assign(TOPIC_DIFFICULTY_DATABASE, parsed);
    }
  } catch (e) {
    console.error("Failed to load practice data from storage", e);
  }
}
