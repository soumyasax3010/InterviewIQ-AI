// Offline resume analyzer — pure heuristics, no network, no LLM.
// Given plain text extracted from a resume, produces structured candidate
// data plus a transparent ATS breakdown. Every score is derived from
// concrete signals in the text so the numbers are explainable.

const CATEGORY_KEYWORDS = {
  programmingLanguages: [
    'javascript', 'typescript', 'js', 'ts', 'python', 'java', 'c++', 'c#', 'c',
    'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'r',
    'matlab', 'perl', 'dart', 'objective-c', 'shell', 'bash', 'powershell',
    'elixir', 'clojure', 'haskell', 'lua', 'solidity',
  ],
  frameworks: [
    'react', 'react.js', 'reactjs', 'next.js', 'nextjs', 'next', 'angular',
    'vue', 'vue.js', 'vuejs', 'nuxt', 'svelte', 'node', 'node.js', 'nodejs',
    'express', 'express.js', 'expressjs', 'django', 'flask', 'fastapi',
    'spring', 'spring boot', 'spring-boot', 'rails', 'ruby on rails',
    'laravel', 'redux', 'redux toolkit', 'jquery', 'bootstrap', 'tailwind',
    'tailwindcss', 'tailwind css', 'material-ui', 'material ui', 'mui', 'chakra ui',
    'electron', 'react native', 'flutter', 'ember', 'gatsby', 'remix',
    'asp.net', '.net', '.net core', 'dotnet', 'graphql', 'apollo',
    'express.js', 'hapi', 'nestjs', 'nest.js',
  ],
  databases: [
    'mysql', 'postgresql', 'postgres', 'psql', 'mongodb', 'mongo', 'redis',
    'sqlite', 'oracle', 'sql server', 'sqlserver', 'mssql', 'dynamodb',
    'cassandra', 'elasticsearch', 'firebase', 'firestore', 'supabase',
    'mariadb', 'cockroachdb', 'neo4j', 'influxdb', 'prisma', 'mongoose',
    'sequelize', 'typeorm',
  ],
  cloud: [
    'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'google cloud platform',
    'heroku', 'vercel', 'netlify', 'digitalocean', 'linode', 'cloudflare',
    's3', 'ec2', 'lambda', 'cloudfront', 'firebase hosting', 'azure functions',
  ],
  devops: [
    'docker', 'kubernetes', 'k8s', 'jenkins', 'ci/cd', 'cicd', 'github actions',
    'gitlab ci', 'gitlab', 'terraform', 'ansible', 'helm', 'prometheus',
    'grafana', 'nginx', 'circleci', 'argocd', 'vagrant', 'puppet', 'chef',
    'travis ci', 'travis', 'bash', 'shell scripting',
  ],
  aiml: [
    'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'sklearn', 'pandas',
    'numpy', 'opencv', 'huggingface', 'hugging face', 'langchain', 'llm',
    'llms', 'nlp', 'natural language processing', 'machine learning',
    'deep learning', 'neural network', 'neural networks', 'transformers',
    'transformer', 'reinforcement learning', 'computer vision', 'xgboost',
    'lightgbm', 'word2vec', 'gensim', 'spacy', 'nltk', 'matplotlib', 'seaborn',
  ],
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'npm', 'yarn', 'pnpm', 'webpack',
    'vite', 'babel', 'eslint', 'prettier', 'jest', 'vitest', 'mocha', 'chai',
    'cypress', 'selenium', 'playwright', 'junit', 'postman', 'insomnia',
    'jira', 'confluence', 'trello', 'figma', 'adobe xd', 'slack', 'notion',
    'storybook', 'rollup', 'esbuild', 'turbo', 'nx', 'swagger', 'openapi',
  ],
};

const ACTION_VERBS = [
  'developed', 'built', 'designed', 'implemented', 'engineered', 'architected',
  'created', 'launched', 'led', 'owned', 'drove', 'optimized', 'improved',
  'reduced', 'increased', 'automated', 'migrated', 'integrated', 'deployed',
  'scaled', 'refactored', 'revamped', 'spearheaded', 'established', 'delivered',
  'shipped', 'maintained', 'debugged', 'mentored', 'collaborated', 'researched',
  'analyzed', 'streamlined', 'accelerated', 'orchestrated', 'pioneered',
  'championed', 'overhauled', 'crafted', 'authored', 'standardized',
];

