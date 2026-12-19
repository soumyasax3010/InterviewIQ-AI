// Deliberately narrow checks for literal mentions of a single named skill.
// Compound requirements, unfamiliar terms, and qualifications need human review.
const EXACT_SKILLS = [
  'React Native', 'React.js', 'React', 'Kubernetes', 'Docker', 'JavaScript',
  'TypeScript', 'Node.js', 'Python', 'Java', 'MongoDB', 'PostgreSQL', 'SQL',
  'AWS', 'CI/CD', 'REST API', 'REST APIs', 'GraphQL',
];
const RELATED_TERMS = {
  react: /\bReact(?:\s+(?:Native|Router)|\.js\b)/i,
  'react.js': /\bReact\b/i,
  kubernetes: /\bK8s\b/i,
  'rest api': /\b(?:API|APIs|REST)\b/i,
  'rest apis': /\b(?:API|APIs|REST)\b/i,
};
const REQUIREMENTS_HEADING = /^(?:(?:minimum|preferred|required|basic|technical|desired|essential) )?(?:requirements|qualifications|skills)$|^(?:what you(?:’|')ll need|what you bring|must-haves|nice-to-haves)$/i;
const OTHER_HEADING = /^(?:about(?: us| the role)?|responsibilities|what you(?:’|')ll do|benefits|compensation|how to apply|overview)$/i;
const BULLET = /^(?:[•▪●◦*–—-]|\d+[.)])\s+/;
const NON_EVIDENCE = /\b(?:no|not|never|without|lack(?:s|ing)?|unfamiliar|learning|plan(?:s|ning)? to|want(?:s)? to|interested in|exposure to)\b/i;

export function normalizeEvidenceText(text) {
  return text.normalize('NFC').replace(/\s+/gu, ' ').trim();
}

export function extractRequirements(text) {
  const lines = text.split(/\r\n?|\n/).map((line) => line.trim());
  const hasRequirementSection = lines.some((line) => REQUIREMENTS_HEADING.test(line.replace(/:$/, '')));
  const requirements = [];
  let active = !hasRequirementSection;
  let bulletOpen = false;

  for (const line of lines) {
    const heading = line.replace(/:$/, '');
    if (REQUIREMENTS_HEADING.test(heading) || OTHER_HEADING.test(heading)) {
      active = REQUIREMENTS_HEADING.test(heading);
      bulletOpen = false;
    } else if (!line) {
      bulletOpen = false;
    } else if (active && BULLET.test(line)) {
      requirements.push(line.replace(BULLET, ''));
      bulletOpen = true;
    } else if (active && bulletOpen) {
      requirements[requirements.length - 1] += ` ${line}`;
    } else if (active) {
      requirements.push(line);
    }
  }

  return requirements;
}

export function getRequirementSkill(requirement) {
  const name = normalizeEvidenceText(requirement)
    .replace(/^(?:(?:hands-on |practical )?experience (?:with|in|using)|knowledge of|familiarity with|proficiency in)\s+/i, '')
    .replace(/[.!;:]$/, '').trim().toLowerCase();
  return EXACT_SKILLS.find((skill) => skill.toLowerCase() === name);
}

function exactTermPattern(skill) {
  const escaped = skill.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
  const suffix = skill === 'React' ? '(?!\\s+(?:Native|Router)\\b)' : '';
  return new RegExp(`(?<![\\p{L}\\p{N}_.-])${escaped}(?![\\p{L}\\p{N}_-]|\\.[\\p{L}\\p{N}])${suffix}`, 'iu');
}

export function matchJobRequirements(requirements, resumeText) {
  const normalizedResume = normalizeEvidenceText(resumeText);
  const quotes = resumeText.split(/\r\n?|\n/).map(normalizeEvidenceText).filter(Boolean);

  return requirements.map((requirement) => {
    const skill = getRequirementSkill(requirement);
    if (!skill) {
      return { requirement, status: 'Needs review', detail: 'This wording needs a manual check. A related keyword alone does not establish the requirement.' };
    }

    const term = exactTermPattern(skill);
    const searchable = (quote) => quote.replace(/(?:https?:\/\/|www\.)\S+/gi, '');
    const matchingQuotes = quotes.filter((quote) => term.test(searchable(quote)));
    const quote = matchingQuotes.find((line) => !NON_EVIDENCE.test(line) && normalizedResume.includes(line));
    if (quote) {
      return { requirement, status: 'Evidence found', detail: `Exact term match: ${skill}. The quote shows what the résumé states.`, quote };
    }

    const related = RELATED_TERMS[skill.toLowerCase()];
    if (matchingQuotes.length || (related && quotes.some((line) => related.test(searchable(line))))) {
      const detail = matchingQuotes.length
        ? 'The exact term appears in a context that needs review.'
        : 'A related term appears. The relationship is inferred and needs review.';
      return { requirement, status: 'Needs review', detail };
    }

    return { requirement, status: 'No evidence found', detail: `No explicit mention of ${skill} was found in the extracted résumé text.` };
  });
}
