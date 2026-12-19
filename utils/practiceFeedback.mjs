import { buildFocusedAnswerInput } from './requirementPractice.mjs';

export function readPracticeFeedback(raw, answer) {
  if (typeof raw !== 'string' || typeof answer !== 'string') return null;
  try {
    const feedback = JSON.parse(raw.trim().replace(/^\`\`\`(?:json)?\s+|\s*\`\`\`$/gi, ''));
    if (!feedback || Array.isArray(feedback)) return null;
    const clean = (value) => typeof value === 'string' ? value.trim() : '';
    const strength = clean(feedback.strength);
    const improvement = clean(feedback.improvement);
    const quote = clean(feedback.quote);
    if (!strength || !improvement || !quote || !answer.includes(quote)) return null;
    return { strength, improvement, quote };
  } catch {
    return null;
  }
}

// Both attempts use the same prompt and rubric independently. The provider
// receives just the job requirement, the question, and the submitted answer.
export async function requestPracticeFeedback(client, modelName, prompt, focus, answer) {
  const input = buildFocusedAnswerInput(focus, answer);
  let response;
  if (modelName.startsWith('gemini')) {
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: { parts: [{ text: prompt }] },
      generationConfig: { responseMimeType: 'application/json' },
    });
    const result = await model.generateContent(input);
    response = result.response.text();
  } else {
    const result = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: input },
      ],
    });
    response = result.choices[0]?.message.content;
  }
  return readPracticeFeedback(response, answer);
}