const DEGREE_KEYWORDS = [
  'phd', 'ph.d', 'doctorate', 'master', 'm.s.', 'ms', 'm.sc', 'm.tech', 'mtech',
  'm.e.', 'meng', 'mba', 'bachelor', 'b.s.', 'bs', 'b.sc', 'b.tech', 'btech',
  'b.e.', 'beng', 'bca', 'mca', 'associate', 'diploma',
];

// Lines that should never be treated as a person's name.
const NAME_BLOCKLIST = [
  'resume', 'curriculum vitae', 'cv', 'profile', 'portfolio',
  'email', 'phone', 'address', 'linkedin', 'github',
];

const SECTION_ALIASES = {
  experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'career', 'career history', 'work'],
  education: ['education', 'education & training', 'academic', 'academics', 'academic background'],
  skills: ['skills', 'technical skills', 'core skills', 'key skills', 'technologies', 'technical expertise', 'tech stack', 'skill set', 'competencies'],
  projects: ['projects', 'personal projects', 'academic projects', 'notable projects', 'key projects', 'project experience'],
  certifications: ['certifications', 'certificates', 'certification', 'license', 'licenses', 'courses', 'training & certifications', 'professional development'],
  summary: ['summary', 'professional summary', 'objective', 'career objective', 'profile', 'professional profile', 'about me', 'about'],
};

const BULLET_PREFIXES = ['-', '•', '*', '–', '—', '►', '▪', '◦', '•'];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const LINKEDIN_RE = /linkedin\.com\/(?:in\/|pub\/|profile\/)?[A-Za-z0-9_%\-]+/i;
const GITHUB_RE = /github\.com\/[A-Za-z0-9_%\-]+/i;
const URL_RE = /https?:\/\/(?!([a-z0-9-]*\.)?(?:linkedin|github|gitlab|twitter|x|facebook|instagram|medium|leetcode)\.com)[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s)]*)?/i;
const YEAR_RE = /\b(19\d{2}|20\d{2})\b/g;
const EXPLICIT_YEARS_RE = /(\d{1,2})\+?\s+years?(?:\s+of\s+(?:professional\s+)?(?:experience|exp))?/i;

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchKeyword(haystack, keyword) {
  // Word-boundary aware; allow common separators inside multi-word keywords.
  const pattern = escapeRegex(keyword).replace(/\\\s+/g, '[\\s.-]*');
  return new RegExp(`(^|[^a-z+#.])${pattern}([^a-z+#.]|$)`, 'i').test(haystack);
}

function uniq(arr) {
  return [...new Set(arr.filter(Boolean))];
}

function normalizeName(raw) {
  return raw.replace(/\s+/g, ' ').trim();
}

