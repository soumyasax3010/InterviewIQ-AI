import { useState } from 'react';
import { Box, Button, Container, Stack, Tab, Tabs, Typography } from '@mui/material';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { candidateGlass } from '../theme';
import { sampleResults } from '../utils/sampleDemo.mjs';
import SampleDemo from './SampleDemo';

// Let the link update the hash and scroll normally, then put focus on the destination.
export function focusAfterJump(event, getDestination) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  window.requestAnimationFrame(() => getDestination()?.focus({ preventScroll: true }));
}

const sampleTabs = [
  { key: 'evidence', label: 'Résumé evidence' },
  { key: 'question', label: 'Practice question' },
];

export default function CandidateHero() {
  const [selectedTab, setSelectedTab] = useState('evidence');
  const [demoOpen, setDemoOpen] = useState(false);
  const reactMatch = sampleResults[0];

  return (
    <Box component="section" aria-labelledby="landing-heading" sx={{
      bgcolor: '#130d17', overflow: 'clip',
      backgroundImage: 'radial-gradient(ellipse at 21% 40%, rgba(101, 44, 75, .22), transparent 56%)',
    }}>
      <Container maxWidth="lg" sx={{
        display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.13fr) minmax(0, 1fr)' },
        gap: { xs: 5, md: 6, lg: 9 }, alignItems: 'center', py: { xs: 6, sm: 8, md: 12, lg: 14 },
      }}>
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography id="landing-heading" component="h1" sx={{
            fontFamily: 'Georgia, serif', fontSize: 'clamp(2.85rem, 7.1vw, 6.8rem)',
            lineHeight: 0.99, letterSpacing: '-0.065em', maxWidth: '9.7em',
          }}>
            Practise for the job you want.
          </Typography>
          <Typography sx={{ mt: { xs: 2.5, md: 3.5 }, maxWidth: '31rem', fontSize: { xs: '1rem', sm: '1.125rem' }, color: 'text.secondary' }}>
            Check how your résumé matches a role, then practise interview questions based on your experience.
          </Typography>
          <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1.25} sx={{ mt: 3.5 }}>
            <Button
              href="#resume-analysis" variant="contained" endIcon={<ArrowDownwardRoundedIcon />}
              onClick={(event) => focusAfterJump(event, () => document.getElementById('resume-analysis'))}
            >
              Start practising
            </Button>
            <Button
              type="button" variant="outlined" endIcon={<ArrowOutwardRoundedIcon />}
              aria-haspopup="dialog" onClick={() => setDemoOpen(true)}
            >
              Try a sample
            </Button>
          </Stack>
        </Box>

        <Box sx={{
          position: 'relative', isolation: 'isolate', minWidth: 0,
          '&::before': {
            content: '""', position: 'absolute', zIndex: -1, inset: '-32% -30%',
            background: 'radial-gradient(ellipse at 37% 30%, rgba(175, 73, 119, .48), transparent 64%), radial-gradient(ellipse at 76% 75%, rgba(110, 57, 118, .52), transparent 65%)',
            maskImage: 'radial-gradient(ellipse closest-side, #000 26%, rgba(0, 0, 0, .8) 57%, transparent 100%)',
            pointerEvents: 'none',
          },
        }}>
          <Box id="sample-preview" component="section" aria-labelledby="sample-heading" sx={{
            ...candidateGlass, scrollMarginTop: 24, borderRadius: { xs: 2, sm: 3 },
            p: { xs: 2, sm: 3, lg: 3.5 },
          }}>
            <Typography id="sample-heading" component="h2" variant="body2" sx={{ mb: 1.5, fontWeight: 700, color: 'text.secondary' }}>
              Sample preview
            </Typography>
            <Tabs
              aria-label="Sample preview" value={selectedTab} onChange={(_, value) => setSelectedTab(value)} selectionFollowsFocus
              variant="fullWidth" sx={{
                minHeight: 48, borderBottom: 1, borderColor: 'divider',
                '& .MuiTab-root': { minWidth: 0, minHeight: 48, p: 0.75, lineHeight: 1.35, fontWeight: 650, borderRadius: 1 },
                '& .MuiTab-root:focus-visible': { outlineOffset: -3 },
              }}
            >
              {sampleTabs.map(({ key, label }) => (
                <Tab key={key} id={`sample-tab-${key}`} aria-controls={`sample-panel-${key}`} value={key} label={label} />
              ))}
            </Tabs>
            {sampleTabs.map(({ key }) => (
              <Box key={key} id={`sample-panel-${key}`} role="tabpanel" aria-labelledby={`sample-tab-${key}`}
                tabIndex={selectedTab === key ? 0 : -1} hidden={selectedTab !== key}
                sx={{ mt: 2, p: { xs: 1.75, sm: 2.25 }, minHeight: { xs: '11rem', sm: '12.5rem' }, bgcolor: '#1a121e', borderRadius: 1.5 }}
              >
                {key === 'evidence' ? (
                  <>
                    <Typography variant="body2" color="text.secondary">Job requirement</Typography>
                    <Typography sx={{ mt: 0.25, fontSize: '1.125rem', fontWeight: 700 }}>{reactMatch.requirement}</Typography>
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 2, color: 'primary.main' }}>
                      <CheckCircleOutlineRoundedIcon fontSize="small" />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{reactMatch.status}</Typography>
                    </Stack>
                    <Box component="blockquote" sx={{ m: 0, mt: 1, pl: 1.5, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                      <Typography>“{reactMatch.quote}”</Typography>
                    </Box>
                  </>
                ) : (
                  <>
                    <Typography variant="body2" color="text.secondary">Based on the React dashboard</Typography>
                    <Typography sx={{ mt: 0.75, fontFamily: 'Georgia, serif', fontSize: '1.47rem', lineHeight: 1.32 }}>
                      How did you decide where to keep state in your React dashboard? What trade-off did that choice introduce?
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Try explaining one alternative you considered.</Typography>
                  </>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
      {demoOpen && <SampleDemo onClose={() => setDemoOpen(false)} />}
    </Box>
  );
}
