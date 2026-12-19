import { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert, Box, Button, Checkbox, Container, FormControlLabel, Paper, Stack, TextField, Typography,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { candidateGlass, candidateTheme } from '../theme';
import CandidateHero, { focusAfterJump } from '../components/CandidateHero';
import { DocumentUpload, ReadingStatus, RequirementEvidence, ResumeDocument } from '../components/CandidateReview';
import { extractJobDescriptionText, extractResumeText, validateResumeFile } from '../utils/resumeParser';
import { extractRequirements, matchJobRequirements } from '../utils/jobDescriptionMatch.mjs';
import { createRequirementFocus } from '../utils/requirementPractice.mjs';
import { analyzeResume } from '../utils/resumeAnalyzer';
import { clearParsedResume, setParsedResume } from '../redux/resumeSlice';
import { setInterviewConfig } from '../redux/interviewConfigSlice';

const companyOptions = ['Google', 'Microsoft', 'Amazon', 'Apple', 'Netflix', 'Meta', 'Adobe', 'Uber', 'Atlassian', 'Salesforce', 'Custom'];
const roleOptions = ['Software Engineer', 'Frontend Engineer', 'Backend Engineer', 'Full Stack Engineer', 'AI Engineer', 'Data Engineer', 'Machine Learning Engineer'];
const experienceOptions = ['Fresher', '0-1', '1-3', '3-5', '5+'];
const interviewTypeOptions = ['DSA', 'System Design', 'Behavioral', 'OOP', 'DBMS', 'OS', 'Networking', 'HR'];

const reviewGrid = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
  gap: { xs: 2, md: 3 },
  alignItems: 'start',
};
const sectionTitle = { fontFamily: 'Georgia, serif', fontSize: { xs: '2rem', md: '2.75rem' }, lineHeight: 1.12, letterSpacing: '-0.035em' };
const stages = [
  { id: 'resume-analysis', label: 'Résumé review', description: 'Upload a résumé and review the text that was extracted.' },
  { id: 'job-description-match', label: 'Job match', description: 'Compare each requirement with evidence from your résumé.' },
  { id: 'mock-interview-generator', label: 'Interview setup', description: 'Choose a role and focus areas, then start practising.' },
];

