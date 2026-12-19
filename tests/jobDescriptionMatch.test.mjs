import assert from 'node:assert/strict';
import test from 'node:test';
import { extractRequirements, matchJobRequirements, normalizeEvidenceText } from '../utils/jobDescriptionMatch.mjs';

const resume = `Mira Fable
mira.fable@example.test

Work Experience
Frontend Intern | Lantern Finch Studio
Jun 2024 – Aug 2024
Built a React dashboard for a fictional library.
Connected the dashboard to an API for book availability.
Packaged a demo with Docker.

Education
B.Sc. in Computing | Fable College | 2020–2024`;

const jobDescription = `Frontend Developer | Paper Lantern Labs

Requirements
- Experience with React.
- Experience with APIs.
- Experience with Kubernetes.`;

test('each requirement keeps its wording and only literal evidence is quoted', () => {
  const requirements = extractRequirements(jobDescription);
  assert.deepEqual(requirements, [
    'Experience with React.',
    'Experience with APIs.',
    'Experience with Kubernetes.',
  ]);

  const [react, api, kubernetes] = matchJobRequirements(requirements, resume);
  assert.equal(react.status, 'Evidence found');
  assert.match(react.detail, /Exact term match/);
  assert.equal(react.quote, 'Built a React dashboard for a fictional library.');
  assert.ok(normalizeEvidenceText(resume).includes(react.quote));
  assert.equal(api.status, 'Needs review');
  assert.equal(api.quote, undefined);
  assert.equal(kubernetes.status, 'No evidence found');
  assert.equal(kubernetes.quote, undefined);
});

test('related, negated, and compound claims do not get literal evidence', () => {
  const requirements = ['React', 'Kubernetes', 'Experience with REST APIs.', 'React and TypeScript'];
  const results = matchJobRequirements(requirements, 'Used React Native and K8s.\nNo experience with REST APIs.');
  assert.deepEqual(results.map(({ status }) => status), Array(4).fill('Needs review'));
  assert.match(results[0].detail, /inferred/);
  assert.match(results[2].detail, /exact term/);
  assert.ok(results.every(({ quote }) => !quote));
});

test('normalizes quote whitespace without changing wording and rejects substring matches', () => {
  const [react, java] = matchJobRequirements(['React', 'Java'], 'Built   a React dashboard.\nJavaScript developer.');
  assert.equal(react.quote, 'Built a React dashboard.');
  assert.equal(java.status, 'No evidence found');
});

test('ignores known non-requirement sections and preserves wrapped bullet wording', () => {
  assert.deepEqual(extractRequirements('Responsibilities\n- Research.\nRequired Skills:\n- Experience with\n React.\nBenefits\n- Snacks.'), [
    'Experience with React.',
  ]);
});
