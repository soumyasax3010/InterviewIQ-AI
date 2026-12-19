import { extractRequirements, matchJobRequirements } from './jobDescriptionMatch.mjs';
import { readPracticeFeedback } from './practiceFeedback.mjs';

// Text extracted from tests/fixtures/fictional-internship-resume.pdf. The
// sample uses a snapshot so visitors do not need to fetch a PDF.js worker.
export const SAMPLE_RESUME_TEXT = `Mira Fable
mira.fable@example.test
+1 202-555-0142
linkedin.com/in/fictional-mira-fable-example
github.com/fictional-mira-fable-example
Portfolio: https://mira-fable.example.test
Skills
JavaScript
Work Experience
Frontend Intern | Lantern Finch Studio
Jun 2024 - Aug 2024
Built a React dashboard for a fictional library.
Education
B.Sc. in Computing | Fable College
September 2017 - May 2021`;

const sampleJob = `Requirements
- Experience with React.
- Experience with Kubernetes.`;

export const sampleResults = matchJobRequirements(extractRequirements(sampleJob), SAMPLE_RESUME_TEXT);

export const sampleStory = {
  title: 'Building a library dashboard',
  situation: 'The sample candidate was a frontend intern at Lantern Finch Studio.',
  task: 'Build a dashboard for a fictional library.',
  action: 'Built a React dashboard for a fictional library.',
  result: 'A React dashboard was built. The sample does not report a measure of its impact.',
};

const examples = {
  'Experience with React.': [
    {
      answer: 'I kept the dashboard filters in local React state because only the dashboard needed them.',
      strength: 'You name the decision and explain who needed access to the state.',
      improvement: 'Describe an alternative, such as URL parameters, and explain when it would be worth using.',
      quote: 'only the dashboard needed them',
    },
    {
      answer: 'I kept temporary dashboard filters in local React state so changing them would not affect other screens. I considered URL parameters for shareable views, but the filters reset when staff navigated away. I would switch to URL parameters if staff needed to share or bookmark a filtered view.',
      strength: 'You connect the state choice to an alternative and explain when you would switch.',
      improvement: 'Describe one test you would run to verify that leaving and returning resets the filters as intended.',
      quote: 'if staff needed to share or bookmark a filtered view',
    },
  ],
  'Experience with Kubernetes.': [
    {
      answer: 'I would run the app in Pods managed by a Deployment and use a Service to reach them.',
      strength: 'You separate managing Pods from providing stable access to them.',
      improvement: 'Explain how you would check whether a new Pod is ready before it receives traffic.',
      quote: 'use a Service to reach them',
    },
    {
      answer: 'I would start with a Deployment to manage replica Pods and a Service for stable routing. I would add a readiness probe so traffic goes only to ready Pods, then watch for unavailable replicas during a rolling update.',
      strength: 'You explain how readiness affects traffic and name a rollout check.',
      improvement: 'Add a rollback trigger, such as when ready replicas stay below the target during the rollout.',
      quote: 'watch for unavailable replicas during a rolling update',
    },
  ],
};

export function getSampleAttempts(requirement) {
  return (examples[requirement] || []).map(example => ({
    answer: example.answer,
    status: 'complete',
    feedback: readPracticeFeedback(JSON.stringify(example), example.answer),
  }));
}
