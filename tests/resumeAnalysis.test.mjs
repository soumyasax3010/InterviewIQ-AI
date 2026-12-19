import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeResume } from '../utils/resumeAnalyzer.js';
import { buildResumeBrief } from '../utils/interviewPrompt.js';

const internshipResume = `Amélie O’Neill
Amelie.O'Neill@example.test

Skills: Python, SQL

Work Experience
Software Engineering Intern | Fable-Labs, Inc.
Jun 2024 – Aug 2024
• Built a Python tool.

Education
B.Sc. in Computing — Fictional College
September 2017 – May 2021

Projects
Atlas: Maps for Mars | 2023
Used Python to plot routes.

Certifications
• Fictional Cloud Practitioner (2022)`;

test('a short internship and multi-year education do not establish a career total', () => {
  const resume = analyzeResume(internshipResume);
  assert.equal(resume.yearsOfExperience, null);
  assert.equal(resume.statedExperienceTotal, '');
  assert.equal(resume.fullName, 'Amélie O’Neill');
  assert.equal(resume.workExperience[0].header, 'Software Engineering Intern | Fable-Labs, Inc.');
  assert.equal(resume.workExperience[0].details[0], 'Jun 2024 – Aug 2024');
  assert.equal(resume.education[0].detail, 'B.Sc. in Computing — Fictional College\nSeptember 2017 – May 2021');
  assert.equal(resume.projects[0].name, 'Atlas: Maps for Mars | 2023');
  assert.equal(resume.certifications[0], '• Fictional Cloud Practitioner (2022)');
  const brief = buildResumeBrief(resume);
  assert.match(brief, /Jun 2024 – Aug 2024/);
  assert.match(brief, /Skills: Python, SQL/);
  assert.doesNotMatch(brief, /stated total experience/i);
});

test('an explicit career total is preserved in the preview data and interview brief', () => {
  const resume = analyzeResume('Professional Summary: 4+ years of professional experience.\n' + internshipResume);
  assert.equal(resume.yearsOfExperience, 4);
  assert.equal(resume.statedExperienceTotal, '4+ years of professional experience.');
  assert.match(buildResumeBrief(resume), /Stated total experience: 4\+ years of professional experience\./);
});

test('education duration, skill-specific experience, and conflicting totals are omitted', () => {
  const scopedResume = internshipResume
    .replace('Skills: Python, SQL', 'Professional Summary: 7 years of experience with Python.\nSkills: Python, SQL')
    .replace('September 2017 – May 2021', '7 years of study');
  assert.equal(analyzeResume(scopedResume).statedExperienceTotal, '');
  const conflicting = 'Summary\n3 years of work experience.\nTotal experience: 5 years\n' + internshipResume;
  assert.equal(analyzeResume(conflicting).statedExperienceTotal, '');
});
