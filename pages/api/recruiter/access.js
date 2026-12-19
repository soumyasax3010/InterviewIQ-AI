import { authorizeRecruiter } from '../../../lib/authorizeRecruiter';
import { RECRUITER_ACCESS } from '../../../lib/recruiterAccess.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const access = await authorizeRecruiter(req, res);

  if (access.outcome === RECRUITER_ACCESS.SIGNED_OUT) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  if (access.outcome === RECRUITER_ACCESS.FORBIDDEN) {
    return res.status(403).json({ error: 'Recruiter access required.' });
  }

  return res.status(200).json({
    module: 'SecureHire AI',
    access: 'recruiter',
  });
}
