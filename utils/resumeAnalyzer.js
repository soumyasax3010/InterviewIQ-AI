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

const SECTION_ALIASES = {
  experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'career', 'career history', 'work'],
  education: ['education', 'education & training', 'academic', 'academics', 'academic background'],
  skills: ['skills', 'technical skills', 'core skills', 'key skills', 'technologies', 'technical expertise', 'tech stack', 'skill set', 'competencies'],
  projects: ['projects', 'personal projects', 'academic projects', 'notable projects', 'key projects', 'project experience'],
  certifications: ['certifications', 'certificates', 'certification', 'license', 'licenses', 'courses', 'training & certifications', 'professional development'],
  other: ['awards', 'publications', 'languages', 'references', 'interests', 'volunteering', 'activities', 'contact'],
  summary: ['summary', 'professional summary', 'objective', 'career objective', 'profile', 'professional profile', 'about me', 'about'],
};

const BULLET_PREFIXES = ['-', '•', '*', '–', '—', '►', '▪', '◦', '•'];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const LINKEDIN_RE = /(?<![\w./-])(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub|profile)\/[A-Za-z0-9_%/-]+/gi;
const GITHUB_RE = /(?<![\w./-])(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*/gi;
const URL_RE = /https?:\/\/[^\s<>()]+/i;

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

function extractContact(text) {
  const singleMatch = (regex, valid = () => true) => {
    const matches = uniq([...text.matchAll(regex)].map(([value]) => value).filter(valid));
    return matches.length === 1 ? matches[0] : '';
  };

  return {
    email: singleMatch(new RegExp(EMAIL_RE.source, 'g')),
    phone: singleMatch(/(?<![\w./-])\+?\d[\d(). \t-]{8,}\d(?![\w./-])/g,
      (value) => /^\d{10,15}$/.test(value.replace(/\D/g, ''))),
    linkedin: singleMatch(LINKEDIN_RE),
    github: singleMatch(GITHUB_RE),
    portfolio: singleMatch(/(?<=^(?:portfolio|website):[ \t]*)(https?:\/\/[^\s]+)[ \t]*$/gim).trim(),
  };
}

function extractName(preamble) {
  const lines = preamble.filter(Boolean);
  const header = lines.find((line) => !/^(?:résumé|resume|curriculum vitae|cv)$/i.test(line));
  if (!header) return '';

  const labeled = header.match(/^(?:full )?name:\s*(.+)$/i);
  if (labeled) return labeled[1];
  if (!lines.slice(1, 5).some((line) => EMAIL_RE.test(line))) return '';
  if (/\b(?:engineer|developer|designer|student|intern|analyst|manager|specialist|consultant|experience)\b/i.test(header)) return '';
  return /^[\p{L}\p{M}.'’\-]+(?:[ \t]+[\p{L}\p{M}.'’\-]+){1,4}$/u.test(header)
    ? header.replace(/[ \t]+/g, ' ')
    : '';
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

function getSectionMap(text) {
  const sections = { preamble: [] };
  let key = 'preamble';

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const [, heading, inline = ''] = line.match(/^([^:]+):\s*(.*)$/) || [];
    const label = (heading || line).replace(/[\s\-–—]+$/, '').toLowerCase();
    const section = Object.entries(SECTION_ALIASES).find(([, aliases]) => aliases.includes(label));

    if (section) {
      key = section[0];
      sections[key] ??= [];
      if (inline) sections[key].push(inline);
    } else {
      sections[key].push(line);
    }
  }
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

// Keep dates and other details in their original position. A block may span
// multiple jobs if the extracted text has no blank line between them.
function extractExperience(lines) {
  return splitIntoBlocks(lines).map(([header, ...details]) => ({
    header,
    details,
    bullets: details.filter(isBullet).map(cleanBullet).filter(Boolean),
    summary: [header, ...details].join(' '),
  }));
}

const CAREER_SPAN = /\d{1,2}(?:\.\d+)?\+?\s+years?(?:\s+(?:and\s+)?\d{1,2}\s+months?)?|\d{1,2}\s+months?/i.source;
const TOTAL_LABEL = /^(?:(?:total|overall|career-wide)\s+(?:(?:professional|work|career)\s+)?experience|experience\s+total|years of experience)\s*:\s*/i;
const LABELED_TOTAL = new RegExp('^(?:' + CAREER_SPAN + ')(?:\\s+of\\s+(?:(?:professional|work|career)\\s+)?experience)?[.!]?$', 'i');
const SUMMARY_TOTAL = new RegExp('^(?:(?:I have|with)\\s+)?(?:' + CAREER_SPAN + ')\\s+of\\s+(?:(?:total|overall)\\s+)?(?:(?:professional|work|career)\\s+)?experience[.!]?$', 'i');
const TOTAL_AMOUNT = new RegExp('^(?:' + CAREER_SPAN + ')', 'i');

function extractExperienceTotal(sections) {
  const overview = [...sections.preamble, ...(sections.summary || [])];
  const candidates = [
    ...overview.filter((line) => SUMMARY_TOTAL.test(line)),
    ...[...overview, ...(sections.experience || [])]
      .filter((line) => TOTAL_LABEL.test(line))
      .map((line) => line.replace(TOTAL_LABEL, ''))
      .filter((line) => LABELED_TOTAL.test(line)),
  ];
  const claims = new Map();

  for (const text of candidates) {
    const [amount] = text.replace(/^(?:I have|with)\s+/i, '').match(TOTAL_AMOUNT);
    const [, count, plus, unit, extraMonths] = amount.match(/(\d+(?:\.\d+)?)(\+?)\s+(years?|months?)(?:\s+(?:and\s+)?(\d+)\s+months?)?/i);
    const months = /^year/i.test(unit) ? Number(count) * 12 + Number(extraMonths || 0) : Number(count);
    const key = String(months) + plus;
    if (!claims.has(key)) claims.set(key, { text, years: months / 12 });
  }

  return claims.size === 1 ? claims.values().next().value : null;
}

function extractProjects(lines, categorized) {
  return splitIntoBlocks(lines).map(([name, ...details]) => {
    const text = [name, ...details].join(' ');
    return {
      name,
      details,
      description: details.join(' '),
      technologies: categorized.technologies.filter((tech) => matchKeyword(text, tech)),
      link: text.match(URL_RE)?.[0] || '',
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
  const years = parsed.yearsOfExperience ?? 0;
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
  const { categorized, contact, projects } = parsed;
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
  if (parsed.yearsOfExperience !== null && parsed.yearsOfExperience < 2 && experience.length < 2) out.push('Emphasize internships, projects, and hands-on experience');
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

  const categorized = categorizeSkills(cleanedText);
  const sectionMap = getSectionMap(cleanedText);
  const contact = extractContact(sectionMap.preamble.join('\n'));
  const fullName = extractName(sectionMap.preamble);

  const experience = extractExperience(sectionMap.experience || []);
  const education = splitIntoBlocks(sectionMap.education || []).map((lines) => ({ detail: lines.join('\n') }));
  const certifications = (sectionMap.certifications || []).filter(Boolean);
  const projects = extractProjects(sectionMap.projects || [], categorized);
  const experienceText = (sectionMap.experience || []).join('\n');
  const hasSummary = Boolean(sectionMap.summary && sectionMap.summary.join('').trim());
  const sectionHeadings = Object.keys(sectionMap).filter((key) => key !== 'preamble' && sectionMap[key].some(Boolean));

  const experienceTotal = extractExperienceTotal(sectionMap);
  const yearsOfExperience = experienceTotal?.years ?? null;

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
    statedSkills: (sectionMap.skills || []).filter(Boolean),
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
    statedExperienceTotal: experienceTotal?.text ?? '',
    education,
    certifications,
    projects,
    ...ats,
    strengths,
    suggestions,
    rawTextLength: cleanedText.length,
  };
}
