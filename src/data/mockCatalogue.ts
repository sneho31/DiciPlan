export interface CatalogueCourse {
  code: string;
  title: string;
  credit: number;
  department: string;
  description: string;
}

export const CATALOGUE: CatalogueCourse[] = [
  { code: "CSE 1111", title: "Structured Programming Language", credit: 3, department: "CSE", description: "Fundamentals of C programming, control flow, functions, pointers, and structs." },
  { code: "CSE 1112", title: "Structured Programming Language Laboratory", credit: 1, department: "CSE", description: "Hands-on lab work for SPL: practice problems, recursion, file I/O." },
  { code: "CSE 1115", title: "Object Oriented Programming", credit: 3, department: "CSE", description: "OOP principles in Java: classes, inheritance, polymorphism, interfaces." },
  { code: "CSE 1116", title: "Object Oriented Programming Laboratory", credit: 1, department: "CSE", description: "Lab work building Java applications and small OOP projects." },
  { code: "CSE 2215", title: "Data Structures", credit: 3, department: "CSE", description: "Arrays, linked lists, stacks, queues, trees, graphs, hash tables." },
  { code: "CSE 2216", title: "Data Structures Laboratory", credit: 1, department: "CSE", description: "Implement and benchmark core data structures." },
  { code: "CSE 2217", title: "Algorithms", credit: 3, department: "CSE", description: "Divide & conquer, greedy, DP, graph algorithms, NP-completeness." },
  { code: "CSE 2218", title: "Algorithms Laboratory", credit: 1, department: "CSE", description: "Competitive-style algorithm implementation." },
  { code: "CSE 2233", title: "Theory of Computation", credit: 3, department: "CSE", description: "Automata, regular & context-free languages, Turing machines." },
  { code: "CSE 3313", title: "Computer Architecture", credit: 3, department: "CSE", description: "CPU design, pipelining, memory hierarchy, ISA-level concepts." },
  { code: "CSE 3315", title: "Operating Systems", credit: 3, department: "CSE", description: "Processes, threads, scheduling, memory management, file systems." },
  { code: "CSE 3316", title: "Operating Systems Laboratory", credit: 1, department: "CSE", description: "Systems programming in C, shell scripting, concurrency." },
  { code: "CSE 3521", title: "Database Management Systems", credit: 3, department: "CSE", description: "Relational model, SQL, normalization, transactions, indexing." },
  { code: "CSE 3522", title: "Database Management Systems Laboratory", credit: 1, department: "CSE", description: "Build relational applications and write performant SQL." },
  { code: "CSE 3531", title: "Computer Networks", credit: 3, department: "CSE", description: "OSI/TCP-IP, routing, transport layer, application protocols." },
  { code: "CSE 3532", title: "Computer Networks Laboratory", credit: 1, department: "CSE", description: "Socket programming, packet inspection, network simulation." },
  { code: "CSE 3811", title: "Artificial Intelligence", credit: 3, department: "CSE", description: "Search, knowledge representation, planning, ML overview." },
  { code: "CSE 3812", title: "Artificial Intelligence Laboratory", credit: 1, department: "CSE", description: "Implement AI search and classical ML algorithms." },
  { code: "CSE 4325", title: "Software Engineering", credit: 3, department: "CSE", description: "SDLC, requirements, agile, testing, design patterns." },
  { code: "CSE 4327", title: "Software Engineering Laboratory", credit: 1, department: "CSE", description: "Team project applying SE practices end-to-end." },
  { code: "CSE 4495", title: "Compiler Design", credit: 3, department: "CSE", description: "Lexing, parsing, semantic analysis, code generation." },
  { code: "CSE 4413", title: "Computer Graphics", credit: 3, department: "CSE", description: "2D/3D transforms, rasterization, shading, modern GPU pipeline." },
  { code: "CSE 4621", title: "Machine Learning", credit: 3, department: "CSE", description: "Supervised/unsupervised learning, neural nets, model evaluation." },
  { code: "CSE 4631", title: "Deep Learning", credit: 3, department: "CSE", description: "CNNs, RNNs, transformers, training at scale." },
  { code: "CSE 4715", title: "Information Security", credit: 3, department: "CSE", description: "Cryptography, web security, threat modeling, secure design." },
  { code: "CSE 4717", title: "Human-Computer Interaction", credit: 3, department: "CSE", description: "Usability, design principles, prototyping, evaluation." },
  { code: "CSE 4823", title: "Distributed Systems", credit: 3, department: "CSE", description: "Consistency, replication, consensus, fault tolerance." },
  { code: "CSE 4827", title: "Cloud Computing", credit: 3, department: "CSE", description: "IaaS/PaaS/SaaS, containers, orchestration, serverless." },
  { code: "CSE 4837", title: "Mobile Application Development", credit: 3, department: "CSE", description: "Building production-grade Android and iOS apps." },
  { code: "CSE 4847", title: "Web Engineering", credit: 3, department: "CSE", description: "Modern web stacks, REST/GraphQL, performance, accessibility." },
];
