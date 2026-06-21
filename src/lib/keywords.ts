/**
 * ATS Match — client-side keyword extraction & resume scoring.
 *
 * ZERO server round-trips. ZERO external API calls. The user's resume text and
 * job description never leave the browser. This module is the entire product.
 *
 * Performance target: < 100ms on a typical 500-word job description.
 *
 * v2 improvements:
 * - Expanded stop words (own, based, familiarity, trailing-period cleanup)
 * - Light stemming (engineer/engineering, develop/developed etc.)
 * - Section-aware locations (Experience, Skills, Education, etc.)
 * - Match strength indicator (exact vs partial)
 */

// ---------------------------------------------------------------------------
// STOP WORDS — Lucene English + resume filler + common job-posting noise
// ---------------------------------------------------------------------------
const STOP_WORDS = new Set<string>([
  // Lucene English default
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'if', 'in',
  'into', 'is', 'it', 'no', 'not', 'of', 'on', 'or', 'such', 'that', 'the',
  'their', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'will',
  'with',
  // Pronouns / articles / conjunctions
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
  'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she',
  'her', 'hers', 'herself', 'its', 'itself', 'them', 'their', 'themselves',
  'what', 'which', 'who', 'whom', 'whose', 'this', 'that', 'these', 'those',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'having', 'do', 'does', 'did', 'doing', 'would', 'should', 'could',
  'ought', 'shall', 'will', 'might', 'must', 'can', 'cannot', 'cant',
  // Prepositions / connectors
  'about', 'above', 'across', 'after', 'against', 'along', 'among', 'around',
  'at', 'before', 'behind', 'below', 'beneath', 'beside', 'between', 'beyond',
  'by', 'down', 'during', 'except', 'from', 'inside', 'into', 'near', 'of',
  'off', 'on', 'onto', 'out', 'outside', 'over', 'through', 'throughout',
  'to', 'toward', 'towards', 'under', 'underneath', 'until', 'up', 'upon',
  'with', 'within', 'without', 'via', 'per', 'than', 'so', 'because', 'while',
  'although', 'though', 'unless', 'whether', 'either', 'neither', 'both',
  'each', 'every', 'any', 'all', 'some', 'few', 'more', 'most', 'other',
  'another', 'same', 'such',
  // Resume filler / generic verbs
  'able', 'ability', 'responsible', 'responsibilities', 'responsibility',
  'experience', 'experienced', 'work', 'working', 'worked', 'works', 'job',
  'jobs', 'role', 'roles', 'position', 'positions', 'company', 'companies',
  'team', 'teams', 'teamwork', 'member', 'members', 'year', 'years', 'month',
  'months', 'day', 'days', 'week', 'weeks', 'time', 'times', 'today', 'now',
  'currently', 'present', 'recent', 'recently', 'new', 'old', 'good', 'great',
  'excellent', 'strong', 'highly', 'very', 'well', 'best', 'better', 'also',
  'etc', 'including', 'include', 'includes', 'included', 'following',
  'followed', 'use', 'used', 'uses', 'using', 'help', 'helped', 'helping',
  'ensure', 'ensured', 'ensuring', 'support', 'supported', 'supporting',
  'manage', 'managed', 'managing', 'management', 'manager', 'lead', 'led',
  'leading', 'leader', 'leadership', 'develop', 'developed', 'developing',
  'development', 'developer', 'design', 'designed', 'designing', 'create',
  'created', 'creating', 'build', 'built', 'building', 'make', 'made',
  'making', 'deliver', 'delivered', 'delivering', 'provide', 'provided',
  'providing', 'require', 'required', 'requiring', 'requirement',
  'requirements', 'need', 'needed', 'needing', 'want', 'wanted', 'looking',
  'seek', 'seeking', 'sought', 'join', 'joined', 'joining', 'apply',
  'applied', 'applying', 'candidate', 'candidates', 'applicant', 'applicants',
  'hire', 'hired', 'hiring', 'employee', 'employees', 'employer', 'employers',
  'opportunity', 'opportunities', 'career', 'careers', 'skill', 'skills',
  'qualification', 'qualifications', 'qualified', 'education', 'educational',
  'degree', 'diploma', 'certificate', 'certification', 'university', 'college',
  'school', 'gpa', 'cum', 'laude', 'plus', 'etc', 'must', 'preferred',
  'preference', 'nice', 'bonus', 'equal', 'employer',
  // Job-posting filler / noise (v2 additions)
  'own', 'based', 'familiarity', 'familiar', 'comfortable', 'understanding',
  'knowledge', 'proficient', 'proficiency', 'expertise', 'expert', 'fluent',
  'fluency', 'demonstrated', 'proven', 'track', 'record', 'hands', 'minimum',
  'required', 'desired', 'ideal', 'willingness', 'passion', 'passionate',
  'driven', 'selfstarter', 'selfstarter', 'detailoriented', 'resultsdriven',
  'collaborative', 'crossfunctional', 'fastpaced', 'fast', 'paced',
  'environment', 'environments', 'dynamic', 'agile', 'waterfall',
  'mentorship', 'oversight', 'coordination', 'coordinate', 'collaborate',
  'contribute', 'contribution', 'maintain', 'maintained', 'maintaining',
  'improve', 'improved', 'improving', 'implement', 'implemented',
  'implementing', 'establish', 'established', 'drive', 'driving',
  'ownership', 'initiative', 'impact', 'deliverables', 'stakeholder',
  'stakeholders', 'across', 'multiple', 'various', 'several', 'addition',
  'additional', 'regarding', 'related', 'relevant', 'appropriate',
  'necessary', 'essential', 'important', 'significant', 'critical',
  'key', 'primary', 'core', 'fundamental', 'basic', 'advanced',
  'intermediate', 'entry', 'level', 'senior', 'junior', 'mid',
  'fulltime', 'parttime', 'remote', 'hybrid', 'onsite', 'office',
  'location', 'salary', 'compensation', 'benefits', 'package',
  'description', 'summary', 'overview', 'responsibility', 'duties',
  'task', 'tasks', 'perform', 'performed', 'performing',
  // Common single letters / numerals noise
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'first', 'second', 'third',
]);

