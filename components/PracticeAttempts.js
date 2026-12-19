import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import SaveStarStory from './SaveStarStory';

export default function PracticeAttempts({ attempts, sample = false, busy = false, providerReady = false, onRecover }) {
  if (!attempts.length) return null;

  return (
    <Box component="section" aria-label={sample ? 'Example answer comparison' : 'Practice attempts'}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Same rubric for both answers: relevance, specificity, and reasoning about a trade-off or validation.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: attempts.length > 1 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' } }}>
        {attempts.map(({ answer, status, feedback }, index) => (
          <Paper key={index} component="article" variant="outlined" sx={{ p: 2, bgcolor: '#19121c', overflowWrap: 'anywhere' }}>
            <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
              {sample ? 'Example ' : ''}{index === 0 ? 'Attempt 1' : 'Attempt 2 · Retry'}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>{answer}</Typography>
            <Box role="status" sx={{ mt: 1.75 }}>
              {status === 'pending' && <Typography variant="body2" color="text.secondary">Checking your answer…</Typography>}
              {status === 'unavailable' && (
                <Typography variant="body2" color="text.secondary">
                  {providerReady ? 'Feedback is unavailable. Your answer is still here.' : 'Your answer is saved in this session. Configure a provider to get feedback.'}
                </Typography>
              )}
              {feedback && (
                <Stack spacing={1} sx={{ borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
                  <Typography variant="body2"><strong>Strength:</strong> {feedback.strength}</Typography>
                  <Typography variant="body2"><strong>Specific improvement:</strong> {feedback.improvement}</Typography>
                  <Box sx={{ borderLeft: '2px solid #ffa6c7', pl: 1.25 }}>
                    <Typography variant="caption" color="text.secondary">Quote from this answer</Typography>
                    <Typography component="blockquote" variant="body2" sx={{ m: 0 }}>“{feedback.quote}”</Typography>
                  </Box>
                </Stack>
              )}
            </Box>
            {status === 'unavailable' && onRecover && (
              <Button size="small" disabled={busy} onClick={() => onRecover(index)} sx={{ mt: 1, color: '#ffa6c7' }}>
                {providerReady ? 'Try feedback again' : 'Open Settings'}
              </Button>
            )}
            {!sample && <SaveStarStory answer={answer} />}
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
