import { useState } from 'react';
import Link from 'next/link';
import { Alert, Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { candidateTheme } from '../theme';
import { createStoryDraft, saveStory } from '../utils/starStories.mjs';
import StarStoryEditor from './StarStoryEditor';

export default function SaveStarStory({ answer }) {
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  function open() {
    setDraft(createStoryDraft(answer));
    setError('');
    setSaved(false);
  }

  function save() {
    if (!draft.title.trim()) {
      setError('Enter a story title.');
      return;
    }
    try {
      saveStory(window.localStorage, draft, () => crypto.randomUUID());
      setSaved(true);
    } catch {
      setError('Could not save to this browser. Allow local storage or free up space and try again. Your draft is still here.');
    }
  }

  return (
    <ThemeProvider theme={candidateTheme}>
      <Button variant="outlined" onClick={open} sx={{ mt: 1.5 }}>Save as STAR story</Button>
      {draft && (
        <Dialog open onClose={() => setDraft(null)} fullWidth maxWidth="sm" aria-labelledby="save-story-heading">
          <DialogTitle id="save-story-heading">Save as STAR story</DialogTitle>
          <DialogContent dividers sx={{ colorScheme: 'dark' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Stories are saved in this browser. Your exact answer is in the editable notes below.
            </Typography>
            {saved ? (
              <>
                <Alert severity="success">Story saved in this browser.</Alert>
                <Button component={Link} href="/story-bank" sx={{ mt: 1 }}>Open Story Bank</Button>
                <Button onClick={() => setDraft(null)} sx={{ mt: 1 }}>Close</Button>
              </>
            ) : (
              <StarStoryEditor draft={draft} onChange={setDraft} onSave={save} error={error}>
                <Button onClick={() => setDraft(null)}>Cancel</Button>
              </StarStoryEditor>
            )}
          </DialogContent>
        </Dialog>
      )}
    </ThemeProvider>
  );
}