function looksLikeName(line) {
  const cleaned = line.replace(/[^A-Za-z .'-]/g, '').trim();
  if (!cleaned) return false;
  if (cleaned.length < 4 || cleaned.length > 45) return false;
  const words = cleaned.split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;
  if (words.length > 1 && words.every((w) => w.length === 1)) return false;
  // Each word should be mostly alphabetic.
  return words.every((w) => /^[A-Za-z.'-]+$/.test(w));
}

function extractContact(text) {
  const emailMatch = text.match(EMAIL_RE);
  const email = emailMatch ? emailMatch[0].toLowerCase() : '';

  const linkedinMatch = text.match(LINKEDIN_RE);
  const linkedin = linkedinMatch ? `https://${linkedinMatch[0].toLowerCase()}` : '';

  const githubMatch = text.match(GITHUB_RE);
  const github = githubMatch ? `https://${githubMatch[0].toLowerCase()}` : '';

  const urlMatch = text.match(URL_RE);
  const portfolio = urlMatch ? urlMatch[0] : '';

  // Phone: candidate substrings with separators; validate digit count.
  let phone = '';
  const phoneCandidates = text.match(/(\+?\d[\d\s().-]{8,}\d)/g) || [];
  for (const candidate of phoneCandidates) {
    const digits = candidate.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) continue;
    // Avoid matching 4-digit years embedded in text.
    if (/^(19|20)/.test(digits) && digits.length === 4) continue;
    phone = candidate.trim();
    break;
  }

  return { email, phone, linkedin, github, portfolio };
}

function extractName(text, contact) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i];
    const lower = line.toLowerCase();
    if (NAME_BLOCKLIST.some((term) => lower.includes(term))) continue;
    if (EMAIL_RE.test(line)) continue;
    if (line.match(/https?:\/\//i)) continue;
    if (line.match(/\d{3,}/)) continue; // phone/date heavy
    if (looksLikeName(line)) return normalizeName(line.replace(/[^A-Za-z .'-]/g, ''));
  }
  // Fallback: derive from email local part.
  if (contact.email) {
    const local = contact.email.split('@')[0];
    const cleaned = local
      .replace(/[._\d]+/g, ' ')
      .replace(/\b(admin|info|contact|resume|cv)\b/gi, '')
      .trim();
    if (cleaned && /^[A-Za-z .'-]+$/.test(cleaned)) {
      const name = cleaned.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      if (name.length >= 4 && name.length <= 45) return name;
    }
  }
  return 'Candidate';
}

const LABEL_MAP = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  graphql: 'GraphQL',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  node: 'Node.js',
  'react.js': 'React',
  reactjs: 'React',
  react: 'React',
  'next.js': 'Next.js',
  nextjs: 'Next.js',
  next: 'Next.js',
  'vue.js': 'Vue',
  vuejs: 'Vue',
  vue: 'Vue',
  'express.js': 'Express',
  expressjs: 'Express',
  express: 'Express',
  golang: 'Go',
  go: 'Go',
  'spring-boot': 'Spring Boot',
  'spring boot': 'Spring Boot',
  tailwindcss: 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  tailwind: 'Tailwind CSS',
  'material-ui': 'Material UI',
  'material ui': 'Material UI',
  mui: 'Material UI',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  mongodb: 'MongoDB',
  mongo: 'MongoDB',
  kubernetes: 'Kubernetes',
  k8s: 'Kubernetes',
  aws: 'AWS',
  'amazon web services': 'AWS',
  gcp: 'GCP',
  'google cloud': 'Google Cloud',
  'google cloud platform': 'Google Cloud',
  'ci/cd': 'CI/CD',
  cicd: 'CI/CD',
  'github actions': 'GitHub Actions',
  github: 'GitHub',
  gitlab: 'GitLab',
  'c++': 'C++',
  'c#': 'C#',
  c: 'C',
  'ci/cd': 'CI/CD',
};

function normalizeLabel(kw) {
  if (LABEL_MAP[kw]) return LABEL_MAP[kw];
  return kw.charAt(0).toUpperCase() + kw.slice(1);
}

function categorizeSkills(text) {
  const lower = ` ${text.toLowerCase()} `;
  const found = {};
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    // Label first, then dedupe — different raw spellings ("tailwindcss",
    // "tailwind css") can map to the same display label.
    found[category] = uniq(keywords.filter((kw) => matchKeyword(lower, kw)).map(normalizeLabel));
  }
  const labeled = found;
  const technologies = uniq([
    ...labeled.programmingLanguages,
    ...labeled.frameworks,
    ...labeled.databases,
    ...labeled.cloud,
    ...labeled.devops,
    ...labeled.aiml,
  ]);
  const skills = uniq([...technologies, ...labeled.tools]);
  return { ...labeled, technologies, skills };
}

// Split text into { heading, lines } blocks based on detected headings.
function getSectionMap(text) {
  const lines = text.split(/\r?\n/);
  const sections = {};
  let currentKey = null;
  let buffer = [];

  const flush = () => {
    if (currentKey) sections[currentKey] = (sections[currentKey] || []).concat(buffer);
    buffer = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (currentKey) buffer.push('');
      continue;
    }
    const normalized = line.replace(/[:\-–—]+$/, '').trim().toLowerCase();
    let matchedKey = null;
    for (const [key, aliases] of Object.entries(SECTION_ALIASES)) {
      for (const alias of aliases) {
        if (normalized === alias || normalized.startsWith(alias + ' ') || normalized.startsWith(alias + ':')) {
          // Heading lines are short and not full sentences.
          if (normalized.length <= 45 && !normalized.match(/[.?!]/)) {
            matchedKey = key;
            break;
          }
        }
      }
      if (matchedKey) break;
    }
    if (matchedKey) {
      flush();
      currentKey = matchedKey;
      buffer = [];
    } else if (currentKey) {
      buffer.push(line);
    }
  }
  flush();
  return sections;
}

function splitIntoBlocks(lines) {
  const blocks = [];
  let current = [];
  for (const line of lines) {
    if (line.trim() === '') {
      if (current.length) blocks.push(current);
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length) blocks.push(current);
  return blocks;
}

function isBullet(line) {
  return BULLET_PREFIXES.some((p) => line.startsWith(p)) || /^[a-z]{1,3}[\)\.]\s+/i.test(line);
}

function cleanBullet(line) {
  return line
    .replace(/^[\s\-•*–—►▪◦]+/, '')         // symbol bullets
    .replace(/^\d{1,3}[\)\.]\s+/, '')         // "1. " / "12) "
    .replace(/^[a-z]\)\s+/i, '')              // "a) " enumeration
    .trim();
}

function extractDateRange(text) {
  const months = 'jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec';
  const rangeRe = new RegExp(
    `(?:(${months})[a-z]*\\.?\\s+)?(19\\d{2}|20\\d{2}|present|current|now)[\\s\\-–—to]*(?:(${months})[a-z]*\\.?\\s+)?(19\\d{2}|20\\d{2}|present|current|now)?`,
    'i'
  );
  const m = text.match(rangeRe);
  if (!m) return null;
  const toYear = (val) => {
    if (!val) return null;
    if (/^(present|current|now)$/i.test(val)) return new Date().getFullYear();
    return parseInt(val, 10);
  };
  const start = toYear(m[2]);
  const end = toYear(m[4] || m[2]);
  if (start == null) return null;
  return { start, end: end || start, raw: m[0].trim() };
}

function extractExperience(experienceLines) {
  if (!experienceLines?.length) return [];
  const blocks = splitIntoBlocks(experienceLines);
  return blocks.map((block) => {
    const header = block[0] || '';
    const rest = block.slice(1);
    const bullets = rest.filter(isBullet).map(cleanBullet).filter(Boolean);
    const date = extractDateRange(header) || extractDateRange(rest.join(' '));
    // Split "Role | Company" or "Role at Company" or "Role, Company".
    let role = header;
    let company = '';
    const splitMatch = header.split(/\s+[|·•at@]+\s+|,\s+/);
    if (splitMatch.length >= 2) {
      role = splitMatch[0].replace(/[-–—].*$/, '').trim();
      company = splitMatch.slice(1).join(' ').replace(extractDateRange(header)?.raw || '', '').replace(/[|\-–—].*$/, '').trim();
    }
    return {
      role: role.replace(date?.raw || '', '').trim() || header.replace(date?.raw || '', '').trim(),
      company: company.replace(date?.raw || '', '').trim(),
      duration: date?.raw || '',
      startYear: date?.start || null,
      endYear: date?.end || null,
      bullets,
      summary: block.join(' ').trim(),
    };
  }).filter((e) => e.role || e.company || e.bullets.length);
}

function estimateYearsOfExperience(text, experience) {
  const explicit = text.match(EXPLICIT_YEARS_RE);
  if (explicit) return parseInt(explicit[1], 10);

  // Sum durations from parsed experience entries (do not double-count overlapping years).
  if (experience.length) {
    const ranges = experience
      .map((e) => (e.startYear && e.endYear ? [e.startYear, e.endYear] : null))
      .filter(Boolean);
    if (ranges.length) {
      const union = [];
      for (const [s, e] of ranges.sort((a, b) => a[0] - b[0])) {
        const last = union[union.length - 1];
        if (last && s <= last[1]) last[1] = Math.max(last[1], e);
        else union.push([s, e]);
      }
      const total = union.reduce((acc, [s, e]) => acc + Math.max(0, e - s), 0);
      if (total > 0) return Math.min(40, total);
    }
  }

  // Fallback: span between earliest and latest 4-digit year in the text.
  const years = [...text.matchAll(YEAR_RE)].map((m) => parseInt(m[1], 10));
  const currentYear = new Date().getFullYear();
  const valid = years.filter((y) => y >= 1980 && y <= currentYear);
  if (valid.length >= 2) {
    const span = Math.max(valid) - Math.min(valid);
    if (span > 0) return Math.min(40, span);
  }
  if (experience.length) return Math.min(40, experience.length);
  return 0;
}

function extractEducation(educationLines) {
  if (!educationLines?.length) return [];
  const blocks = splitIntoBlocks(educationLines);
  return blocks.map((block) => {
    const text = block.join(' ').trim();
    const degreeWord = DEGREE_KEYWORDS.find((k) => text.toLowerCase().includes(k));
    const years = [...text.matchAll(YEAR_RE)].map((m) => parseInt(m[1], 10));
    const year = years.length ? Math.max(...years.filter((y) => y <= new Date().getFullYear())) : null;
    return {
      degree: degreeWord ? degreeWord.toUpperCase() : 'Degree',
      detail: text,
      year: year || '',
    };
  });
}

function extractCertifications(certLines) {
  if (!certLines?.length) return [];
  return certLines
    .map((l) => cleanBullet(l).trim())
    .filter((l) => l && l.length > 2);
}

function splitProjectEntries(lines) {
  // Projects are often listed consecutively without blank-line separators.
  // Start a new entry on a title-like line (short, separator punctuation, or
  // containing a link) so multi-project sections parse correctly.
  const entries = [];
  let current = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (current.length) entries.push(current);
      current = [];
      continue;
    }
    const hasUrl = /https?:\/\//.test(line);
    const isTitleLike = !isBullet(line)
      && line.length <= 60
      && !line.endsWith('.')
      && /(- |– |— |: )/.test(line);
    if ((hasUrl || isTitleLike) && current.length) {
      entries.push(current);
      current = [];
    }
    current.push(line);
  }
  if (current.length) entries.push(current);
  return entries;
}

