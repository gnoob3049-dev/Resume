/**
 * Keyword Glossary — definitions for common tech keywords found in job
 * descriptions. Used to power tooltips on keyword chips so users learn what
 * each term means, not just whether they have it.
 *
 * Entries are matched by checking if the keyword contains the glossary key
 * (case-insensitive). This keeps lookup fuzzy and forgiving.
 */

export interface GlossaryEntry {
  category: string;
  definition: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  // Languages
  react: { category: 'Frontend Framework', definition: 'A JavaScript library for building user interfaces using components. Maintained by Meta.' },
  'react.js': { category: 'Frontend Framework', definition: 'Alternate spelling of React.' },
  angular: { category: 'Frontend Framework', definition: 'A TypeScript-based web framework by Google for building SPAs.' },
  vue: { category: 'Frontend Framework', definition: 'A progressive JavaScript framework for building UIs. Created by Evan You.' },
  svelte: { category: 'Frontend Framework', definition: 'A compiler-based frontend framework that ships minimal runtime code.' },
  'next.js': { category: 'Meta-Framework', definition: 'A React framework with SSR, SSG, and routing built in. Made by Vercel.' },
  nuxt: { category: 'Meta-Framework', definition: 'The Vue equivalent of Next.js — SSR, SSG, and file-based routing.' },
  typescript: { category: 'Language', definition: 'A typed superset of JavaScript that compiles to plain JS. Adds static types.' },
  javascript: { category: 'Language', definition: 'The programming language of the web. Runs in browsers and on servers (Node.js).' },
  python: { category: 'Language', definition: 'A high-level, general-purpose language popular for data science, scripting, and backends.' },
  java: { category: 'Language', definition: 'A class-based, object-oriented language. Runs on the JVM. Used in enterprise backends.' },
  'c#': { category: 'Language', definition: 'A strongly-typed language by Microsoft for .NET. Used in Unity game dev too.' },
  'c++': { category: 'Language', definition: 'A compiled, general-purpose language with manual memory control. Used in systems and games.' },
  go: { category: 'Language', definition: 'A statically-typed, compiled language by Google. Known for concurrency via goroutines.' },
  rust: { category: 'Language', definition: 'A systems language focused on memory safety without a garbage collector.' },
  swift: { category: 'Language', definition: 'Apple’s language for iOS, macOS, watchOS, and tvOS development.' },
  kotlin: { category: 'Language', definition: 'A JVM language by JetBrains. The preferred language for Android development.' },
  ruby: { category: 'Language', definition: 'A dynamic, object-oriented language. Powers the Ruby on Rails framework.' },
  php: { category: 'Language', definition: 'A server-side scripting language. Powers WordPress and many legacy sites.' },

  // Backend / runtimes
  'node.js': { category: 'Runtime', definition: 'A JavaScript runtime built on Chrome’s V8 engine. Lets you run JS on the server.' },
  node: { category: 'Runtime', definition: 'Shorthand for Node.js.' },
  deno: { category: 'Runtime', definition: 'A secure runtime for JavaScript/TypeScript by the creator of Node.js.' },
  express: { category: 'Backend Framework', definition: 'A minimal Node.js web framework for building APIs and web apps.' },
  'django': { category: 'Backend Framework', definition: 'A high-level Python web framework with an ORM, admin, and auth built in.' },
  'flask': { category: 'Backend Framework', definition: 'A lightweight Python web framework. Minimal by design.' },
  'spring': { category: 'Backend Framework', definition: 'A Java framework for building enterprise backends. By Pivotal/VMware.' },
  'rails': { category: 'Backend Framework', definition: 'A Ruby web framework emphasizing convention over configuration.' },

  // Cloud / DevOps
  aws: { category: 'Cloud Platform', definition: 'Amazon Web Services — the largest cloud provider. Includes EC2, S3, Lambda, RDS.' },
  gcp: { category: 'Cloud Platform', definition: 'Google Cloud Platform — Google’s cloud. Includes Compute Engine, BigQuery, Cloud Functions.' },
  azure: { category: 'Cloud Platform', definition: 'Microsoft’s cloud platform. Strong in enterprise and .NET shops.' },
  docker: { category: 'DevOps', definition: 'A platform for building, shipping, and running containers.' },
  kubernetes: { category: 'DevOps', definition: 'An open-source container orchestration system. Often abbreviated K8s.' },
  'k8s': { category: 'DevOps', definition: 'Abbreviation for Kubernetes.' },
  terraform: { category: 'DevOps', definition: 'An Infrastructure-as-Code tool by HashiCorp for provisioning cloud resources.' },
  jenkins: { category: 'CI/CD', definition: 'An open-source automation server for CI/CD pipelines.' },
  'ci/cd': { category: 'CI/CD', definition: 'Continuous Integration / Continuous Deployment — automating build, test, and release.' },
  'cicd': { category: 'CI/CD', definition: 'Abbreviation for CI/CD.' },
  'github actions': { category: 'CI/CD', definition: 'GitHub’s built-in CI/CD workflow automation.' },

