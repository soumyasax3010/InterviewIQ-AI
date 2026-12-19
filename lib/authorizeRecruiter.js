import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth';
import { classifyRecruiterSession } from './recruiterAccess.mjs';

export async function authorizeRecruiter(req, res) {
  const session = await getServerSession(req, res, authOptions);

  return {
    ...classifyRecruiterSession(session),
    session,
  };
}
