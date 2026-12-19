export const STORY_STORAGE_KEY = 'interviewiq.starStories.v1';
export const STAR_FIELDS = ['situation', 'task', 'action', 'result'];

export function createStoryDraft(answer = '') {
  return { title: '', situation: '', task: '', action: '', result: '', answer };
}

export function readStories(storage) {
  const raw = storage.getItem(STORY_STORAGE_KEY);
  if (raw === null) return [];
  const stories = JSON.parse(raw);
  if (!Array.isArray(stories) || stories.some(story => !story || typeof story.id !== 'string' ||
      ['title', ...STAR_FIELDS, 'answer'].some(field => typeof story[field] !== 'string'))) {
    throw new Error('Story Bank data is unreadable.');
  }
  return stories;
}

export function saveStory(storage, draft, newId) {
  const title = draft.title.trim();
  if (!title) throw new Error('Enter a story title.');
  const stories = readStories(storage);
  const id = draft.id || newId();
  const story = { id, title };
  for (const field of [...STAR_FIELDS, 'answer']) story[field] = draft[field];
  const next = [story, ...stories.filter(item => item.id !== id)];
  storage.setItem(STORY_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteStory(storage, id) {
  const next = readStories(storage).filter(story => story.id !== id);
  storage.setItem(STORY_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function createStoryFocus(story) {
  const openingQuestion = story.result.trim()
    ? 'Tell me about the situation in this story. What did you personally do, and how did you know it worked?'
    : 'Tell me about the situation in this story. What did you personally do, and what, if anything, did you observe afterward?';
  return { kind: 'star', title: story.title, openingQuestion };
}