function extractProjects(projectLines, categorized) {
  if (!projectLines?.length) return [];
  const blocks = splitProjectEntries(projectLines);
  return blocks.map((block) => {
    const header = block[0] || '';
    const rest = block.slice(1);
    const description = rest.filter((l) => !isBullet(l)).join(' ').trim();
    const bullets = rest.filter(isBullet).map(cleanBullet).filter(Boolean);
    const fullText = block.join(' ');
    const linkMatch = fullText.match(/https?:\/\/[^\s)]+/);
    const techsFound = uniq(
      categorized.technologies.filter((t) => matchKeyword(fullText.toLowerCase(), t.toLowerCase()))
    );
    return {
      name: header.replace(/[:\-–—|].*$/, '').trim() || 'Project',
      description: description || bullets.join(' '),
      technologies: techsFound,
      link: linkMatch ? linkMatch[0] : '',
    };
  });
}

function hasMetrics(text) {
  return /(\d+%|\$\s?\d|\b\d{2,}\s?(x|k|m\b|users|requests|customers|clients|downloads|revenue|deployments|projects|hours|ms|seconds|minutes))|(\b(over|around|~)\s?\d+)/i.test(text);
}

function computeATS(parsed) {
  const {
    contact, categorized, experience, education, certifications, projects,
    experienceText, hasSummary, sectionHeadings,
  } = parsed;

  // Missing sections — weighted: required (x2) vs optional (x1).
  const required = [
    { key: 'email', label: 'Contact email', ok: Boolean(contact.email), weight: 2 },
    { key: 'phone', label: 'Phone number', ok: Boolean(contact.phone), weight: 2 },
    { key: 'skills', label: 'Skills section', ok: categorized.skills.length > 0, weight: 2 },
    { key: 'experience', label: 'Work experience', ok: experience.length > 0, weight: 2 },
    { key: 'education', label: 'Education', ok: education.length > 0, weight: 2 },
    { key: 'links', label: 'LinkedIn / GitHub', ok: Boolean(contact.linkedin || contact.github), weight: 1 },
    { key: 'summary', label: 'Summary / Objective', ok: hasSummary, weight: 1 },
    { key: 'projects', label: 'Projects', ok: projects.length > 0, weight: 1 },
    { key: 'certifications', label: 'Certifications', ok: certifications.length > 0, weight: 1 },
  ];
  const totalWeight = required.reduce((acc, s) => acc + s.weight, 0);
  const earnedWeight = required.reduce((acc, s) => acc + (s.ok ? s.weight : 0), 0);
  const missingSectionsScore = Math.round((earnedWeight / totalWeight) * 100);
  const missingSections = required.filter((s) => !s.ok).map((s) => s.label);

  // Keyword coverage — distinct technologies.
  const distinctTech = categorized.technologies.length;
  const keywordCoverage = Math.min(100, Math.round(distinctTech * 5));

  // Action verb quality — ratio of achievement bullets that lead with a verb.
  const bulletLines = [
    ...experience.flatMap((e) => e.bullets),
    ...projects.flatMap((p) => (p.description ? [p.description] : [])),
  ];
  const achievementBullets = bulletLines.length
    ? bulletLines
    : experience.map((e) => e.summary).filter(Boolean);
  let actionVerbQuality = 0;
  if (achievementBullets.length) {
    const withVerb = achievementBullets.filter((b) => {
      const firstWord = b.toLowerCase().split(/\s+/)[0] || '';
      return ACTION_VERBS.includes(firstWord) || ACTION_VERBS.some((v) => b.toLowerCase().startsWith(v));
    }).length;
    actionVerbQuality = Math.round((withVerb / achievementBullets.length) * 100);
  }

  // Formatting completeness — concrete, parseable signals.
  const metricsPresent = hasMetrics(experienceText);
  const formattingChecks = [
    { ok: Boolean(contact.email), pts: 15 },
    { ok: Boolean(contact.phone), pts: 15 },
    { ok: Boolean(contact.linkedin || contact.github), pts: 15 },
    { ok: metricsPresent, pts: 20 },
    { ok: sectionHeadings.length >= 3, pts: 15 },
    { ok: education.length > 0, pts: 10 },
    { ok: categorized.skills.length > 0, pts: 10 },
  ];
  const formattingCompleteness = Math.min(100, formattingChecks.reduce((acc, c) => acc + (c.ok ? c.pts : 0), 0));

  // Project strength.
  let projectStrength = 0;
  if (projects.length) {
    const perProject = Math.min(60, projects.length * 20);
    const descBonus = Math.min(20, projects.filter((p) => p.description).length * 7);
    const techBonus = Math.min(10, projects.filter((p) => p.technologies.length).length * 4);
    const linkBonus = Math.min(10, projects.filter((p) => p.link).length * 5);
    projectStrength = Math.min(100, perProject + descBonus + techBonus + linkBonus);
  }

  // Experience strength.
  const years = parsed.yearsOfExperience;
  let experienceStrength = 0;
  if (experience.length || years) {
    experienceStrength = Math.min(100,
      Math.min(40, years * 4) +
      Math.min(30, experience.length * 10) +
      Math.round(actionVerbQuality * 0.15) +
      (metricsPresent ? 15 : 0)
    );
  }

  const resumeScore = Math.round(
    missingSectionsScore * 0.25 +
    keywordCoverage * 0.15 +
    actionVerbQuality * 0.15 +
    formattingCompleteness * 0.15 +
    projectStrength * 0.15 +
    experienceStrength * 0.15
  );

  const atsScore = Math.round(
    formattingCompleteness * 0.4 + missingSectionsScore * 0.35 + keywordCoverage * 0.25
  );
  const atsLabel = atsScore >= 85 ? 'Excellent'
    : atsScore >= 70 ? 'Good'
    : atsScore >= 55 ? 'Fair'
    : 'Needs Improvement';

  return {
    resumeScore,
    atsScore,
    atsLabel,
    missingSections,
    missingSectionsScore,
    keywordCoverage,
    actionVerbQuality,
    formattingCompleteness,
    projectStrength,
    experienceStrength,
  };
}