// ---------------------------------------------------------------------------
// SYNONYMS — common alternate spellings / abbreviations for tech terms.
// When the job posting uses one form and the resume uses another, we treat it
// as a "synonym match" (counts as present, 75% weight — between exact and
// partial). The canonical form is the key; the array lists all known aliases.
// ---------------------------------------------------------------------------
const SYNONYMS: Record<string, string[]> = {
  // Languages & runtimes
  javascript: ['js', 'es6', 'ecmascript', 'node.js', 'nodejs', 'node'],
  typescript: ['ts'],
  python: ['py', 'python3'],
  'c++': ['cpp', 'cxx'],
  'c#': ['csharp', 'c sharp'],
  golang: ['go'],
  'objective-c': ['objectivec', 'obj-c', 'objc'],
  // Frameworks & libraries
  react: ['react.js', 'reactjs', 'react js'],
  'next.js': ['nextjs', 'next js', 'next'],
  'vue.js': ['vuejs', 'vue js', 'vue'],
  'nuxt.js': ['nuxtjs', 'nuxt'],
  angular: ['angularjs', 'angular.js', 'ng'],
  svelte: ['sveltekit'],
  'react native': ['reactnative', 'react-native'],
  'express.js': ['expressjs', 'express'],
  'node.js': ['nodejs', 'node'],
  // Cloud & DevOps
  aws: ['amazon web services'],
  gcp: ['google cloud', 'google cloud platform'],
  azure: ['microsoft azure'],
  kubernetes: ['k8s'],
  docker: ['containers', 'containerization'],
  'ci/cd': ['cicd', 'ci cd', 'continuous integration', 'continuous deployment'],
  terraform: ['tf', 'infrastructure as code', 'iac'],
  // Databases
  postgresql: ['postgres', 'psql'],
  mongodb: ['mongo'],
  redis: ['elasticache'],
  mysql: ['maria', 'mariadb'],
  // Tools & testing
  git: ['github', 'gitlab', 'bitbucket'],
  'jest': ['jestjs'],
  'cypress': ['cypress.io'],
  'playwright': ['playwright test'],
  'webpack': ['bundler'],
  'vite': ['esbuild'],
  // Concepts
  rest: ['restful', 'rest api', 'rest apis'],
  graphql: ['gql'],
  'machine learning': ['ml'],
  'artificial intelligence': ['ai'],
  'continuous integration': ['ci'],
  'continuous deployment': ['cd'],
  'user experience': ['ux'],
  'user interface': ['ui'],
  'minimum viable product': ['mvp'],
  'object oriented': ['oop', 'object-oriented'],
};

