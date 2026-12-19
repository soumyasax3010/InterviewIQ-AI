import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFocusedAnswerInput } from '../utils/requirementPractice.mjs';
import { createStoryDraft, createStoryFocus, deleteStory, readStories, saveStory, STORY_STORAGE_KEY } from '../utils/starStories.mjs';

function browserStorage() {
  const entries = new Map();
  return { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
}

test('copies the answer exactly and leaves every unknown STAR field empty', () => {
  const answer = 'I organized the work.\nI do not have the outcome.';
  assert.deepEqual(createStoryDraft(answer), { title: '', situation: '', task: '', action: '', result: '', answer });
});

test('saves, rereads, edits and deletes a story without changing the answer', () => {
  const storage = browserStorage();
  const draft = { ...createStoryDraft('Exact original answer.\nAnother line.'), title: 'Fictional project' };
  const [story] = saveStory(storage, draft, () => 'id-1');
  assert.deepEqual(readStories(storage), [story]);
  saveStory(storage, { ...story, action: 'Divided the tasks' }, () => assert.fail());
  assert.deepEqual(readStories(storage), [{ ...story, action: 'Divided the tasks' }]);
  deleteStory(storage, story.id);
  assert.deepEqual(readStories(storage), []);
});

test('does not overwrite unreadable storage and surfaces a failed write', () => {
  const storage = browserStorage();
  storage.setItem(STORY_STORAGE_KEY, 'invalid data');
  assert.throws(() => saveStory(storage, { ...createStoryDraft(), title: 'Story' }, () => 'id-1'));
  assert.equal(storage.getItem(STORY_STORAGE_KEY), 'invalid data');
  const unavailable = { getItem: () => null, setItem: () => { throw new Error('Storage denied'); } };
  assert.throws(() => saveStory(unavailable, { ...createStoryDraft(), title: 'Story' }, () => 'id-1'), /Storage denied/);
});

test('practice handles a missing result without including saved story text in the provider payload', () => {
  const story = { ...createStoryDraft('Private original answer'), title: 'Private story title', action: 'Private action' };
  const focus = createStoryFocus(story);
  assert.equal(focus.title, story.title);
  assert.match(focus.openingQuestion, /what, if anything/);
  assert.match(createStoryFocus({ ...story, result: 'Stated outcome' }).openingQuestion, /how did you know it worked/);
  assert.doesNotMatch(buildFocusedAnswerInput(focus, 'A separate practice answer'), /Private/);
});