function WorkspaceNavigation() {
  const [currentStage, setCurrentStage] = useState(stages[0].id);

  useEffect(() => {
    const syncStage = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) setCurrentStage(stages[0].id);
      else if (hash === 'faq') setCurrentStage(stages[2].id);
      else if (stages.some(({ id }) => id === hash)) setCurrentStage(hash);
    };
    syncStage();
    window.addEventListener('hashchange', syncStage);
    return () => window.removeEventListener('hashchange', syncStage);
  }, []);

  return (
    <Box component="nav" aria-label="Candidate workspace" sx={{ mb: { xs: 3, md: 4 } }}>
      <Box component="ol" sx={{
        display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
        gap: { xs: 1.25, md: 2 }, listStyle: 'none', m: 0, p: 0,
      }}>
        {stages.map(({ id, label, description }, index) => (
          <Box component="li" key={id} sx={{ display: 'flex' }}>
            <Box component="a" href={`#${id}`} aria-current={id === currentStage ? 'step' : undefined}
              onClick={(event) => focusAfterJump(event, () => document.getElementById(id))}
              sx={{
                ...candidateGlass, display: 'block', flex: 1, p: { xs: 1.75, md: 2.25 },
                '&[aria-current="step"]': {
                  borderColor: 'primary.main', bgcolor: '#482739',
                  boxShadow: 'inset 0 1px 0 rgba(255, 210, 230, .28), 0 10px 32px rgba(106, 35, 79, .32)',
                },
                '&:hover': { borderColor: 'primary.light' },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.25} useFlexGap>
                <Typography component="span" variant="body2" aria-hidden="true" sx={{ color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>0{index + 1}</Typography>
                <Typography component="span" sx={{ fontWeight: 750, fontSize: '1.125rem' }}>{label}</Typography>
                <ArrowOutwardRoundedIcon fontSize="small" sx={{ color: 'primary.main', ml: 'auto' }} />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{description}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function WorkspaceStep({ id, title, description, children }) {
  return (
    <Box component="section" id={id} aria-labelledby={`${id}-heading`} tabIndex={-1} sx={{
      ...candidateGlass, scrollMarginTop: 24, minWidth: 0, p: { xs: 2, sm: 3, lg: 4 },
    }}>
      <Typography id={`${id}-heading`} component="h2" sx={sectionTitle}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2.5, maxWidth: '42rem' }}>{description}</Typography>
      {children}
    </Box>
  );
}

function NextStep({ id, children }) {
  return (
    <Button href={`#${id}`} endIcon={<ArrowDownwardRoundedIcon />} sx={{ mt: 2, px: 0.5 }}
      onClick={(event) => focusAfterJump(event, () => document.getElementById(id))}
    >
      {children}
    </Button>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const parsedResume = useSelector((state) => state.resume);
  const resumeVersion = useRef(0);
  const jobVersion = useRef(0);
  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [resumeError, setResumeError] = useState('');
  const [readingResume, setReadingResume] = useState(false);
  const [jobFile, setJobFile] = useState(null);
  const [jobText, setJobText] = useState('');
  const [jobError, setJobError] = useState('');
  const [readingJob, setReadingJob] = useState(false);
  const [targetCompany, setTargetCompany] = useState('Google');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [targetExperience, setTargetExperience] = useState('1-3');
  const [interviewTypes, setInterviewTypes] = useState(['DSA', 'System Design', 'Behavioral']);
  const [openingInterview, setOpeningInterview] = useState(false);
  const [interviewError, setInterviewError] = useState('');
  const [focusError, setFocusError] = useState('');

  const results = useMemo(
    () => jobText && analysis ? matchJobRequirements(extractRequirements(jobText), extractedText) : [],
    [jobText, analysis, extractedText],
  );

  useEffect(() => () => {
    resumeVersion.current += 1;
    jobVersion.current += 1;
  }, []);

  function selectResume(file) {
    resumeVersion.current += 1;
    const error = validateResumeFile(file);
    dispatch(clearParsedResume());
    setResumeFile(error ? null : file);
    setAnalysis(null);
    setExtractedText('');
    setReadingResume(false);
    setResumeError(error || '');
  }

  async function readResume() {
    if (!resumeFile || readingResume) return;
    const version = resumeVersion.current;
    setReadingResume(true);
    setResumeError('');
    try {
      const text = await extractResumeText(resumeFile);
      if (version !== resumeVersion.current) return;
      setExtractedText(text.trim() ? text : '');
      const result = analyzeResume(text, resumeFile.name);
      setAnalysis(result);
      dispatch(setParsedResume(result));
    } catch (error) {
      if (version === resumeVersion.current) setResumeError(error?.message || 'Could not analyze this résumé.');
    } finally {
      if (version === resumeVersion.current) setReadingResume(false);
    }
  }

  async function selectJobDescription(file) {
    const version = ++jobVersion.current;
    setJobFile(file);
    setJobText('');
    setJobError('');
    setReadingJob(true);
    try {
      const text = await extractJobDescriptionText(file);
      if (version === jobVersion.current) setJobText(text);
    } catch (error) {
      if (version !== jobVersion.current) return;
      setJobFile(null);
      setJobError(error?.message || 'Could not read this job description.');
    } finally {
      if (version === jobVersion.current) setReadingJob(false);
    }
  }

  async function openInterview(requirementFocus = null) {
    if (openingInterview) return;
    setOpeningInterview(true);
    setInterviewError('');
    setFocusError('');
    dispatch(setInterviewConfig({
      company: targetCompany,
      role: targetRole,
      interviewTypes,
      difficulty: targetExperience,
      requirementFocus,
    }));
    try {
      if (!await router.push('/interview')) setOpeningInterview(false);
    } catch {
      setOpeningInterview(false);
      const showError = requirementFocus ? setFocusError : setInterviewError;
      showError('Could not open the interview. Please try again.');
    }
  }

  function startInterview(event) {
    event.preventDefault();
    openInterview();
  }

  function practiseRequirement(result) {
    const focus = createRequirementFocus(result, extractedText);
    if (focus) openInterview(focus);
  }

  return (
    <ThemeProvider theme={candidateTheme}>
      <Head>
        <title>InterviewIQ | Practise for the job you want</title>
        <meta name="description" content="Check how your résumé matches a role, then practise interview questions based on your experience." />
      </Head>
      <Box sx={{
        minHeight: '100vh',
        colorScheme: 'dark',
        bgcolor: 'background.default',
        color: 'text.primary',
        '& :is(a, button, summary, input, select, [role="tabpanel"], section[tabindex]):focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 3,
        },
        '& .MuiCheckbox-root.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
      }}>
        <Box component="header" sx={{ bgcolor: '#130d17', borderBottom: 1, borderColor: 'divider' }}>
          <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.75, gap: 2 }}>
            <Typography component={Link} href="/landing" sx={{
              display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 750, fontSize: '1.2rem', letterSpacing: '-0.04em',
            }}>
              <Box component="span" aria-hidden="true" sx={{ color: 'primary.main', letterSpacing: '-0.13em', mr: 0.4 }}>/ /</Box>
              InterviewIQ
            </Typography>
            <Stack component="nav" direction="row" useFlexGap flexWrap="wrap" justifyContent="flex-end" spacing={{ xs: 0.5, sm: 2 }} aria-label="InterviewIQ">
              <Button component={Link} href="/story-bank" size="small" color="inherit" sx={{ px: 0.5 }}>Story Bank</Button>
              <Button component={Link} href="/recruiter" size="small" color="inherit" endIcon={<ArrowOutwardRoundedIcon />} sx={{ px: 0.5 }}>
                Recruiter sign-in
              </Button>
            </Stack>
          </Container>
        </Box>

        <Box component="main">
          <CandidateHero />
          <Box sx={{
            borderTop: 1, borderColor: 'divider',
            backgroundImage: 'radial-gradient(ellipse 46rem 42rem at 22% 8%, rgba(139, 59, 105, .23), transparent), radial-gradient(ellipse 44rem 55rem at 90% 65%, rgba(115, 54, 100, .22), transparent)',
          }}>
            <Container maxWidth="lg" sx={{
              pt: { xs: 3, md: 5 }, pb: { xs: 7, md: 9 },
            }}>
              <WorkspaceNavigation />
              <Stack spacing={{ xs: 3, md: 4 }} sx={{ minWidth: 0 }}>
                <WorkspaceStep id="resume-analysis" title="Résumé review" description="Upload your résumé to see what was extracted. You can also go directly to interview setup.">
                  <Box sx={reviewGrid}>
                    <DocumentUpload
                      title="Résumé" action={resumeFile ? 'Replace résumé' : 'Choose résumé'}
                      formats="PDF or DOCX" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      file={resumeFile} onSelect={selectResume} error={resumeError} primary={!resumeFile}
                    >
                      {resumeFile && !analysis && (
                        <Button variant="contained" onClick={readResume} disabled={readingResume}>Analyze résumé</Button>
                      )}
                      {readingResume && <ReadingStatus>Reading résumé…</ReadingStatus>}
                      <Box role="status">
                        {analysis && <Typography variant="body2">Résumé analyzed.</Typography>}
                      </Box>
                    </DocumentUpload>
                    <ResumeDocument analysis={analysis} extractedText={extractedText} />
                  </Box>
                  <NextStep id="job-description-match">Continue to job match</NextStep>
                </WorkspaceStep>

                <WorkspaceStep id="job-description-match" title="Job match" description="Compare a role’s requirements with quotes from your résumé.">
                  <Box sx={reviewGrid}>
                    <DocumentUpload
                      title="Job description" action={jobFile ? 'Replace job description' : 'Choose job description'}
                      formats="PDF, DOCX or TXT" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      file={jobFile} onSelect={selectJobDescription} error={jobError} primary={!jobFile}
                    />
                    <RequirementEvidence
                      results={results} isReading={readingJob} hasJobDescription={Boolean(jobText)} hasResume={Boolean(analysis)}
                      onPractise={practiseRequirement} openingInterview={openingInterview} error={focusError}
                    />
                  </Box>
                  <NextStep id="mock-interview-generator">Continue to interview setup</NextStep>
                </WorkspaceStep>

                <WorkspaceStep id="mock-interview-generator" title="Interview setup" description={
                  parsedResume ? 'Your analyzed résumé will be used for interview context.' : 'A résumé is optional. You can practise using your role and focus areas.'
                }>
                  <Paper component="form" variant="outlined" onSubmit={startInterview} sx={{ p: { xs: 2, sm: 3 } }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
                      {[
                        ['Target company', targetCompany, setTargetCompany, companyOptions],
                        ['Target role', targetRole, setTargetRole, roleOptions],
                        ['Experience level', targetExperience, setTargetExperience, experienceOptions],
                      ].map(([label, value, setValue, options]) => (
                        <TextField key={label} select label={label} value={value} onChange={(event) => setValue(event.target.value)} slotProps={{ select: { native: true } }}>
                          {options.map((option) => <option key={option} value={option}>{option}</option>)}
                        </TextField>
                      ))}
                    </Box>
                    <Box component="fieldset" sx={{ border: 0, mt: 3, mx: 0, mb: 0, p: 0, minWidth: 0 }}>
                      <Typography component="legend" sx={{ fontWeight: 700 }}>Focus areas</Typography>
                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' }, mt: 0.5 }}>
                        {interviewTypeOptions.map((type) => (
                          <FormControlLabel key={type} label={type} control={
                            <Checkbox checked={interviewTypes.includes(type)} onChange={(event) => {
                              const { checked } = event.target;
                              setInterviewTypes((current) => checked ? [...current, type] : current.filter((item) => item !== type));
                            }} />
                          } />
                        ))}
                      </Box>
                    </Box>
                    <Button type="submit" variant="contained" disabled={openingInterview} sx={{ mt: 2.5 }}>
                      {openingInterview ? 'Opening interview…' : 'Start interview'}
                    </Button>
                    {interviewError && <Alert severity="error" sx={{ mt: 2 }}>{interviewError}</Alert>}
                    <Box component="section" id="faq" aria-labelledby="interview-setup-help" sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider', scrollMarginTop: 16 }}>
                      <Typography id="interview-setup-help" component="h3" sx={{ fontWeight: 700 }}>Interview setup help</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        After opening the interview, select the <strong>Settings</strong> gear. Choose an AI model and enter its OpenAI or Gemini API key.
                        For live transcription, also enter your Azure Speech API key and region. Save your settings before practising.
                      </Typography>
                    </Box>
                  </Paper>
                </WorkspaceStep>
              </Stack>
            </Container>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