/** Build a reverse lookup: alias → canonical form. */
const ALIAS_TO_CANONICAL: Map<string, string> = new Map();
for (const [canonical, aliases] of Object.entries(SYNONYMS)) {
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), canonical.toLowerCase());
  }
  // The canonical form also maps to itself.
  ALIAS_TO_CANONICAL.set(canonical.toLowerCase(), canonical.toLowerCase());
}

/** Find a synonym match in a block of text. Returns the matched line index or -1. */
function findSynonymMatch(
  needle: string,
  lines: string[],
  resumeLower: string
): { lineIdx: number; matchedAlias: string } | null {
  const needleLower = needle.toLowerCase();
  const canonical = ALIAS_TO_CANONICAL.get(needleLower);
  if (!canonical) return null;

  // Gather all aliases for this canonical form.
  const aliases = SYNONYMS[Object.keys(SYNONYMS).find((k) => k.toLowerCase() === canonical) || ''] || [];
  const allForms = [canonical, ...aliases.map((a) => a.toLowerCase())];

  // Word-boundary check so "js" doesn't match inside "json".
  for (const form of allForms) {
    // Use a regex with word boundaries for short forms; plain includes for long.
    const isShort = form.length <= 3;
    if (isShort) {
      const re = new RegExp(`\\b${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const lineIdx = lines.findIndex((l) => re.test(l));
      if (lineIdx >= 0) return { lineIdx, matchedAlias: form };
    } else {
      if (resumeLower.includes(form)) {
        const lineIdx = lines.findIndex((l) => l.toLowerCase().includes(form));
        if (lineIdx >= 0) return { lineIdx, matchedAlias: form };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// LIGHT STEMMING — group common morphological variants.
// When two tokens share a stem, the shorter form wins (e.g. "engineer" over
// "engineering"). This makes the algorithm treat "engineer" and "engineering"
// as the same keyword when both appear in the job posting.
// ---------------------------------------------------------------------------

/** Map suffix-stripped forms to their canonical (shorter) stem. */
function stem(token: string): string {
  // Order matters: try longer suffixes first.
  if (token.endsWith('ational'))  return token.slice(0, -7) + 'e';  // operational → operate
  if (token.endsWith('tional'))   return token.slice(0, -6) + 'e';  // optional → opte (edge, rare)
  if (token.endsWith('ization'))  return token.slice(0, -7) + 'e';  // optimization → optimize
  if (token.endsWith('isation'))  return token.slice(0, -7) + 'e';
  if (token.endsWith('fulness'))  return token.slice(0, -7) + 'l';  // skillfulness → skill
  if (token.endsWith('ousness'))  return token.slice(0, -7) + 's';
  if (token.endsWith('iveness'))  return token.slice(0, -7) + 'e';
  if (token.endsWith('ically'))   return token.slice(0, -5);         // practically → practic
  if (token.endsWith('ating'))    return token.slice(0, -3) + 'e';   // operating → operate
  if (token.endsWith('ling'))     return token.slice(0, -3) + 'e';   // handling → handle
  if (token.endsWith('ying'))     return token.slice(0, -4) + 'y';   // deploying → deploy
  if (token.endsWith('ting'))     return token.slice(0, -4) + 'te';  // testing → test (approx)
  if (token.endsWith('ning'))     return token.slice(0, -4) + 'n';   // planning → plan
  if (token.endsWith('ment'))     return token.slice(0, -4);         // management → manage (approx)
  if (token.endsWith('ance'))     return token.slice(0, -4);         // performance → perform
  if (token.endsWith('ence'))     return token.slice(0, -4);         // experience → experi (approx)
  if (token.endsWith('ness'))     return token.slice(0, -4);         // effectiveness → effectiv
  if (token.endsWith('tion'))     return token.slice(0, -4);         // optimization → optimiz
  if (token.endsWith('sion'))     return token.slice(0, -4);         // decision → deci (approx)
  if (token.endsWith('able'))     return token.slice(0, -4);         // scalable → scal
  if (token.endsWith('ible'))     return token.slice(0, -4);
  if (token.endsWith('ful'))      return token.slice(0, -3);         // skillful → skill
  if (token.endsWith('ous'))      return token.slice(0, -3);         // continuous → continu
  if (token.endsWith('ive'))      return token.slice(0, -3);         // collaborative → collaborat
  if (token.endsWith('ing'))      return token.slice(0, -3);         // engineering → engineer
  if (token.endsWith('ied'))      return token.slice(0, -3) + 'y';   // applied → apply
  if (token.endsWith('ies'))      return token.slice(0, -3) + 'y';   // APIs → API (rare)
  if (token.endsWith('ed'))       return token.slice(0, -2);         // developed → develop
  if (token.endsWith('er'))       return token.slice(0, -2);         // engineer → engine (approx)
  if (token.endsWith('ly'))       return token.slice(0, -2);         // primarily → primari
  if (token.endsWith('al'))       return token.slice(0, -2);         // operational → oper
  if (token.endsWith('es'))       return token.slice(0, -2);         // processes → process
  if (token.endsWith('ts'))       return token.slice(0, -1);         // tests → test
  if (token.endsWith('rs'))       return token.slice(0, -1);         // servers → server
  if (token.endsWith('ns'))       return token.slice(0, -1);         // containers → container
  if (token.endsWith('ms'))       return token.slice(0, -1);         // items → item
  if (token.endsWith('ds'))       return token.slice(0, -1);         // builds → build
  if (token.endsWith('s') && token.length > 3)
    return token.slice(0, -1);                                       // tools → tool
  return token;
}

// ---------------------------------------------------------------------------
// SECTION DETECTION — identify resume sections for better location reporting
// ---------------------------------------------------------------------------

/** Well-known resume section headers (case-insensitive). */
const SECTION_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /^(summary|professional\s*summary|profile|objective|about)/i, label: 'Summary' },
  { pattern: /^(experience|work\s*experience|professional\s*experience|employment)/i, label: 'Experience' },
  { pattern: /^(education|academic|academics)/i, label: 'Education' },
  { pattern: /^(skills|technical\s*skills|core\s*competenc|competenc)/i, label: 'Skills' },
  { pattern: /^(certifications?|licenses?|credentials)/i, label: 'Certifications' },
  { pattern: /^(projects|personal\s*projects|key\s*projects|selected\s*projects)/i, label: 'Projects' },
  { pattern: /^(awards?|honors?|achievements?|accomplishments)/i, label: 'Awards' },
  { pattern: /^(publications?|papers?|research)/i, label: 'Publications' },
  { pattern: /^(volunteer|community|service)/i, label: 'Volunteer' },
  { pattern: /^(languages?)/i, label: 'Languages' },
  { pattern: /^(interests?|hobbies)/i, label: 'Interests' },
  { pattern: /^(references)/i, label: 'References' },
];

interface ResumeSection {
  name: string;
  startLine: number; // 1-based
  endLine: number;
}

/**
 * Parse a resume into named sections. Each section starts when a line matches
 * a known section header pattern and ends just before the next section header.
 */
function detectSections(lines: string[]): ResumeSection[] {
  const sections: ResumeSection[] = [];
  let current: ResumeSection | null = null;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;

    const matched = SECTION_PATTERNS.find((sp) => sp.pattern.test(trimmed));
    if (matched) {
      // Close previous section.
      if (current) current.endLine = i; // exclusive upper bound (0-based)
      current = { name: matched.label, startLine: i + 1, endLine: lines.length };
      sections.push(current);
    }
  }
  // Finalize last section.
  if (current) current.endLine = lines.length;

  return sections;
}

/** Find which section a 1-based line number falls in. */
function findSection(sections: ResumeSection[], lineNum: number): string | null {
  for (const s of sections) {
    if (lineNum >= s.startLine && lineNum < s.endLine) return s.name;
  }
  return null;
}

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

export interface Keyword {
  keyword: string;
  frequency: number;
}

export type MatchStrength = 'exact' | 'synonym' | 'partial';

export interface PresentKeyword extends Keyword {
  location: string;
  line: number;
  section: string | null;
  matchStrength: MatchStrength;
}

export type MissingKeyword = Keyword;

export interface KeywordSuggestion {
  keyword: string;
  frequency: number;
  suggestedSection: string;
  reason: string;
}

export interface ScoreResult {
  score: number;
  present: PresentKeyword[];
  missing: MissingKeyword[];
  suggestions: KeywordSuggestion[];
  totalKeywords: number;
}

// ---------------------------------------------------------------------------
// EXTRACTION
// ---------------------------------------------------------------------------

/**
 * Extract ranked keywords (unigrams + meaningful bigrams/trigrams) from a block
 * of text. Returns the top ~30 candidates sorted by descending frequency.
 */
export function extractKeywords(text: string): Keyword[] {
  // Step 1: lowercase, strip punctuation (keep # for c#, . for .net), split.
  const tokens = text
    .toLowerCase()
    // Preserve # (c#), + (c++), . (.net) inside tokens but strip trailing periods
    .replace(/[^a-z0-9\s+#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    // Clean trailing periods (e.g. "dashboard." → "dashboard")
    .map((t) => t.replace(/\.+$/, ''));

  // Step 2: filter stop words (keep tokens > 2 chars; allow '#' for c#)
  const contentTokens = tokens.filter(
    (t) => !STOP_WORDS.has(t) && (t.length > 2 || t === 'c#' || t === 'r' || t === 'go')
  );

  // Step 3: detect noun phrases (bigrams + trigrams of consecutive content tokens)
  const phrases: string[] = [];
  for (let i = 0; i < contentTokens.length - 1; i++) {
    phrases.push(contentTokens[i] + ' ' + contentTokens[i + 1]); // bigram
    if (i < contentTokens.length - 2) {
      phrases.push(
        contentTokens[i] + ' ' + contentTokens[i + 1] + ' ' + contentTokens[i + 2]
      ); // trigram
    }
  }

  // Step 4: count frequency of each token and phrase
  const counts = new Map<string, number>();
  for (const t of [...contentTokens, ...phrases]) {
    counts.set(t, (counts.get(t) || 0) + 1);
  }

  // Step 5: filter — phrases need 2+ occurrences, single tokens 1+.
  // Also drop phrases whose parts are all stop-wordy or too short.
  const candidates = [...counts.entries()]
    .filter(([k, v]) => (k.includes(' ') ? v >= 2 : v >= 1))
    .filter(([k]) => {
      const parts = k.split(' ');
      return parts.every((p) => p.length > 1 || p === 'c#' || p === 'r');
    })
    .sort((a, b) => b[1] - a[1]);

  // Step 6: deduplicate — if 'machine learning' is kept, drop standalone
  // 'machine' and 'learning'. Walk in frequency order.
  const final: Keyword[] = [];
  const usedTokens = new Set<string>();
  for (const [keyword, frequency] of candidates) {
    const parts = keyword.split(' ');
    if (parts.every((t) => !usedTokens.has(t))) {
      final.push({ keyword, frequency });
      parts.forEach((t) => usedTokens.add(t));
    }
    if (final.length >= 30) break;
  }
  return final;
}

// ---------------------------------------------------------------------------
// SCORING
// ---------------------------------------------------------------------------

/** Suggest where in a resume a missing keyword should go. */
function suggestSection(keyword: string): { section: string; reason: string } {
  const k = keyword.toLowerCase();
  // Tech keywords → Skills section
  const techTerms = [
    'react', 'vue', 'angular', 'next', 'nuxt', 'svelte', 'typescript', 'javascript',
    'python', 'java', 'ruby', 'go', 'rust', 'c#', 'c++', 'swift', 'kotlin',
    'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'terraform', 'jenkins',
    'graphql', 'rest', 'api', 'sql', 'nosql', 'mongodb', 'postgres', 'redis',
    'tailwind', 'css', 'html', 'sass', 'webpack', 'vite', 'node', 'deno',
    'git', 'github', 'gitlab', 'figma', 'sketch', 'jira', 'confluence',
    'cypress', 'playwright', 'selenium', 'jest', 'mocha', 'pytest',
    'storybook', 'redux', 'zustand', 'mobX', 'saga', 'rxjs',
    'ci/cd', 'devops', 'agile', 'scrum', 'tdd', 'bdd',
  ];
  const isTech = techTerms.some((t) => k.includes(t) || t.includes(k));
  if (isTech) return { section: 'Skills', reason: 'Technical skill — add to your Skills section.' };

  // Action/process terms → Experience
  const actionTerms = ['optimize', 'optimize', 'automat', 'integrat', 'deploy', 'migrat', 'scal', 'monitor'];
  if (actionTerms.some((t) => k.includes(t))) {
    return { section: 'Experience', reason: 'Process keyword — mention it in a work bullet point.' };
  }

  // Certification terms
  if (k.includes('certif') || k.includes('license') || k.includes('aws certified')) {
    return { section: 'Certifications', reason: 'Certification — add to your Certifications section.' };
  }

  // Default → Experience
  return { section: 'Experience', reason: 'Consider weaving this into a bullet point under Experience.' };
}

/**
 * Score a resume against the job-posting keywords. Pure string matching with
 * partial-match detection — no AI, fully transparent and reproducible.
 */
export function scoreResume(
  resumeText: string,
  jobKeywords: Keyword[]
): ScoreResult {
  const resumeLower = resumeText.toLowerCase();
  const lines = resumeText.split('\n');
  const sections = detectSections(lines);
  const present: PresentKeyword[] = [];
  const missing: MissingKeyword[] = [];

  for (const { keyword, frequency } of jobKeywords) {
    const needle = keyword.toLowerCase();
    // 1) Exact match: the keyword appears verbatim in the resume.
    const exactMatch = resumeLower.includes(needle);

    if (exactMatch) {
      const lineIdx = lines.findIndex((l) => l.toLowerCase().includes(needle));
      const lineNum = lineIdx + 1;
      const section = findSection(sections, lineNum);
      present.push({
        keyword,
        frequency,
        line: lineNum,
        location: section ? `${section} · Line ${lineNum}` : `Line ${lineNum}`,
        section,
        matchStrength: 'exact',
      });
      continue;
    }

    // 2) Synonym match: a known alias of the keyword appears (e.g. job says
    //    "JavaScript" and resume says "JS"). Counts at 75% weight.
    const synMatch = findSynonymMatch(needle, lines, resumeLower);
    if (synMatch) {
      const lineNum = synMatch.lineIdx + 1;
      const section = findSection(sections, lineNum);
      present.push({
        keyword,
        frequency,
        line: lineNum,
        location: section ? `${section} · Line ${lineNum}` : `Line ${lineNum}`,
        section,
        matchStrength: 'synonym',
      });
      continue;
    }

    // 3) Partial match: the stem of the keyword appears (e.g. "engineering"
    //    in the job while "engineer" is in the resume). 50% weight.
    const keywordStem = stem(needle);
    const partialLineIdx = lines.findIndex((l) => {
      const lineLower = l.toLowerCase();
      const lineTokens = lineLower.split(/\s+/);
      return lineTokens.some((t) => stem(t.replace(/\.+$/, '')) === keywordStem);
    });

    if (partialLineIdx >= 0 && keywordStem.length >= 4) {
      const lineNum = partialLineIdx + 1;
      const section = findSection(sections, lineNum);
      present.push({
        keyword,
        frequency,
        line: lineNum,
        location: section ? `${section} · Line ${lineNum}` : `Line ${lineNum}`,
        section,
        matchStrength: 'partial',
      });
    } else {
      missing.push({ keyword, frequency });
    }
  }

  // Generate suggestions for missing keywords.
  const suggestions: KeywordSuggestion[] = missing
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 5)
    .map((k) => {
      const { section, reason } = suggestSection(k.keyword);
      return { keyword: k.keyword, frequency: k.frequency, suggestedSection: section, reason };
    });

  // ATS score = matched weight / total weight.
  // Weight tiers: exact = 1.0, synonym = 0.75, partial = 0.5.
  const WEIGHT: Record<MatchStrength, number> = {
    exact: 1,
    synonym: 0.75,
    partial: 0.5,
  };
  const totalWeight = jobKeywords.reduce((sum, k) => sum + k.frequency, 0) || 1;
  const matchedWeight = present.reduce(
    (sum, k) => sum + k.frequency * WEIGHT[k.matchStrength],
    0
  );
  const score = Math.round((matchedWeight / totalWeight) * 100);

  return {
    score,
    present,
    missing: missing.sort((a, b) => b.frequency - a.frequency),
    suggestions,
    totalKeywords: jobKeywords.length,
  };
}

/** Convenience: run the full pipeline (extract + score) in one call. */
export function analyze(resumeText: string, jobDescription: string): ScoreResult {
  const jobKeywords = extractKeywords(jobDescription);
  return scoreResume(resumeText, jobKeywords);
}

/** Color band for a given score — used across the UI. */
export function scoreBand(score: number): {
  label: string;
  tone: 'low' | 'mid' | 'high';
} {
  if (score < 40) return { label: 'Needs Work', tone: 'low' };
  if (score <= 70) return { label: 'Getting There', tone: 'mid' };
  return { label: 'Strong Match', tone: 'high' };
}
