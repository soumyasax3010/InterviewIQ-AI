import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { getRequirementStarter } from '../utils/requirementPractice.mjs';

export default function RequirementFocus({ focus, providerReady, onSettings, sample = false }) {
  const isStory = focus.kind === 'star';
  return (
    <Paper component="section" aria-labelledby="requirement-focus-heading" variant="outlined" sx={{
      p: { xs: 2, sm: 2.5 }, mb: 2, overflowWrap: 'anywhere',
      bgcolor: '#231722', borderColor: '#69475e',
    }}>
      <Stack spacing={1}>
        <Typography component="h2" id="requirement-focus-heading" variant="subtitle1" sx={{ fontWeight: 700 }}>
          {isStory ? 'Story practice' : 'Requirement focus'}
        </Typography>
        <Typography variant="body1">{isStory ? focus.title : focus.requirement}</Typography>
        {!isStory && <Typography variant="body2" sx={{ fontWeight: 650, color: '#ffa6c7' }}>{focus.status}</Typography>}
        {focus.status === 'Evidence found' && focus.quote && (
          <Box sx={{ bgcolor: '#19121c', borderLeft: '2px solid #ffa6c7', px: 1.5, py: 1 }}>
            <Typography variant="caption" color="text.secondary">Verified résumé quote</Typography>
            <Typography component="blockquote" variant="body2" sx={{ m: 0 }}>“{focus.quote}”</Typography>
          </Box>
        )}
        <Box>
          <Typography component="h3" variant="subtitle2" sx={{ mt: 0.5 }}>Opening question</Typography>
          <Typography variant="body1">{getRequirementStarter(focus)}</Typography>
        </Box>
        {sample ? (
          <Typography variant="body2" color="text.secondary">The two fictional answers below illustrate one retry and its feedback.</Typography>
        ) : !providerReady && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'flex-start', sm: 'center' }}>
            <Typography variant="body2" color="text.secondary">You can submit an answer now and configure a provider when you want feedback.</Typography>
            <Button size="small" onClick={onSettings} sx={{ color: '#ffa6c7', flexShrink: 0 }}>Open Settings</Button>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
