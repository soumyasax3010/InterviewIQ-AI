import Head from 'next/head';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { authorizeRecruiter } from '../lib/authorizeRecruiter';
import { RECRUITER_ACCESS } from '../lib/recruiterAccess.mjs';

export default function RecruiterPage({ accessStatus, user }) {
  const accessGranted = accessStatus === RECRUITER_ACCESS.GRANTED;

  return (
    <>
      <Head>
        <title>{accessGranted ? 'SecureHire AI' : 'Access denied'} | InterviewIQ AI</title>
        <meta
          name="description"
          content="SecureHire AI recruiter access for InterviewIQ AI."
        />
      </Head>

      <Box
        component="main"
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          px: 2,
          py: 8,
          color: '#FFFFFF',
          background:
            'radial-gradient(circle at 18% 8%, rgba(124,58,237,0.2), transparent 30%), radial-gradient(circle at 85% 18%, rgba(34,211,238,0.12), transparent 26%), #09090B',
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              color: '#FFFFFF',
              bgcolor: 'rgba(24,24,27,0.92)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 5,
              boxShadow: '0 30px 90px rgba(0,0,0,0.38)',
            }}
          >
            <Stack spacing={3} alignItems="flex-start">
              <Avatar
                variant="rounded"
                sx={{
                  width: 54,
                  height: 54,
                  color: accessGranted ? '#67E8F9' : '#FCA5A5',
                  bgcolor: accessGranted
                    ? 'rgba(34,211,238,0.1)'
                    : 'rgba(252,165,165,0.1)',
                  border: accessGranted
                    ? '1px solid rgba(34,211,238,0.22)'
                    : '1px solid rgba(252,165,165,0.22)',
                }}
              >
                {accessGranted
                  ? <VerifiedUserOutlinedIcon />
                  : <LockOutlinedIcon />}
              </Avatar>

              {accessGranted ? (
                <>
                  <Box>
                    <Typography
                      component="h1"
                      sx={{
                        fontFamily: 'Manrope, sans-serif',
                        fontSize: { xs: '2rem', sm: '2.7rem' },
                        fontWeight: 800,
                        letterSpacing: '-0.045em',
                      }}
                    >
                      SecureHire AI
                    </Typography>
                    <Typography sx={{ mt: 1, color: '#A1A1AA', lineHeight: 1.7 }}>
                      Recruiter access is verified. Candidate document workflows will be added in a later session.
                    </Typography>
                  </Box>

                  <Alert
                    severity="success"
                    sx={{ width: '100%', bgcolor: 'rgba(34,197,94,0.08)', color: '#DCFCE7' }}
                  >
                    Signed in as {user.name || 'an approved GitHub recruiter'}.
                  </Alert>
                </>
              ) : (
                <>
                  <Box>
                    <Typography
                      component="h1"
                      sx={{
                        fontFamily: 'Manrope, sans-serif',
                        fontSize: { xs: '1.8rem', sm: '2.3rem' },
                        fontWeight: 800,
                        letterSpacing: '-0.04em',
                      }}
                    >
                      Access denied
                    </Typography>
                    <Typography sx={{ mt: 1, color: '#A1A1AA', lineHeight: 1.7 }}>
                      Your GitHub account is signed in but is not on the SecureHire recruiter allowlist.
                    </Typography>
                  </Box>

                  <Alert
                    severity="error"
                    sx={{ width: '100%', bgcolor: 'rgba(239,68,68,0.08)', color: '#FEE2E2' }}
                  >
                    Ask an administrator to add your numeric GitHub account ID.
                  </Alert>
                </>
              )}

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%' }}>
                <Button
                  component={Link}
                  href="/landing"
                  variant={accessGranted ? 'outlined' : 'contained'}
                  sx={{ borderRadius: 3 }}
                >
                  Return to InterviewIQ
                </Button>
                <Button
                  type="button"
                  variant="text"
                  onClick={() => signOut({ callbackUrl: '/landing' })}
                  sx={{ borderRadius: 3 }}
                >
                  Sign out
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </>
  );
}

export async function getServerSideProps({ req, res }) {
  const access = await authorizeRecruiter(req, res);

  if (access.outcome === RECRUITER_ACCESS.SIGNED_OUT) {
    return {
      redirect: {
        destination: '/api/auth/signin?callbackUrl=%2Frecruiter',
        permanent: false,
      },
    };
  }

  return {
    props: {
      accessStatus: access.outcome,
      user: {
        name: access.session.user?.name || '',
      },
    },
  };
}