function buildStrengths(parsed, ats) {
  const out = [];
  const { categorized, contact, experience, projects, yearsOfExperience } = parsed;
  const hasReact = categorized.frameworks.some((f) => /^react$/i.test(f));
  const hasNode = categorized.frameworks.some((f) => /node/i.test(f));
  const hasMongo = categorized.databases.some((d) => /mongo/i.test(d));

  if (hasReact && hasNode && hasMongo) out.push('Strong MERN stack');
  else if (hasReact && hasNode) out.push('Full-stack JavaScript');
  if (projects.length >= 3) out.push('Good project portfolio');
  else if (projects.length >= 1) out.push('Hands-on project experience');
  if (categorized.technologies.length >= 15) out.push('Good technical skill coverage');
  if (categorized.frameworks.length >= 4) out.push('Broad framework coverage');
  if (categorized.cloud.length > 0 && categorized.devops.length > 0) out.push('Cloud & DevOps awareness');
  if (yearsOfExperience >= 3) out.push(`${yearsOfExperience}+ years of experience`);
  if (contact.github) out.push('GitHub presence');
  if (ats.actionVerbQuality >= 70) out.push('Strong action verbs');
  if (ats.formattingCompleteness >= 80) out.push('ATS-friendly formatting');

  return out.slice(0, 4).length ? out.slice(0, 4) : ['Resume parsed successfully'];
}

