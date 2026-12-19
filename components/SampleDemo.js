import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { candidateGlass } from '../theme';
import { analyzeResume } from '../utils/resumeAnalyzer';
import { createRequirementFocus } from '../utils/requirementPractice.mjs';
import { getSampleAttempts, SAMPLE_RESUME_TEXT, sampleResults, sampleStory } from '../utils/sampleDemo.mjs';
import { STAR_FIELDS } from '../utils/starStories.mjs';
import { RequirementEvidence, ResumeDocument } from './CandidateReview';
import RequirementFocus from './RequirementFocus';
import PracticeAttempts from './PracticeAttempts';

const steps = ['Review the résumé', 'Match the requirements', 'Practise your answer'];

export default function SampleDemo({ onClose }) {
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState(null);
  const [showRetry, setShowRetry] = useState(false);
  const heading = useRef(null);
  const content = useRef(null);
  const analysis = useMemo(() => analyzeResume(SAMPLE_RESUME_TEXT, 'fictional-internship-resume.pdf'), []);
  const attempts = focus ? getSampleAttempts(focus.requirement) : [];

  useEffect(() => {
    // On first open the dialog's portal mounts before the next paint.
    const frame = requestAnimationFrame(() => {
      if (content.current) content.current.scrollTop = 0;
      heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function practise(result) {
    const nextFocus = createRequirementFocus(result, SAMPLE_RESUME_TEXT);
    if (!nextFocus) return;
    setFocus(nextFocus);
    setShowRetry(false);
    setStep(2);
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" aria-labelledby="sample-demo-title"
      aria-describedby="sample-demo-description" transitionDuration={0}
      slotProps={{
        paper: { sx: {
          ...candidateGlass, colorScheme: 'dark', backgroundImage: 'none',
          m: { xs: 0, sm: 3 }, width: { xs: '100%', sm: 'calc(100% - 48px)' },
          height: { xs: '100dvh', sm: 'auto' }, maxHeight: { xs: '100dvh', sm: 'calc(100% - 48px)' },
          borderRadius: { xs: 0, sm: 3 },
          '& :is(a, button, summary, [tabindex]):focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
        } },
      }}
    >
      <DialogTitle component="h2" id="sample-demo-title" sx={{ pr: 8, position: 'relative', pb: 0.5 }}>
        Guided sample
        <IconButton aria-label="Close sample" onClick={onClose} sx={{ position: 'absolute', right: 12, top: 10 }}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>
      <Typography id="sample-demo-description" variant="body2" color="text.secondary" sx={{ px: 3, pb: 2 }}>
        This fictional résumé and role are separate from your workspace.
      </Typography>

      <DialogContent dividers ref={content} sx={{ px: { xs: 2, sm: 3 } }}>
        <Typography variant="body2" color="primary.main">Step {step + 1} of {steps.length}</Typography>
        <Typography ref={heading} tabIndex={-1} component="h3" variant="h5" sx={{ my: 1, mb: 2 }}>
          {steps[step]}
        </Typography>

        {step === 0 && (
          <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 2fr)' } }}>
            <ResumeDocument analysis={analysis} extractedText={SAMPLE_RESUME_TEXT} headingId="sample-resume-heading" linkContacts={false} showAssessment={false} />
            <Paper component="section" variant="outlined" aria-labelledby="sample-improvement" sx={{ p: 2.25, minWidth: 0 }}>
              <Typography component="h4" id="sample-improvement" variant="subtitle1" sx={{ fontWeight: 700 }}>
                One résumé improvement
              </Typography>
              <Typography component="blockquote" variant="body2" sx={{ mx: 0, my: 1, pl: 1.5, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                “{sampleResults[0].quote}”
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Name one dashboard feature you built and what it helped library staff do. Add a result only if you can verify it.
              </Typography>
            </Paper>
          </Box>
        )}
        {step === 1 && (
          <RequirementEvidence headingId="sample-requirement-evidence" hasJobDescription hasResume results={sampleResults} onPractise={practise} />
        )}
        {step === 2 && focus && (
          <>
            <RequirementFocus focus={focus} sample />
            <PracticeAttempts sample attempts={attempts.slice(0, showRetry ? 2 : 1)} />
            <Paper component="section" aria-labelledby="sample-star-heading" variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Typography component="h4" id="sample-star-heading" variant="subtitle1" sx={{ fontWeight: 700 }}>Fictional STAR story</Typography>
              <Typography variant="body2" color="text.secondary">{sampleStory.title}</Typography>
              <Box component="dl" sx={{ mb: 0 }}>
                {STAR_FIELDS.map(field => (
                  <Box key={field} sx={{ mb: 1 }}>
                    <Typography component="dt" variant="body2" sx={{ fontWeight: 700, textTransform: 'capitalize' }}>{field}</Typography>
                    <Typography component="dd" variant="body2" sx={{ m: 0 }}>{sampleStory[field]}</Typography>
                  </Box>
                ))}
              </Box>
            </Paper>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 }, py: 1.5 }}>
        {step > 0 ? <Button onClick={() => setStep(step - 1)}>{step === 2 ? 'Back to matches' : 'Back to résumé'}</Button> : <Box />}
        {step === 0 && <Button variant="contained" onClick={() => setStep(1)}>See job matches</Button>}
        {step === 2 && (showRetry
          ? <Button variant="contained" onClick={onClose}>Finish sample</Button>
          : <Button variant="contained" onClick={() => setShowRetry(true)}>Show example retry</Button>)}
      </DialogActions>
    </Dialog>
  );
}
