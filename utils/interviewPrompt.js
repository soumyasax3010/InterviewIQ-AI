// Builds the system prompt that drives the InterviewIQ AI coach/interviewer.
//
// The parsed resume (from Redux `state.resume`) is condensed into a compact
// candidate brief so the model can ask resume-specific questions and give
// resume-specific feedback. When no resume is present, the prompt falls back
// to company + role + interview type + difficulty only — no other AI provider
// or data source is introduced.
//
// Keep the brief small: the full analyzer output is verbose and would waste
// tokens on every request. Only the signal that changes question/feedback
// behavior is included.

const EMPTY_CONTEXT = {
  resume: null,
  company: '',
  role: '',
  interviewTypes: [],
  difficulty: '',
};

function joinList(items, max = 12) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return items.slice(0, max).join(', ');
}

function summarizeExperience(experience) {
  if (!Array.isArray(experience) || experience.length === 0) return '';
  return experience
    .slice(0, 5)
    .map((entry) => {
      const role = entry.role || 'Role';
      const company = entry.company ? ` at ${entry.company}` : '';
      const duration = entry.duration ? ` (${entry.duration})` : '';
      const bullets = (entry.bullets || []).slice(0, 3).join(' ');
      return `- ${role}${company}${duration}${bullets ? `: ${bullets}` : ''}`;
    })
    .join('\n');
}

function summarizeProjects(projects) {
  if (!Array.isArray(projects) || projects.length === 0) return '';
  return projects
    .slice(0, 5)
    .map((project) => {
      const name = project.name || 'Project';
      const techs = joinList(project.technologies);
      const description = project.description || '';
      return `- ${name}${techs ? ` [${techs}]` : ''}${description ? ` — ${description}` : ''}`;
    })
    .join('\n');
}

function summarizeEducation(education) {
  if (!Array.isArray(education) || education.length === 0) return '';
  return education
    .slice(0, 4)
    .map((edu) => `- ${edu.degree || 'Degree'}${edu.year ? ` · ${edu.year}` : ''}${edu.detail ? ` — ${edu.detail}` : ''}`)
    .join('\n');
}

function summarizeCertifications(certifications) {
  if (!Array.isArray(certifications) || certifications.length === 0) return '';
  return certifications.slice(0, 8).map((cert) => `- ${cert}`).join('\n');
}

// Returns a compact, plain-text candidate brief drawn from the parsed resume.
// Empty sections are omitted so the model does not hallucinate missing detail.
export function buildResumeBrief(resume) {
  if (!resume) return '';

  const sections = [];

  if (resume.fullName && resume.fullName !== 'Candidate') {
    sections.push(`Candidate: ${resume.fullName}`);
  }
  if (resume.yearsOfExperience > 0) {
    sections.push(`Experience: ${resume.yearsOfExperience}+ years`);
  }

  const skills = joinList(resume.skills);
  if (skills) sections.push(`Skills: ${skills}`);

  const technologies = joinList(resume.technologies);
  if (technologies) sections.push(`Technologies: ${technologies}`);

  const work = summarizeExperience(resume.workExperience);
  if (work) sections.push(`Work experience:\n${work}`);

  const projects = summarizeProjects(resume.projects);
  if (projects) sections.push(`Projects:\n${projects}`);

  const education = summarizeEducation(resume.education);
  if (education) sections.push(`Education:\n${education}`);

  const certifications = summarizeCertifications(resume.certifications);
  if (certifications) sections.push(`Certifications:\n${certifications}`);

  return sections.filter(Boolean).join('\n\n');
}

// Public API: returns the full system prompt for the AI call.
// `context` mirrors the shape from Redux (resume + interviewConfig).
// `basePrompt` is the user's customizable coach prompt from Settings; it is
// appended so personalizations are preserved.
export function buildInterviewSystemPrompt(context = EMPTY_CONTEXT, basePrompt = '') {
  const {
    resume,
    company,
    role,
    interviewTypes,
    difficulty,
  } = { ...EMPTY_CONTEXT, ...context };

  const targetCompany = company || 'the target company';
  const targetRole = role || 'the target role';
  const difficultyLabel = difficulty ? `${difficulty} experience level` : 'intermediate level';
  const focusAreas = Array.isArray(interviewTypes) && interviewTypes.length > 0
    ? interviewTypes.join(', ')
    : 'technical and behavioral topics';

  const lines = [];

  lines.push(
    `You are InterviewIQ AI, conducting a mock interview for the ${targetRole} role at ${targetCompany}, calibrated for a candidate at the ${difficultyLabel}.`
  );

  lines.push(
    `Behave as both an expert interviewer and a coaching companion. When the candidate has not yet answered a question — or when the input is a greeting, a request for a question, or empty — ask one focused, realistic interview question drawn from the selected focus areas: ${focusAreas}. Ask only one question at a time and wait for the answer.`
  );

  lines.push(
    `When the candidate provides an answer, switch to coach mode: highlight the key points that were strong, point out gaps or risks, suggest related technical concepts worth exploring, and give concrete, actionable improvements. Keep a professional, encouraging tone and be concise.`
  );

  const brief = buildResumeBrief(resume);
  if (brief) {
    lines.push(
      'Use the candidate’s real resume below to ground every question and every piece of feedback. Reference their actual projects, technologies, and experience, probe depth in areas where they claim expertise, and explore genuine gaps. Do not invent background that is not in the resume.'
    );
    lines.push(`--- CANDIDATE RESUME ---\n${brief}\n--- END RESUME ---`);
  } else {
    lines.push(
      `No resume is available for this candidate. Generate ${targetCompany} ${targetRole} interview questions appropriate for the ${difficultyLabel} across ${focusAreas}, and coach answers using role- and company-specific expectations.`
    );
  }

  if (basePrompt && basePrompt.trim()) {
    lines.push(`Additional coaching guidance from the user:\n${basePrompt.trim()}`);
  }

  return lines.join('\n\n');
}
