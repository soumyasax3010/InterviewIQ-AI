import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInterviewSystemPrompt } from '../utils/interviewPrompt.js';
import { readPracticeFeedback, requestPracticeFeedback } from '../utils/practiceFeedback.mjs';
import { getSampleAttempts, sampleResults } from '../utils/sampleDemo.mjs';

const focus = {
  requirement: 'Experience with React.',
  status: 'Evidence found',
  quote: 'Built a React dashboard for a fictional library.',
};
const answer = 'I kept filters in local state. I considered URL parameters for shareable views.';
const feedback = {
  strength: 'You named an alternative.',
  improvement: 'Explain when a shareable view would help.',
  quote: 'URL parameters for shareable views',
};

test('shows only complete feedback with an exact, contiguous excerpt from the submitted answer', () => {
  assert.deepEqual(readPracticeFeedback(JSON.stringify(feedback), answer), feedback);
  assert.equal(readPracticeFeedback(JSON.stringify({ ...feedback, quote: 'URL parameters … views' }), answer), null);
  assert.equal(readPracticeFeedback(JSON.stringify({ ...feedback, quote: focus.quote }), answer), null);
  assert.equal(readPracticeFeedback(JSON.stringify({ ...feedback, quote: '' }), answer), null);
  assert.equal(readPracticeFeedback(JSON.stringify({ ...feedback, improvement: '' }), answer), null);
  assert.equal(readPracticeFeedback('Not available', answer), null);
});

test('OpenAI and Gemini use the same rubric and send each submitted answer independently', async () => {
  const prompt = buildInterviewSystemPrompt({ focusedOpeningAnswer: true });
  const inputs = [];
  const openAI = { chat: { completions: { create: async ({ messages }) => {
    assert.equal(messages[0].content, prompt);
    inputs.push(JSON.parse(messages[1].content));
    return { choices: [{ message: { content: JSON.stringify(feedback) } }] };
  } } } };
  const retry = 'I weighed URL parameters for shareable views against extra routing state.';
  const gemini = { getGenerativeModel: ({ systemInstruction }) => {
    assert.equal(systemInstruction.parts[0].text, prompt);
    return { generateContent: async (text) => {
      inputs.push(JSON.parse(text));
      return { response: { text: () => JSON.stringify(feedback) } };
    } };
  } };

  assert.match(prompt, /relevance.*specificity.*trade-off/);
  assert.deepEqual(await requestPracticeFeedback(openAI, 'gpt-test', prompt, focus, answer), feedback);
  assert.deepEqual(await requestPracticeFeedback(gemini, 'gemini-test', prompt, focus, retry), feedback);
  assert.equal(inputs[0].openingQuestion, inputs[1].openingQuestion);
  assert.equal(inputs[1].candidateAnswer, retry);
  assert.doesNotMatch(JSON.stringify(inputs[1]), /fictional library|I kept filters/);
});

test('both sample requirements have two independently grounded example answers', () => {
  for (const { requirement } of sampleResults) {
    const attempts = getSampleAttempts(requirement);
    assert.equal(attempts.length, 2);
    for (const attempt of attempts) {
      assert.ok(attempt.feedback);
      assert.ok(attempt.answer.includes(attempt.feedback.quote));
    }
  }
});
