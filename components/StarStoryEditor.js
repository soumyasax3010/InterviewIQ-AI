import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { STAR_FIELDS } from '../utils/starStories.mjs';

const descriptions = {
  situation: 'What was happening?',
  task: 'What were you responsible for?',
  action: 'What did you personally do?',
  result: 'What outcome can you substantiate?',
};

export default function StarStoryEditor({ draft, onChange, onSave, error, children }) {
  const update = event => onChange({ ...draft, [event.target.name]: event.target.value });
  return (
    <Stack component="form" spacing={2} onSubmit={event => { event.preventDefault(); onSave(); }}>
      <TextField required label="Story title" name="title" value={draft.title} onChange={update} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        {STAR_FIELDS.map(field => (
          <TextField key={field} label={field[0].toUpperCase() + field.slice(1)} name={field}
            helperText={descriptions[field]} value={draft[field]} onChange={update} multiline minRows={2}
          />
        ))}
      </Box>
      <TextField label="Answer notes" name="answer" value={draft.answer} onChange={update} multiline minRows={3}
        helperText="Editable notes. Leave any STAR details you cannot verify blank."
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        <Button type="submit" variant="contained">Save story</Button>
        {children}
      </Stack>
    </Stack>
  );
}