  // Databases
  sql: { category: 'Database', definition: 'Structured Query Language — the standard language for relational databases.' },
  postgres: { category: 'Database', definition: 'A powerful open-source relational database. Also called PostgreSQL.' },
  postgresql: { category: 'Database', definition: 'The full name for Postgres.' },
  mysql: { category: 'Database', definition: 'A popular open-source relational database. Owned by Oracle.' },
  mongodb: { category: 'Database', definition: 'A document-oriented NoSQL database. Stores data as JSON-like BSON.' },
  redis: { category: 'Database', definition: 'An in-memory key-value store. Used for caching, sessions, and queues.' },
  'elasticsearch': { category: 'Database', definition: 'A distributed search and analytics engine built on Lucene.' },
  graphql: { category: 'API', definition: 'A query language for APIs that lets clients request exactly the data they need.' },
  gql: { category: 'API', definition: 'Abbreviation for GraphQL.' },
  rest: { category: 'API', definition: 'Representational State Transfer — the standard HTTP-based API style (GET/POST/PUT/DELETE).' },
  restful: { category: 'API', definition: 'An API that follows REST conventions.' },

  // Frontend tools
  css: { category: 'Styling', definition: 'Cascading Style Sheets — the language for styling web pages.' },
  html: { category: 'Markup', definition: 'HyperText Markup Language — the standard markup for web pages.' },
  tailwind: { category: 'CSS Framework', definition: 'A utility-first CSS framework for rapid UI development.' },
  sass: { category: 'CSS Preprocessor', definition: 'A CSS preprocessor that adds variables, nesting, and mixins.' },
  webpack: { category: 'Build Tool', definition: 'A module bundler for JavaScript applications.' },
  vite: { category: 'Build Tool', definition: 'A fast build tool and dev server using native ES modules.' },
  'redux': { category: 'State Management', definition: 'A predictable state container for JavaScript apps. Often paired with React.' },
  'zustand': { category: 'State Management', definition: 'A small, fast, and scalable state-management library for React.' },

  // Testing
  jest: { category: 'Testing', definition: 'A JavaScript testing framework by Meta. Popular for unit testing React.' },
  'mocha': { category: 'Testing', definition: 'A feature-rich JavaScript test framework that runs on Node.js and the browser.' },
  cypress: { category: 'Testing', definition: 'An end-to-end testing framework that runs in the browser.' },
  playwright: { category: 'Testing', definition: 'A cross-browser E2E testing framework by Microsoft.' },
  selenium: { category: 'Testing', definition: 'A classic browser automation framework for E2E testing.' },
  'pytest': { category: 'Testing', definition: 'A testing framework for Python.' },

  // Tools
  git: { category: 'Version Control', definition: 'A distributed version control system. The standard for source control.' },
  github: { category: 'Version Control', definition: 'A hosting platform for Git repositories. Owned by Microsoft.' },
  gitlab: { category: 'Version Control', definition: 'A DevOps platform with Git repo hosting and built-in CI/CD.' },
  figma: { category: 'Design', definition: 'A collaborative interface design tool. Popular for UI/UX work.' },
  jira: { category: 'Project Management', definition: 'Atlassian’s issue and project tracking tool. Common in Agile teams.' },

  // Concepts
  agile: { category: 'Methodology', definition: 'An iterative approach to software development emphasizing flexibility.' },
  scrum: { category: 'Methodology', definition: 'An Agile framework with sprints, standups, and defined roles.' },
  'tdd': { category: 'Methodology', definition: 'Test-Driven Development — writing tests before implementation.' },
  'bdd': { category: 'Methodology', definition: 'Behavior-Driven Development — writing specs in natural language.' },
  devops: { category: 'Methodology', definition: 'A culture combining development and operations for faster delivery.' },
  'storybook': { category: 'Tooling', definition: 'A tool for developing UI components in isolation.' },
  'machine learning': { category: 'AI', definition: 'A subset of AI where systems learn from data to make predictions.' },
  'ml': { category: 'AI', definition: 'Abbreviation for Machine Learning.' },
  'ai': { category: 'AI', definition: 'Artificial Intelligence — systems that perform tasks requiring human intelligence.' },
  'accessibility': { category: 'Web', definition: 'Designing so people with disabilities can use your site. See WCAG.' },
  'wcag': { category: 'Web', definition: 'Web Content Accessibility Guidelines — the standard for web accessibility.' },
  'seo': { category: 'Web', definition: 'Search Engine Optimization — improving site visibility in search results.' },
};

/**
 * Look up a glossary entry for a keyword. Matches by exact key first, then by
 * checking if the keyword contains a glossary key (for phrases like "react hooks").
 */
export function lookupGlossary(keyword: string): GlossaryEntry | null {
  const k = keyword.toLowerCase().trim();
  // Exact match.
  if (GLOSSARY[k]) return GLOSSARY[k];
  // Contains match — find the longest glossary key that is a substring.
  let best: { key: string; entry: GlossaryEntry } | null = null;
  for (const [key, entry] of Object.entries(GLOSSARY)) {
    if (k.includes(key) && (!best || key.length > best.key.length)) {
      best = { key, entry };
    }
  }
  return best?.entry ?? null;
}
