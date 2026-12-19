import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { Alert, Box, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import StarStoryEditor from '../components/StarStoryEditor';
import { setInterviewConfig } from '../redux/interviewConfigSlice';
import { candidateGlass, candidateTheme } from '../theme';
import { createStoryDraft, createStoryFocus, deleteStory, readStories, saveStory } from '../utils/starStories.mjs';

export default function StoryBank() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [stories, setStories] = useState([]);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    try {
      setStories(readStories(window.localStorage));
    } catch {
      setError('The Story Bank could not be loaded. Check your browser storage settings. Existing data has not been changed.');
    } finally {
      setLoading(false);
    }
  }, []);

  function openDraft(story) {
    setError('');
    setNotice('');
    setDraft(story ? { ...story } : createStoryDraft());
  }

  function save() {
    setError('');
    setNotice('');
    if (!draft.title.trim()) {
      setError('Enter a story title.');
      return;
    }

    try {
      const next = saveStory(window.localStorage, draft, () => crypto.randomUUID());
      setStories(next);
      setDraft({ ...next[0] });
      setNotice('Story saved in this browser.');
    } catch {
      setError('Could not save this story. Check your browser storage settings or available space. Your draft is still here.');
    }
  }

  function remove() {
    setError('');
    setNotice('');
    setConfirmDelete(false);
    try {
      setStories(deleteStory(window.localStorage, draft.id));
      setDraft(null);
      setNotice('Story deleted.');
    } catch {
      setError('Could not delete this story. Check your browser storage settings and try again.');
    }
  }

  async function practise(story) {
    if (opening) return;
    setOpening(true);
    setError('');
    dispatch(setInterviewConfig({ interviewTypes: ['Behavioral'], storyFocus: createStoryFocus(story) }));
    try {
      if (!await router.push('/interview')) setOpening(false);
    } catch {
      setOpening(false);
      setError('Could not open the interview. Try again.');
    }
  }

  const savedStory = stories.find(story => story.id === draft?.id);
  return (
    <ThemeProvider theme={candidateTheme}>
      <Head><title>STAR Story Bank | InterviewIQ</title></Head>
      <Box sx={{ minHeight: '100vh', colorScheme: 'dark', bgcolor: 'background.default', color: 'text.primary',
        backgroundImage: 'radial-gradient(ellipse 50rem 35rem at 24% 4%, rgba(141, 62, 104, .28), transparent)',
      }}>
        <Container component="main" maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
          <Button component={Link} href="/landing">Back to InterviewIQ</Button>
          <Typography component="h1" sx={{ mt: 2, fontFamily: 'Georgia, serif', fontSize: { xs: '2.3rem', md: '3.6rem' }, lineHeight: 1.1 }}>
            STAR Story Bank
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 680 }}>
            Prepare behavioral examples using Situation, Task, Action, and Result. Stories are saved only in this browser and are not synced.
          </Typography>
          {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}
          {!draft && error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box sx={{ display: 'grid', alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 2fr)' }, gap: 2.5 }}>
            <Paper variant="outlined" sx={{ ...candidateGlass, p: 2.5 }}>
              <Stack spacing={1.25}>
                <Typography component="h2" variant="h6">Saved stories</Typography>
                <Button variant="contained" disabled={loading} onClick={() => openDraft(null)}>New story</Button>
                {loading && <Typography role="status" variant="body2">Loading stories…</Typography>}
                {!loading && !stories.length && <Typography variant="body2" color="text.secondary">No stories yet. Create one here or save an answer from focused practice.</Typography>}
                {stories.map(story => (
                  <Button key={story.id} onClick={() => openDraft(story)} aria-pressed={draft?.id === story.id}
                    variant={story.id === draft?.id ? 'outlined' : 'text'}
                    sx={{ justifyContent: 'flex-start', textAlign: 'left', overflowWrap: 'anywhere' }}
                  >{story.title}</Button>
                ))}
              </Stack>
            </Paper>
            {draft && (
              <Paper component="section" aria-labelledby="story-editor-heading" variant="outlined" sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}>
                <Typography id="story-editor-heading" component="h2" variant="h6" sx={{ mb: 2 }}>{savedStory ? 'Edit story' : 'New story draft'}</Typography>
                <StarStoryEditor draft={draft} onChange={setDraft} onSave={save} error={error}>
                  {savedStory && (
                    <>
                      <Button disabled={opening} onClick={() => practise(savedStory)}>Practise this story</Button>
                      <Button color="error" onClick={() => setConfirmDelete(true)}>Delete story</Button>
                    </>
                  )}
                </StarStoryEditor>
              </Paper>
            )}
          </Box>
        </Container>
      </Box>
      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} aria-labelledby="delete-story-heading">
        <DialogTitle id="delete-story-heading">Delete story?</DialogTitle>
        <DialogContent>This removes the saved story from this browser.</DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button color="error" onClick={remove}>Delete story</Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}