function buildSuggestions(parsed, ats) {
  const out = [];
  const { categorized, contact, experience, projects, education } = parsed;
  const metricsPresent = hasMetrics(parsed.experienceText);
  const testingTools = ['jest', 'vitest', 'mocha', 'cypress', 'selenium', 'playwright', 'junit'];
  const hasTesting = categorized.tools.some((t) => testingTools.includes(t.toLowerCase()));

  if (!metricsPresent && experience.length) out.push('Add quantified achievements (numbers, percentages, impact)');
  if (ats.actionVerbQuality < 60 && experience.length) out.push('Start bullets with strong action verbs (built, led, optimized)');
  if (projects.length && !projects.some((p) => p.link)) out.push('Include deployment or GitHub links for projects');
  if (!contact.github) out.push('Add a GitHub profile link');
  if (!hasTesting) out.push('Highlight testing experience (Jest, Cypress, etc.)');
  if (!education.length) out.push('Add an education section');
  if (categorized.cloud.length === 0) out.push('Add cloud or deployment experience');
  if (categorized.databases.length === 0) out.push('Mention databases you have worked with');
  if (parsed.yearsOfExperience < 2 && experience.length < 2) out.push('Emphasize internships, projects, and hands-on experience');
  if (!contact.phone) out.push('Add a phone number');
  if (ats.missingSections.includes('Certifications')) out.push('Add relevant certifications');

  return out.slice(0, 4).length ? out.slice(0, 4) : ['Tailor your summary to the target role'];
}

