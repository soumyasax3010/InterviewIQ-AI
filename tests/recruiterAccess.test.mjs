import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RECRUITER_ACCESS,
  classifyRecruiterSession,
  isRecruiterGitHubId,
  parseRecruiterGitHubIdAllowlist,
} from '../lib/recruiterAccess.mjs';

test('signed-out sessions are classified as unauthorized', () => {
  assert.deepEqual(classifyRecruiterSession(null), {
    outcome: RECRUITER_ACCESS.SIGNED_OUT,
    statusCode: 401,
  });
});

test('signed-in non-recruiters are classified as forbidden', () => {
  assert.deepEqual(
    classifyRecruiterSession({ user: { isRecruiter: false } }),
    {
      outcome: RECRUITER_ACCESS.FORBIDDEN,
      statusCode: 403,
    }
  );
});

test('allowlisted recruiters are granted access', () => {
  assert.deepEqual(
    classifyRecruiterSession({ user: { isRecruiter: true } }),
    {
      outcome: RECRUITER_ACCESS.GRANTED,
      statusCode: 200,
    }
  );
});

test('the allowlist matches numeric GitHub IDs exactly', () => {
  const allowlist = '12345, 98765';

  assert.equal(isRecruiterGitHubId('12345', allowlist), true);
  assert.equal(isRecruiterGitHubId('1234', allowlist), false);
  assert.equal(isRecruiterGitHubId('octocat', allowlist), false);
  assert.deepEqual([...parseRecruiterGitHubIdAllowlist(allowlist)], ['12345', '98765']);
});
