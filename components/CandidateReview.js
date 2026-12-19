import { useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';

const panelSx = { p: { xs: 2.5, sm: 4 }, minWidth: 0, overflowWrap: 'anywhere' };
const textSx = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
const detailsSx = {
  pt: 2,
  borderTop: 1,
  borderColor: 'divider',
  '& summary': { cursor: 'pointer', color: 'primary.main', fontWeight: 650, minHeight: 32 },
};

export function DocumentUpload({ title, action, formats, accept, file, onSelect, error, primary = false, children }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);

  return (
    <Box
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (dropped) onSelect(dropped);
      }}
      sx={{
        ...panelSx, p: { xs: 2, sm: 3.5 }, minHeight: { md: '15rem' },
        border: '1px dashed',
        borderColor: dragging ? 'primary.main' : '#8a6a82',
        bgcolor: dragging ? '#392232' : 'background.paper',
        borderRadius: 1,
      }}
    >
      <Stack spacing={1.5} alignItems="flex-start">
        <Typography component="h3" sx={{ fontSize: '1.125rem', fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">{formats} · Up to 10 MB</Typography>
        <input
          ref={input}
          type="file"
          accept={accept}
          hidden
          aria-label={action}
          onChange={(event) => {
            const selected = event.target.files[0];
            event.target.value = '';
            if (selected) onSelect(selected);
          }}
        />
        <Button variant={primary ? 'contained' : 'outlined'} onClick={() => input.current?.click()}>{action}</Button>
        <Typography variant="body2" color="text.secondary">Or drop a file here.</Typography>
        {file && <Typography variant="body2" sx={{ maxWidth: '100%' }}>{file.name}</Typography>}
        {children}
        {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
      </Stack>
    </Box>
  );
}

export function ReadingStatus({ children }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" role="status">
      <CircularProgress size={18} aria-hidden="true" />
      <Typography variant="body2">{children}</Typography>
    </Stack>
  );
}