// Main entry point.
export function analyzeResume(text, fileName = '') {
  const cleanedText = (text || '').trim();
  if (!cleanedText) {
    throw new Error('No text could be extracted from this resume. If it is a scanned image, upload a text-based PDF or DOCX.');
  }

  const contact = extractContact(cleanedText);
  const fullName = extractName(cleanedText, contact);
  const categorized = categorizeSkills(cleanedText);
  const sectionMap = getSectionMap(cleanedText);

  const experience = extractExperience(sectionMap.experience || []);
  const education = extractEducation(sectionMap.education || []);
  const certifications = extractCertifications(sectionMap.certifications || []);
  const projects = extractProjects(sectionMap.projects || [], categorized);
  const experienceText = (sectionMap.experience || []).join('\n');
  const hasSummary = Boolean(sectionMap.summary && sectionMap.summary.join('').trim());
  const sectionHeadings = Object.keys(sectionMap).filter((k) => (sectionMap[k] || []).join('').trim());

  const yearsOfExperience = estimateYearsOfExperience(cleanedText, experience);

  const parsed = {
    contact, categorized, experience, education, certifications, projects,
    experienceText, hasSummary, sectionHeadings, yearsOfExperience,
  };

  const ats = computeATS(parsed);
  const strengths = buildStrengths(parsed, ats);
  const suggestions = buildSuggestions(parsed, ats);

  return {
    fileName,
    fullName,
    email: contact.email,
    phone: contact.phone,
    linkedin: contact.linkedin,
    github: contact.github,
    portfolio: contact.portfolio,
    skills: categorized.skills,
    programmingLanguages: categorized.programmingLanguages,
    frameworks: categorized.frameworks,
    databases: categorized.databases,
    cloud: categorized.cloud,
    devops: categorized.devops,
    aiml: categorized.aiml,
    technologies: categorized.technologies,
    workExperience: experience,
    yearsOfExperience,
    education,
    certifications,
    projects,
    ...ats,
    strengths,
    suggestions,
    rawTextLength: cleanedText.length,
  };
}
