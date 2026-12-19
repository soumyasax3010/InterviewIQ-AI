import { getRequirementSkill, normalizeEvidenceText } from './jobDescriptionMatch.mjs';

const FOUND = 'Evidence found';
const REVIEW = 'Needs review';
const ABSENT = 'No evidence found';

// The match result comes from the matcher. Recheck its quote against the
// current document before carrying it to another page.
export function createRequirementFocus(result, resumeText) {
  const requirement = result?.requirement?.trim();
  if (!requirement || ![FOUND, REVIEW, ABSENT].includes(result.status)) return null;

  if (result.status !== FOUND) return { requirement, status: result.status };

  const quote = normalizeEvidenceText(result.quote || '');
  if (!quote || !normalizeEvidenceText(resumeText || '').includes(quote)) {
    return { requirement, status: REVIEW };
  }

  return { requirement, status: FOUND, quote };
}

export function getRequirementStarter(focus) {
  if (!focus) return '';
  if (focus.kind === 'star') return focus.openingQuestion;
  if (focus.status === FOUND && focus.quote) {
    return 'What decision did you make in the work described in the résumé quote above, and what trade-off did you consider?';
  }
  if (focus.status === ABSENT) {
    const skill = getRequirementSkill(focus.requirement);
    return skill
      ? `In a hypothetical project using ${skill}, what core concepts would you rely on and why?`
      : 'How would you approach this requirement in a hypothetical project, and what fundamentals would guide you?';
  }
  return 'What experience, if any, do you have with this requirement, and what was your role?';
}

export function buildFocusedAnswerInput(focus, answer) {
  return JSON.stringify({
    requirement: focus.kind === 'star' ? 'Behavioral STAR practice' : focus.requirement,
    matchStatus: focus.kind === 'star' ? 'Story practice' : focus.status,
    openingQuestion: getRequirementStarter(focus),
    candidateAnswer: answer,
  });
}