function ResumeAssessment({ analysis }) {
  const scores = [
    ['Résumé score', analysis.resumeScore],
    ['ATS compatibility', analysis.atsScore],
    ['Keyword coverage', analysis.keywordCoverage],
    ['Action verbs', analysis.actionVerbQuality],
    ['Formatting', analysis.formattingCompleteness],
    ['Project strength', analysis.projectStrength],
    ['Experience strength', analysis.experienceStrength],
  ].filter(([, value]) => Number.isFinite(value));

  return (
    <Box component="details" sx={detailsSx}>
      <summary>View assessment breakdown</summary>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Automated feedback on résumé content and formatting.
      </Typography>
      {scores.length > 0 && (
        <Stack component="dl" spacing={0.75} sx={{ mb: 0 }}>
          {scores.map(([label, value]) => (
            <Stack key={label} direction="row" justifyContent="space-between" spacing={2}>
              <Typography component="dt" variant="body2">{label}</Typography>
              <Typography component="dd" variant="body2" sx={{ m: 0, textAlign: 'right' }}>
                {value}/100{label === 'ATS compatibility' && analysis.atsLabel ? ` (${analysis.atsLabel})` : ''}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}
      {[
        ['Strengths', analysis.strengths],
        ['Suggestions', analysis.suggestions],
        ['Missing sections', analysis.missingSections],
      ].map(([heading, items]) => items?.length > 0 && (
        <Box key={heading} sx={{ mt: 2 }}>
          <Typography component="h4" sx={{ fontWeight: 700 }}>{heading}</Typography>
          <Box component="ul" sx={{ pl: 3, mt: 0.5, mb: 0 }}>
            {items.map((item) => <Typography key={item} component="li" variant="body2">{item}</Typography>)}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function webContactHref(value, bareHost) {
  const absolute = bareHost && /^(?:www\.)?[\w.]+\//i.test(value) ? `https://${value}` : value;
  try {
    const url = new URL(absolute);
    if (!['https:', 'http:'].includes(url.protocol)) return undefined;
    if (bareHost && url.hostname.replace(/^www\./i, '').toLowerCase() !== bareHost) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function ResumeContact({ analysis, linkContacts }) {
  const { email, phone, linkedin, github, portfolio } = analysis;
  const fields = [
    ['Email', email, (value) => `mailto:${value}`],
    ['Phone', phone, (value) => `tel:${value.replace(/[^+\d]/g, '')}`],
    ['LinkedIn', linkedin, (value) => webContactHref(value, 'linkedin.com')],
    ['GitHub', github, (value) => webContactHref(value, 'github.com')],
    ['Portfolio', portfolio, webContactHref],
  ].filter(([, value]) => value);
  if (!fields.length) return null;

  return (
    <Box component="section" sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
      <Typography component="h4" sx={{ fontWeight: 700, mb: 1 }}>Contact</Typography>
      <Stack component="dl" spacing={1} sx={{ m: 0 }}>
        {fields.map(([label, value, toHref]) => {
          const href = linkContacts ? toHref(value) : undefined;
          return (
            <Box key={label} sx={{ display: 'grid', gridTemplateColumns: '6rem minmax(0, 1fr)', gap: 1 }}>
              <Typography component="dt" variant="body2" sx={{ fontWeight: 650 }}>{label}</Typography>
              <Typography component="dd" variant="body2" sx={{ m: 0 }}>
                {href ? (
                  <Box component="a" href={href} sx={{ color: 'primary.main', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                    {value}
                  </Box>
                ) : value}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}

export function ResumeDocument({ analysis, extractedText, headingId = 'resume-document-heading', linkContacts = true, showAssessment = true }) {
  return (
    <Paper component="article" aria-labelledby={headingId} variant="outlined" sx={panelSx}>
      <Stack spacing={3}>
        <Box>
          <Typography id={headingId} component="h3" sx={{ fontFamily: 'Georgia, serif', fontSize: '1.75rem', lineHeight: 1.2 }}>
            {analysis?.fullName || 'Résumé preview'}
          </Typography>
          {!analysis && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Analyzed résumé details will appear here.</Typography>}
          {analysis?.statedExperienceTotal && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              <strong>Stated experience</strong> · {analysis.statedExperienceTotal}
            </Typography>
          )}
        </Box>
        {analysis && <ResumeContact analysis={analysis} linkContacts={linkContacts} />}
        {analysis && [
          ['Skills', analysis.statedSkills],
          ['Work experience', analysis.workExperience.map(({ header, details }) => [header, ...details].join('\n'))],
          ['Education', analysis.education.map(({ detail }) => detail)],
          ['Projects', analysis.projects.map(({ name, details }) => [name, ...details].join('\n'))],
          ['Certifications', analysis.certifications],
        ].filter(([, entries]) => entries.length).map(([heading, entries]) => (
          <Box component="section" key={heading} sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
            <Typography component="h4" sx={{ fontWeight: 700, mb: 1 }}>{heading}</Typography>
            <Stack spacing={1.5}>
              {entries.map((entry, index) => (
                <Typography key={index} variant="body2" sx={textSx}>{entry}</Typography>
              ))}
            </Stack>
          </Box>
        ))}
        {extractedText && (
          <Box component="details" sx={detailsSx}>
            <summary>View extracted text</summary>
            <Box component="pre" sx={{ ...textSx, fontSize: '0.875rem', lineHeight: 1.6, m: 0, mt: 1 }}>
              {extractedText}
            </Box>
          </Box>
        )}
        {analysis && showAssessment && <ResumeAssessment analysis={analysis} />}
      </Stack>
    </Paper>
  );
}

export function RequirementEvidence({ results, isReading, hasJobDescription, hasResume, onPractise, openingInterview, error, headingId = 'requirement-evidence-heading' }) {
  let message;
  if (!hasJobDescription) message = 'Choose a job description to review its requirements.';
  else if (!hasResume) message = 'Analyze your résumé to look for evidence for each requirement.';
  else if (!results.length) message = 'No requirements were found. Try a Requirements heading with one item per bullet.';

  return (
    <Paper component="section" aria-labelledby={headingId} variant="outlined" sx={panelSx}>
      <Typography component="h3" id={headingId} sx={{ fontFamily: 'Georgia, serif', fontSize: '1.75rem', lineHeight: 1.2 }}>
        Requirement evidence
      </Typography>
      <Box aria-live={isReading ? 'off' : 'polite'} sx={{ mt: 2 }}>
        {isReading ? <ReadingStatus>Reading job description…</ReadingStatus> : message ? (
          <Typography variant="body2" color="text.secondary">{message}</Typography>
        ) : (
          <Box component="ol" sx={{ m: 0, pl: 2.5, '& li::marker': { color: 'text.secondary' } }}>
            {results.map((result, index) => {
              const { requirement, status, detail, quote } = result;
              return (
                <Box component="li" key={index} sx={{ borderTop: 1, borderColor: 'divider', py: 2 }}>
                  <Typography component="h4" sx={{ fontWeight: 700 }}>{requirement}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.75, fontWeight: 700, color: status === 'Evidence found' ? 'primary.main' : 'text.primary' }}>
                    {status}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{detail}</Typography>
                  {quote && (
                    <Box component="blockquote" sx={{
                      m: 0, mt: 1.5, px: 1.5, py: 1.25, bgcolor: '#231722',
                      borderLeft: '3px solid', borderColor: 'primary.main', borderRadius: '0 8px 8px 0',
                    }}>
                      <Typography variant="body2">“{quote}”</Typography>
                    </Box>
                  )}
                  <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    aria-label={`Practise this requirement: ${requirement}`}
                    disabled={openingInterview}
                    onClick={() => onPractise(result)}
                    sx={{ mt: 1.5 }}
                  >
                    Practise this requirement
                  </Button>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
    </Paper>
  );
}
