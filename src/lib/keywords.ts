/**
 * ATS Match — client-side keyword extraction & resume scoring.
 *
 * ZERO server round-trips. ZERO external API calls. The user's resume text and
 * job description never leave the browser. This module is the entire product.
 *
 * Performance target: < 100ms on a typical 500-word job description.
 */

// Lucene English stop words (MIT/Apache-licensed) + common resume filler.
// ~500 entries keeps the candidate set focused on meaningful skill tokens.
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
  // Common single letters / numerals noise
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'first', 'second', 'third',
]);

export interface Keyword {
  keyword: string;
  frequency: number;
}

export interface PresentKeyword extends Keyword {
  location: string;
  line: number;
}

export type MissingKeyword = Keyword;

export interface ScoreResult {
  score: number;
  present: PresentKeyword[];
  missing: MissingKeyword[];
  totalKeywords: number;
}

/**
 * Extract ranked keywords (unigrams + meaningful bigrams/trigrams) from a block
 * of text. Returns the top ~30 candidates sorted by descending frequency.
 */
export function extractKeywords(text: string): Keyword[] {
  // Step 1: lowercase, strip punctuation, split into tokens
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  // Step 2: filter stop words (keep tokens > 2 chars; allow '#' for c#, .net)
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
  const candidates = [...counts.entries()]
    .filter(([k, v]) => (k.includes(' ') ? v >= 2 : v >= 1))
    .filter(([k]) => {
      // drop phrases that contain a trailing/leading noise token edge case
      const parts = k.split(' ');
      return parts.every((p) => p.length > 1 || p === 'c#' || p === 'r');
    })
    .sort((a, b) => b[1] - a[1]);

  // Step 6: deduplicate — if 'machine learning' is kept, drop standalone
  // 'machine' and 'learning'. Walk in frequency order so the most specific
  // phrase wins.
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

/**
 * Score a resume against the job-posting keywords. Pure string matching — no
 * AI, no fuzzy logic, fully transparent and reproducible.
 */
export function scoreResume(
  resumeText: string,
  jobKeywords: Keyword[]
): ScoreResult {
  const resumeLower = resumeText.toLowerCase();
  const lines = resumeText.split('\n');
  const present: PresentKeyword[] = [];
  const missing: MissingKeyword[] = [];

  for (const { keyword, frequency } of jobKeywords) {
    const needle = keyword.toLowerCase();
    if (resumeLower.includes(needle)) {
      const lineIdx = lines.findIndex((l) =>
        l.toLowerCase().includes(needle)
      );
      present.push({
        keyword,
        frequency,
        line: lineIdx + 1,
        location: lineIdx >= 0 ? `Line ${lineIdx + 1}` : 'Document',
      });
    } else {
      missing.push({ keyword, frequency });
    }
  }

  // ATS score = matched weight / total weight (frequency-weighted coverage).
  const totalWeight = jobKeywords.reduce((sum, k) => sum + k.frequency, 0) || 1;
  const matchedWeight = present.reduce((sum, k) => sum + k.frequency, 0);
  const score = Math.round((matchedWeight / totalWeight) * 100);

  return {
    score,
    present,
    missing: missing.sort((a, b) => b.frequency - a.frequency),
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
