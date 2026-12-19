import { useEffect, useRef, useState } from 'react';
import { Box, Button, Paper, Stack, TextField } from '@mui/material';
import PracticeAttempts from './PracticeAttempts';
import RequirementFocus from './RequirementFocus';

export default function FocusedPractice({ focus, providerReady, onSettings, getFeedback }) {
  const [attempts, setAttempts] = useState([]);
  const [draft, setDraft] = useState('');
  const [isRetry, setIsRetry] = useState(false);
  const inFlight = useRef(false);
  const input = useRef(null);
  const busy = attempts.some(attempt => attempt.status === 'pending');
  const showAnswerForm = attempts.length === 0 || isRetry;

  useEffect(() => {
    if (isRetry) input.current?.focus();
  }, [isRetry]);

  async function checkAnswer(index, answer, append) {
    if (inFlight.current) return;

    const attempt = { answer, status: providerReady ? 'pending' : 'unavailable', feedback: null };
    setAttempts(previous => append ? [...previous, attempt] : previous.map((item, i) => i === index ? attempt : item));
    if (!providerReady) return;

    inFlight.current = true;
    try {
      const feedback = await getFeedback(answer);
      setAttempts(previous => previous.map((item, i) => i === index ? {
        ...item, feedback, status: feedback ? 'complete' : 'unavailable',
      } : item));
    } catch {
      setAttempts(previous => previous.map((item, i) => i === index ? { ...item, status: 'unavailable' } : item));
    } finally {
      inFlight.current = false;
    }
  }

  function submit(event) {
    event.preventDefault();
    const answer = draft.trim();
    if (!answer || !showAnswerForm || attempts.length >= 2 || busy || inFlight.current) return;
    checkAnswer(attempts.length, answer, true);
    setDraft('');
    setIsRetry(false);
  }

  function recover(index) {
    if (providerReady) checkAnswer(index, attempts[index].answer, false);
    else onSettings();
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 1040, mx: 'auto', pb: 3 }}>
      <RequirementFocus focus={focus} providerReady={providerReady} onSettings={onSettings} />
      <Stack spacing={2}>
        <PracticeAttempts attempts={attempts} busy={busy} providerReady={providerReady} onRecover={recover} />
        {showAnswerForm && (
          <Paper component="form" onSubmit={submit} variant="outlined" sx={{ bgcolor: '#19121c', p: 2 }}>
            <TextField inputRef={input} label={isRetry ? 'Your retry answer' : 'Your answer'} value={draft}
              onChange={event => setDraft(event.target.value)} fullWidth multiline minRows={4} sx={{ mb: 1.5 }}
            />
            <Button type="submit" variant="contained" disabled={busy || !draft.trim()}
              sx={{ bgcolor: '#ffa6c7', color: '#301422', '&:hover': { bgcolor: '#ffc6dc' } }}
            >
              {isRetry ? 'Submit retry' : 'Submit answer'}
            </Button>
          </Paper>
        )}
        {attempts.length === 1 && !isRetry && (
          <Box>
            <Button variant="outlined" disabled={busy} onClick={() => setIsRetry(true)} sx={{ color: '#ffa6c7', borderColor: '#a77794' }}>
              Retry the same question
            </Button>
          </Box>
        )}
      </Stack>
    </Box>
  );
}
