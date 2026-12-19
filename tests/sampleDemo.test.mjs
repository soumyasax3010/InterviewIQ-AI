import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { analyzeResume } from '../utils/resumeAnalyzer.js';
import { normalizeEvidenceText } from '../utils/jobDescriptionMatch.mjs';
import { createRequirementFocus, getRequirementStarter } from '../utils/requirementPractice.mjs';
import { SAMPLE_RESUME_TEXT, sampleResults } from '../utils/sampleDemo.mjs';

test('sample text matches the checked-in fictional PDF', async () => {
  const data = new Uint8Array(await readFile(new URL('./fixtures/fictional-internship-resume.pdf', import.meta.url)));
  const task = getDocument({ data, useSystemFonts: true });
  try {
    const document = await task.promise;
    assert.equal(document.numPages, 1);
    const page = await document.getPage(1);
    const text = (await page.getTextContent()).items.map(item => item.str + (item.hasEOL ? '\n' : '')).join('');
    assert.equal(normalizeEvidenceText(SAMPLE_RESUME_TEXT), normalizeEvidenceText(text));
  } finally {
    await task.destroy();
  }
});

test('the sample uses the real matcher and keeps evidence out of unsupported questions', () => {
  const analysis = analyzeResume(SAMPLE_RESUME_TEXT);
  assert.equal(analysis.workExperience[0].details[0], 'Jun 2024 - Aug 2024');
  assert.equal(analysis.statedExperienceTotal, '');

  const [react, kubernetes] = sampleResults.map(result => createRequirementFocus(result, SAMPLE_RESUME_TEXT));
  assert.equal(react.status, 'Evidence found');
  assert.equal(react.quote, 'Built a React dashboard for a fictional library.');
  assert.match(getRequirementStarter(react), /résumé quote/);
  assert.equal(kubernetes.status, 'No evidence found');
  assert.equal(kubernetes.quote, undefined);
  assert.match(getRequirementStarter(kubernetes), /hypothetical project using Kubernetes/);
});
