export const RECRUITER_ACCESS = Object.freeze({
  SIGNED_OUT: 'signed-out',
  FORBIDDEN: 'forbidden',
  GRANTED: 'granted',
});

function normalizeGitHubId(value) {
  const id = String(value ?? '').trim();
  return /^\d+$/.test(id) ? id : null;
}

export function parseRecruiterGitHubIdAllowlist(value = '') {
  return new Set(
    String(value)
      .split(',')
      .map(normalizeGitHubId)
      .filter(Boolean)
  );
}

export function isRecruiterGitHubId(
  githubId,
  allowlistValue = process.env.SECUREHIRE_RECRUITER_GITHUB_IDS || ''
) {
  const normalizedId = normalizeGitHubId(githubId);
  if (!normalizedId) return false;

  return parseRecruiterGitHubIdAllowlist(allowlistValue).has(normalizedId);
}

export function classifyRecruiterSession(session) {
  if (!session?.user) {
    return {
      outcome: RECRUITER_ACCESS.SIGNED_OUT,
      statusCode: 401,
    };
  }

  if (session.user.isRecruiter !== true) {
    return {
      outcome: RECRUITER_ACCESS.FORBIDDEN,
      statusCode: 403,
    };
  }

  return {
    outcome: RECRUITER_ACCESS.GRANTED,
    statusCode: 200,
  };
}
