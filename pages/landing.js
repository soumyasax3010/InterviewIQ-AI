import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  Grid,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { keyframes, styled } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import CodeIcon from '@mui/icons-material/Code';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MicIcon from '@mui/icons-material/Mic';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import SettingsIcon from '@mui/icons-material/Settings';
import SpeedIcon from '@mui/icons-material/Speed';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import FlowBreadcrumbs from '../components/FlowBreadcrumbs';
import { extractResumeText, validateResumeFile } from '../utils/resumeParser';
import { analyzeResume } from '../utils/resumeAnalyzer';
import { setParsedResume } from '../redux/resumeSlice';
import { setInterviewConfig } from '../redux/interviewConfigSlice';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: translateY(0); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.55; transform: scale(0.82); }
`;

const uploadGlow = keyframes`
  0%, 100% { box-shadow: 0 24px 80px rgba(0,0,0,0.3), 0 0 0 rgba(124,58,237,0); }
  50% { box-shadow: 0 28px 90px rgba(0,0,0,0.36), 0 0 42px rgba(124,58,237,0.12); }
`;

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const loadingBreathe = keyframes`
  0%, 100% { transform: scale(0.96); opacity: 0.7; }
  50% { transform: scale(1.04); opacity: 1; }
`;

const PageShell = styled(Box)({
  minHeight: '100vh',
  position: 'relative',
  overflow: 'hidden',
  color: '#FFFFFF',
  backgroundColor: '#09090B',
  backgroundImage:
    'radial-gradient(circle at 18% 8%, rgba(124, 58, 237, 0.18), transparent 28%), radial-gradient(circle at 86% 20%, rgba(34, 211, 238, 0.12), transparent 24%), linear-gradient(180deg, #09090B 0%, #09090B 42%, #09090B 100%)',
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  '& ::selection': {
    backgroundColor: 'rgba(167, 139, 250, 0.45)',
    color: '#FFFFFF',
  },
});

const HeroSection = styled(Box)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(13, 0, 11),
  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(9, 0, 8),
  },
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(7, 0, 6),
  },
}));

const FeaturePaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3.5),
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  color: '#FFFFFF',
  background: 'linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.025))',
  border: '1px solid rgba(255,255,255,0.09)',
  borderRadius: 20,
  boxShadow: '0 24px 80px rgba(0,0,0,0.22)',
  backdropFilter: 'blur(18px)',
  transition: 'transform 220ms ease, border-color 220ms ease, background 220ms ease',
  '&:hover': {
    transform: 'translateY(-6px)',
    borderColor: 'rgba(167,139,250,0.38)',
    background: 'linear-gradient(145deg, rgba(124,58,237,0.11), rgba(255,255,255,0.035))',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
}));

const FeatureIcon = styled(Avatar)(({ theme }) => ({
  width: theme.spacing(6),
  height: theme.spacing(6),
  marginBottom: theme.spacing(3),
  color: '#A78BFA',
  background: 'linear-gradient(145deg, rgba(124,58,237,0.24), rgba(34,211,238,0.1))',
  border: '1px solid rgba(167,139,250,0.28)',
}));

const Section = styled(Box)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(12, 0),
  scrollMarginTop: 80,
  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(9, 0),
  },
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(7, 0),
  },
}));

const Footer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(7, 0, 4),
  color: '#A1A1AA',
  borderTop: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(3,3,4,0.48)',
}));

const GlassPanel = styled(Paper)({
  color: '#FFFFFF',
  background: 'linear-gradient(145deg, rgba(20,20,26,0.86), rgba(11,11,15,0.74))',
  border: '1px solid rgba(255,255,255,0.11)',
  borderRadius: 24,
  boxShadow: '0 34px 110px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.05)',
  backdropFilter: 'blur(24px)',
});

const GradientText = styled('span')({
  background: 'linear-gradient(110deg, #FFFFFF 8%, #A78BFA 48%, #22D3EE 94%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
});

const SectionEyebrow = styled(Typography)({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 16,
  color: '#A78BFA',
  fontSize: '0.74rem',
  fontWeight: 700,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
});

const BrandMark = styled(Box)({
  width: 34,
  height: 34,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 10,
  color: '#FFFFFF',
  background: 'linear-gradient(145deg, #7C3AED, #A78BFA)',
  boxShadow: '0 8px 28px rgba(124,58,237,0.34)',
});

const features = [
  {
    icon: <RecordVoiceOverIcon />,
    title: 'Realistic Mock Interviews',
    description: 'Practice software engineering interviews in focused sessions that feel natural, relevant, and close to the real thing.',
  },
  {
    icon: <AutoAwesomeIcon />,
    title: 'Personalized AI Feedback',
    description: 'Turn every answer into clear, actionable guidance tailored to your experience and target role.',
  },
  {
    icon: <CodeIcon />,
    title: 'Technical Answer Coaching',
    description: 'Strengthen system design, coding, and behavioral answers with structured technical guidance.',
  },
  {
    icon: <SpeedIcon />,
    title: 'Company-Specific Practice',
    description: 'Prepare around the role, expectations, and interview patterns that matter for your target company.',
  },
  {
    icon: <SettingsIcon />,
    title: 'Resume-Aware Preparation',
    description: 'Connect your background to likely interview questions and practice telling a stronger career story.',
  },
  {
    icon: <QuestionAnswerIcon />,
    title: 'Performance Insights',
    description: 'Identify strengths, skill gaps, and the highest-impact areas to improve before interview day.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Connect your audio',
    description: 'Set your target role, interview focus, and preparation context for a practice session built around you.',
  },
  {
    number: '02',
    title: 'Practice under real conditions',
    description: 'Work through realistic technical questions while live transcription keeps the conversation organized.',
  },
  {
    number: '03',
    title: 'Improve with every answer',
    description: 'Use personalized AI feedback and performance insights to focus your next round of preparation.',
  },
];

const testimonials = [
  {
    quote: 'The interface disappears when I need to focus. The live context feels fast, calm, and genuinely useful.',
    name: 'Maya Chen',
    role: 'Senior Product Engineer',
    initials: 'MC',
  },
  {
    quote: 'InterviewIQ AI turns a stressful workflow into something structured. I always know what to do next.',
    name: 'Daniel Brooks',
    role: 'Engineering Candidate',
    initials: 'DB',
  },
  {
    quote: 'The question history and compact AI view are exactly the kind of details that make a tool feel premium.',
    name: 'Priya Raman',
    role: 'Technical Recruiter',
    initials: 'PR',
  },
];

const pricingPlans = [
  {
    name: 'Starter',
    price: '$0',
    description: 'Explore the core interview workspace.',
    features: ['Live transcription', 'AI response streaming', 'Question history'],
    cta: 'Start free',
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'For candidates who want a sharper edge.',
    features: ['Everything in Starter', 'Custom AI models', 'Picture-in-Picture mode', 'Advanced response controls'],
    cta: 'Try Pro',
    featured: true,
  },
  {
    name: 'Teams',
    price: 'Custom',
    description: 'A consistent workflow for hiring teams.',
    features: ['Everything in Pro', 'Shared team settings', 'Priority support'],
    cta: 'Contact us',
  },
];

const faqs = [
  {
    question: 'What do I need to start?',
    answer: 'Choose an OpenAI or Gemini model and add the corresponding API key. Azure Speech credentials enable live transcription.',
  },
  {
    question: 'Can InterviewIQ AI hear system audio and my microphone?',
    answer: 'Yes. You can capture shared browser-tab audio for the interviewer and your microphone for candidate input.',
  },
  {
    question: 'Which AI models are supported?',
    answer: 'InterviewIQ AI supports built-in OpenAI and Gemini options, plus custom model IDs configured from the settings panel.',
  },
  {
    question: 'Does it work in a compact window?',
    answer: 'Yes. The AI feedback log can open in Document Picture-in-Picture where supported, with a popup fallback.',
  },
];

const companyOptions = ['Google', 'Microsoft', 'Amazon', 'Apple', 'Netflix', 'Meta', 'Adobe', 'Uber', 'Atlassian', 'Salesforce', 'Custom'];
const roleOptions = ['Software Engineer', 'Frontend Engineer', 'Backend Engineer', 'Full Stack Engineer', 'AI Engineer', 'Data Engineer', 'Machine Learning Engineer'];
const experienceOptions = ['Fresher', '0-1', '1-3', '3-5', '5+'];
const interviewTypeOptions = ['DSA', 'System Design', 'Behavioral', 'OOP', 'DBMS', 'OS', 'Networking', 'HR'];

export default function LandingPage() {
  const resumeInputRef = useRef(null);
  const resumeAnalysisTimerRef = useRef(null);
  const [selectedResume, setSelectedResume] = useState(null);
  const [isResumeDragging, setIsResumeDragging] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState('');
  const [resumeAnalysisState, setResumeAnalysisState] = useState('idle');
  const jobDescriptionInputRef = useRef(null);
  const [selectedJobDescription, setSelectedJobDescription] = useState(null);
  const [isJobDescriptionDragging, setIsJobDescriptionDragging] = useState(false);
  const [jobDescriptionUploadError, setJobDescriptionUploadError] = useState('');
  const interviewGenerationTimerRef = useRef(null);
  const [targetCompany, setTargetCompany] = useState('Google');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [targetExperience, setTargetExperience] = useState('1-3');
  const [selectedInterviewTypes, setSelectedInterviewTypes] = useState(['DSA', 'System Design', 'Behavioral']);
  const [interviewGenerationState, setInterviewGenerationState] = useState('idle');
  const [flowNotice, setFlowNotice] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [resumeAnalysisError, setResumeAnalysisError] = useState('');

  const dispatch = useDispatch();
  const parsedResume = useSelector((state) => state.resume);

  const resumeScore = resumeAnalysis?.resumeScore ?? 0;
  const resumeScoreDeg = Math.round((resumeScore / 100) * 360);
  const atsLabel = resumeAnalysis?.atsLabel || '—';
  const atsColor = atsLabel === 'Excellent' ? '#67E8F9'
    : atsLabel === 'Good' ? '#A78BFA'
    : atsLabel === 'Fair' ? '#FBBF24'
    : '#FCA5A5';
  const yearsLabel = resumeAnalysis
    ? (resumeAnalysis.yearsOfExperience > 0
        ? `${resumeAnalysis.yearsOfExperience} Year${resumeAnalysis.yearsOfExperience === 1 ? '' : 's'}`
        : 'Not detected')
    : '—';

  useEffect(() => {
    return () => {
      if (interviewGenerationTimerRef.current) {
        clearTimeout(interviewGenerationTimerRef.current);
      }
      if (resumeAnalysisTimerRef.current) {
        clearTimeout(resumeAnalysisTimerRef.current);
      }
    };
  }, []);

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectResume = (file) => {
    if (!file) return;

    const error = validateResumeFile(file);
    if (error) {
      setSelectedResume(null);
      setResumeUploadError(error);
      setResumeAnalysis(null);
      setResumeAnalysisError('');
      setResumeAnalysisState('idle');
      return;
    }

    setSelectedResume(file);
    setResumeUploadError('');
    setResumeAnalysis(null);
    setResumeAnalysisError('');
    setResumeAnalysisState('idle');
  };

  const handleResumeDrop = (event) => {
    event.preventDefault();
    setIsResumeDragging(false);
    selectResume(event.dataTransfer.files?.[0]);
  };

  const openResumePicker = () => resumeInputRef.current?.click();

  const selectJobDescription = (file) => {
    if (!file) return;

    const normalizedName = file.name.toLowerCase();
    const isSupported = normalizedName.endsWith('.pdf') || normalizedName.endsWith('.docx') || normalizedName.endsWith('.txt');

    if (!isSupported) {
      setSelectedJobDescription(null);
      setJobDescriptionUploadError('Please select a PDF, DOCX, or TXT file.');
      return;
    }

    setSelectedJobDescription(file);
    setJobDescriptionUploadError('');
  };

  const handleJobDescriptionDrop = (event) => {
    event.preventDefault();
    setIsJobDescriptionDragging(false);
    selectJobDescription(event.dataTransfer.files?.[0]);
  };

  const openJobDescriptionPicker = () => jobDescriptionInputRef.current?.click();

  const handleResumeAnalysis = async () => {
    if (resumeAnalysisState === 'success') {
      scrollToSection('mock-interview-generator');
      return;
    }

    if (!selectedResume) {
      setResumeAnalysisError('Please upload a PDF or DOCX resume to analyze.');
      return;
    }

    if (resumeAnalysisTimerRef.current) clearTimeout(resumeAnalysisTimerRef.current);
    setResumeAnalysisError('');
    setResumeAnalysisState('loading');

    try {
      const text = await extractResumeText(selectedResume);
      const analysis = analyzeResume(text, selectedResume.name);
      setResumeAnalysis(analysis);
      dispatch(setParsedResume(analysis));
      setResumeAnalysisState('success');
      setFlowNotice('Resume analyzed successfully.');
    } catch (error) {
      setResumeAnalysis(null);
      setResumeAnalysisState('idle');
      setResumeAnalysisError(error?.message || 'Could not analyze this resume. Please try a different file.');
    } finally {
      resumeAnalysisTimerRef.current = null;
    }
  };

  const resetInterviewGeneration = () => {
    if (interviewGenerationTimerRef.current) {
      clearTimeout(interviewGenerationTimerRef.current);
      interviewGenerationTimerRef.current = null;
    }
    setInterviewGenerationState('idle');
  };

  const toggleInterviewType = (type) => {
    setSelectedInterviewTypes((currentTypes) => (
      currentTypes.includes(type)
        ? currentTypes.filter((currentType) => currentType !== type)
        : [...currentTypes, type]
    ));
    resetInterviewGeneration();
  };

  const handleGenerateInterview = () => {
    if (interviewGenerationTimerRef.current) {
      clearTimeout(interviewGenerationTimerRef.current);
    }

    // Persist the generator selections so the Interview workspace can build a
    // resume-aware prompt (company + role + interview types + difficulty).
    dispatch(setInterviewConfig({
      company: targetCompany,
      role: targetRole,
      interviewTypes: selectedInterviewTypes,
      difficulty: targetExperience,
    }));

    setInterviewGenerationState('loading');
    interviewGenerationTimerRef.current = setTimeout(() => {
      setInterviewGenerationState('success');
      setFlowNotice('Interview generated.');
      interviewGenerationTimerRef.current = null;
    }, 1600);
  };

  return (
    <PageShell>
      <Head>
        <title>InterviewIQ AI — AI Interview Preparation That Feels Real.</title>
        <meta name="description" content="InterviewIQ AI is an AI-powered interview preparation platform that helps software engineers prepare for technical interviews using realistic AI mock interviews, resume analysis, company-specific question generation, and personalized performance insights." />
        <meta name="theme-color" content="#09090B" />
        <meta property="og:title" content="InterviewIQ AI — AI Interview Preparation That Feels Real." />
        <meta property="og:description" content="Practice realistic software engineering interviews with AI-powered feedback, resume analysis, company-specific questions, and personalized performance insights." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          backgroundColor: 'rgba(9,9,11,0.72)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box component={Link} href="/landing" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none' }}>
              <BrandMark><AutoAwesomeIcon sx={{ fontSize: 19 }} /></BrandMark>
              <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.035em', fontSize: '1.08rem' }}>
                InterviewIQ AI
              </Typography>
            </Box>

            <Stack direction="row" spacing={3.5} sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
              {[
                ['Features', '#features'],
                ['How it works', '#how-it-works'],
                ['Pricing', '#pricing'],
                ['FAQ', '#faq'],
              ].map(([label, href]) => (
                <Box
                  component="a"
                  href={href}
                  key={label}
                  sx={{ color: '#A1A1AA', fontSize: '0.87rem', fontWeight: 500, textDecoration: 'none', transition: 'color 180ms ease', '&:hover': { color: '#FFFFFF' } }}
                >
                  {label}
                </Box>
              ))}
            </Stack>

            <Button
              component={Link}
              href="/landing#resume-analysis"
              variant="contained"
              endIcon={<ArrowForwardIcon sx={{ fontSize: '16px !important' }} />}
              sx={{
                minWidth: { xs: 0, sm: 138 },
                px: { xs: 1.75, sm: 2.25 },
                py: 1,
                borderRadius: 2.5,
                color: '#09090B',
                background: '#FFFFFF',
                fontSize: '0.82rem',
                fontWeight: 700,
                '&:hover': { background: '#FFFFFF', transform: 'translateY(-1px)', boxShadow: '0 8px 28px rgba(255,255,255,0.12)' },
              }}
            >
              Start preparing
            </Button>
          </Box>
        </Container>
      </Box>

      <Box component="main">
      <HeroSection>
        <Box sx={{ position: 'absolute', width: 520, height: 520, borderRadius: '50%', top: -180, left: '46%', background: 'rgba(124,58,237,0.12)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '0.95fr 1.05fr' }, gap: { xs: 7, lg: 9 }, alignItems: 'center' }}>
            <Box sx={{ animation: `${fadeUp} 700ms ease both`, textAlign: { xs: 'center', lg: 'left' } }}>
              <Chip
                icon={<AutoAwesomeIcon sx={{ color: '#A78BFA !important', fontSize: '16px !important' }} />}
                label="AI interview preparation platform"
                variant="outlined"
                sx={{ mb: 3, height: 32, color: '#A78BFA', borderColor: 'rgba(167,139,250,0.24)', background: 'rgba(124,58,237,0.08)', fontSize: '0.75rem', fontWeight: 600 }}
              />
              <Typography
                component="h1"
                sx={{
                  maxWidth: 720,
                  mx: { xs: 'auto', lg: 0 },
                  fontFamily: 'Manrope, sans-serif',
                  fontSize: { xs: '2.65rem', sm: '4rem', lg: '4.65rem' },
                  fontWeight: 700,
                  lineHeight: { xs: 1.08, sm: 1.02 },
                  letterSpacing: '-0.06em',
                }}
              >
                AI Interview Preparation <GradientText>That Feels Real.</GradientText>
              </Typography>
              <Typography component="p" sx={{ mt: 3, maxWidth: 610, mx: { xs: 'auto', lg: 0 }, color: '#A1A1AA', fontSize: { xs: '1rem', sm: '1.15rem' }, lineHeight: 1.75, letterSpacing: '-0.01em' }}>
                InterviewIQ AI is an AI-powered interview preparation platform that helps software engineers prepare with realistic AI mock interviews, resume analysis, company-specific questions, and personalized performance insights.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4, justifyContent: { xs: 'center', lg: 'flex-start' } }}>
                <Button
                  component={Link}
                  href="/landing#resume-analysis"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    px: 3.25,
                    py: 1.45,
                    borderRadius: 3,
                    color: '#FFFFFF',
                    background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                    fontWeight: 700,
                    boxShadow: '0 18px 46px rgba(124,58,237,0.3)',
                    transition: 'transform 180ms ease, box-shadow 180ms ease',
                    '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-2px)', boxShadow: '0 22px 54px rgba(124,58,237,0.4)' },
                  }}
                >
                  Analyze your resume
                </Button>
                <Button
                  component="a"
                  href="#how-it-works"
                  variant="outlined"
                  size="large"
                  startIcon={<PlayArrowRoundedIcon />}
                  sx={{ px: 3, py: 1.4, borderRadius: 3, color: '#e9e9ed', borderColor: 'rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.035)', '&:hover': { borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.07)' } }}
                >
                  See how it works
                </Button>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2.5 }} sx={{ mt: 3.5, alignItems: { xs: 'center', lg: 'flex-start' }, color: '#777780' }}>
                {['No account required', 'Your choice of AI', 'Setup in minutes'].map((item) => (
                  <Stack direction="row" spacing={0.75} alignItems="center" key={item}>
                    <CheckCircleOutlineIcon sx={{ fontSize: 15, color: '#22D3EE' }} />
                    <Typography sx={{ fontSize: '0.76rem' }}>{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>

            <Box sx={{ position: 'relative', animation: `${fadeUp} 760ms 120ms ease both` }}>
              <Box sx={{ position: 'absolute', inset: '12% 8%', background: 'linear-gradient(135deg, rgba(124,58,237,0.34), rgba(34,211,238,0.18))', filter: 'blur(80px)', opacity: 0.7 }} />
              <GlassPanel sx={{ position: 'relative', overflow: 'hidden', animation: `${float} 7s ease-in-out infinite`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}>
                <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <Stack direction="row" spacing={0.75}>
                    {['#ff6b6b', '#f6c85f', '#58d68d'].map((color) => <Box key={color} sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color, opacity: 0.8 }} />)}
                  </Stack>
                  <Typography sx={{ color: '#85858e', fontSize: '0.7rem', fontWeight: 600 }}>LIVE INTERVIEW</Typography>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#22D3EE', animation: `${pulse} 1.8s ease infinite` }} />
                    <Typography sx={{ color: '#22D3EE', fontSize: '0.7rem', fontWeight: 600 }}>Listening</Typography>
                  </Stack>
                </Box>

                <Box sx={{ p: { xs: 2, sm: 3 } }}>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(34,211,238,0.13)', color: '#22D3EE', border: '1px solid rgba(34,211,238,0.22)' }}>
                      <MicIcon sx={{ fontSize: 17 }} />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ color: '#777781', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em' }}>INTERVIEWER · JUST NOW</Typography>
                      <Typography sx={{ mt: 0.8, color: '#e7e7eb', fontSize: { xs: '0.86rem', sm: '0.95rem' }, lineHeight: 1.6 }}>
                        How would you design a notification system that scales to millions of users?
                      </Typography>
                    </Box>
                  </Stack>

                  <Box sx={{ mt: 2.5, ml: { xs: 0, sm: 6 }, p: { xs: 2, sm: 2.5 }, borderRadius: 3.5, bgcolor: 'rgba(124,58,237,0.07)', border: '1px solid rgba(167,139,250,0.16)' }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                      <BrandMark sx={{ width: 28, height: 28, borderRadius: 2 }}><BoltIcon sx={{ fontSize: 15 }} /></BrandMark>
                      <Typography sx={{ fontSize: '0.76rem', fontWeight: 700 }}>InterviewIQ AI</Typography>
                      <Chip label="Streaming" size="small" sx={{ ml: 'auto', height: 21, color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.1)', fontSize: '0.62rem' }} />
                    </Stack>
                    <Typography sx={{ color: '#c4c4cc', fontSize: { xs: '0.78rem', sm: '0.86rem' }, lineHeight: 1.7 }}>
                      Start with requirements: delivery channels, latency, user preferences, and retry guarantees. Then separate ingestion from delivery using a durable event queue...
                    </Typography>
                    <Box sx={{ mt: 2, display: 'grid', gap: 0.75 }}>
                      {[92, 76, 58].map((width) => <Box key={width} sx={{ width: `${width}%`, height: 5, borderRadius: 5, background: 'linear-gradient(90deg, rgba(255,255,255,0.11), rgba(255,255,255,0.035))' }} />)}
                    </Box>
                  </Box>

                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 2.5 }}>
                    {['Context aware', 'Low-latency', 'PiP ready'].map((label) => (
                      <Chip key={label} label={label} size="small" sx={{ height: 25, color: '#8e8e98', bgcolor: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.07)', fontSize: '0.65rem' }} />
                    ))}
                  </Stack>
                </Box>
              </GlassPanel>
            </Box>
          </Box>
        </Container>
      </HeroSection>

      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', bgcolor: 'rgba(255,255,255,0.018)' }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 2.5, md: 4 }} sx={{ py: 3, alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ color: '#676770', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase' }}>Powered by the tools you trust</Typography>
            <Stack direction="row" spacing={{ xs: 2.5, sm: 5 }} useFlexGap flexWrap="wrap" justifyContent="center">
              {['OpenAI', 'Gemini', 'Azure Speech', 'Live Markdown'].map((name) => (
                <Typography key={name} sx={{ color: '#8b8b94', fontFamily: 'Manrope, sans-serif', fontSize: { xs: '0.78rem', sm: '0.88rem' }, fontWeight: 700 }}>{name}</Typography>
              ))}
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Section id="features">
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 720, mb: { xs: 5, md: 7 } }}>
            <SectionEyebrow><AutoAwesomeIcon sx={{ fontSize: 15 }} /> Built for focus</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Everything you need. Nothing that gets in the way.
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              A calm, intelligent workspace designed around the pace of a real technical conversation.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            {features.map((feature) => (
              <Grid item xs={12} sm={6} md={4} key={feature.title}>
                <FeaturePaper elevation={0}>
                  <FeatureIcon>{feature.icon}</FeatureIcon>
                  <Typography component="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.08rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                    {feature.title}
                  </Typography>
                  <Typography sx={{ mt: 1.15, color: '#A1A1AA', fontSize: '0.88rem', lineHeight: 1.7 }}>
                    {feature.description}
                  </Typography>
                </FeaturePaper>
              </Grid>
            ))}
          </Grid>

          <GlassPanel elevation={0} sx={{ mt: 2.5, p: { xs: 2.5, sm: 3.5 }, borderRadius: 5, background: 'linear-gradient(120deg, rgba(124,58,237,0.1), rgba(10,10,14,0.86) 48%, rgba(34,211,238,0.07))' }}>
            <Grid container spacing={3}>
              {[
                { icon: <GraphicEqIcon />, value: 'Live', label: 'Two-source transcription' },
                { icon: <TrendingUpIcon />, value: '6 turns', label: 'Conversational context' },
                { icon: <LockOutlinedIcon />, value: 'Your keys', label: 'Provider flexibility' },
              ].map((item) => (
                <Grid item xs={12} sm={4} key={item.label}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ justifyContent: { xs: 'flex-start', sm: 'center' } }}>
                    <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: 2.5, color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.09)', '& svg': { fontSize: 20 } }}>{item.icon}</Box>
                    <Box>
                      <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '0.92rem' }}>{item.value}</Typography>
                      <Typography sx={{ color: '#777781', fontSize: '0.72rem' }}>{item.label}</Typography>
                    </Box>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </GlassPanel>
        </Container>
      </Section>

      <Section
        id="resume-analysis"
        sx={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'radial-gradient(circle at 50% 28%, rgba(124,58,237,0.11), transparent 38%)',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 720, mx: 'auto', mb: { xs: 5, md: 7 } }}>
            <FlowBreadcrumbs
              items={[{ label: 'Home', href: '/landing' }, { label: 'Resume Analysis' }]}
              sx={{ justifyContent: 'center', mb: 2 }}
            />
            <SectionEyebrow><DescriptionOutlinedIcon sx={{ fontSize: 15 }} /> Resume intelligence</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Resume Analysis
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Upload your resume and receive AI-powered insights before your interview.
            </Typography>
          </Box>

          <Box
            sx={{
              width: '100%',
              maxWidth: selectedResume ? 'none' : 760,
              mx: 'auto',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: selectedResume ? '0.86fr 1.14fr' : '1fr' },
              gap: 2.5,
              alignItems: 'start',
              transition: 'max-width 260ms ease',
            }}
          >
            <GlassPanel
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                animation: `${uploadGlow} 5.5s ease-in-out infinite`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <Box
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsResumeDragging(true);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsResumeDragging(true);
                }}
                onDragLeave={() => setIsResumeDragging(false)}
                onDrop={handleResumeDrop}
                sx={{
                  minHeight: { xs: 330, sm: 380 },
                  p: { xs: 3, sm: 5 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  cursor: 'pointer',
                  borderRadius: 4,
                  border: `1px dashed ${isResumeDragging ? 'rgba(34,211,238,0.72)' : selectedResume ? 'rgba(167,139,250,0.46)' : 'rgba(255,255,255,0.16)'}`,
                  background: isResumeDragging
                    ? 'linear-gradient(145deg, rgba(34,211,238,0.1), rgba(124,58,237,0.11))'
                    : selectedResume
                      ? 'linear-gradient(145deg, rgba(124,58,237,0.1), rgba(255,255,255,0.025))'
                      : 'rgba(255,255,255,0.022)',
                  transition: 'border-color 200ms ease, background 200ms ease, transform 200ms ease',
                  transform: isResumeDragging ? 'scale(1.01)' : 'scale(1)',
                  outline: 'none',
                  '&:focus-visible': { boxShadow: '0 0 0 3px rgba(167,139,250,0.35)' },
                }}
              >
                <input
                  ref={resumeInputRef}
                  type="file"
                  aria-label="Choose a PDF or DOCX resume"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  hidden
                  onChange={(event) => {
                    selectResume(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />

                <Box
                  sx={{
                    width: 76,
                    height: 76,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 4,
                    color: isResumeDragging ? '#22D3EE' : '#A78BFA',
                    background: isResumeDragging ? 'rgba(34,211,238,0.11)' : 'rgba(124,58,237,0.13)',
                    border: `1px solid ${isResumeDragging ? 'rgba(34,211,238,0.3)' : 'rgba(167,139,250,0.24)'}`,
                    transition: 'color 200ms ease, background 200ms ease, transform 200ms ease',
                    transform: isResumeDragging ? 'translateY(-5px)' : 'translateY(0)',
                  }}
                >
                  {selectedResume ? <DescriptionOutlinedIcon sx={{ fontSize: 34 }} /> : <CloudUploadOutlinedIcon sx={{ fontSize: 36 }} />}
                </Box>

                {selectedResume ? (
                  <>
                    <Typography sx={{ mt: 2.75, fontFamily: 'Manrope, sans-serif', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.02em', wordBreak: 'break-word' }}>
                      {selectedResume.name}
                    </Typography>
                    <Typography sx={{ mt: 0.75, color: '#A1A1AA', fontSize: '0.76rem' }}>
                      {(selectedResume.size / 1024 / 1024).toFixed(2)} MB · Ready for preview
                    </Typography>
                  </>
                ) : (
                  <>
                    <Chip
                      label="No uploaded resume"
                      size="small"
                      sx={{ mt: 2.5, color: '#A1A1AA', bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.65rem' }}
                    />
                    <Typography sx={{ mt: 2.75, fontFamily: 'Manrope, sans-serif', fontSize: { xs: '1.15rem', sm: '1.3rem' }, fontWeight: 700, letterSpacing: '-0.025em' }}>
                      Drag &amp; drop your resume
                    </Typography>
                    <Typography sx={{ mt: 1, maxWidth: 390, color: '#A1A1AA', fontSize: '0.84rem', lineHeight: 1.65 }}>
                      Drop your file here or choose it from your device to see a realistic analysis preview.
                    </Typography>
                  </>
                )}

                <Button
                  type="button"
                  variant="contained"
                  startIcon={<CloudUploadOutlinedIcon />}
                  onClick={(event) => {
                    event.stopPropagation();
                    openResumePicker();
                  }}
                  sx={{
                    mt: 3,
                    px: 3,
                    py: 1.2,
                    borderRadius: 3,
                    color: '#FFFFFF',
                    background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                    fontWeight: 700,
                    '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-1px)' },
                  }}
                >
                  Upload Resume
                </Button>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2.5 }}>
                  <Typography sx={{ color: '#71717A', fontSize: '0.68rem', fontWeight: 600 }}>SUPPORTED</Typography>
                  {['PDF', 'DOCX'].map((format) => (
                    <Chip key={format} label={format} size="small" sx={{ height: 23, color: '#A1A1AA', bgcolor: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.62rem', fontWeight: 700 }} />
                  ))}
                </Stack>

                {resumeUploadError && (
                  <Typography role="alert" sx={{ mt: 2, color: '#FCA5A5', fontSize: '0.75rem' }}>
                    {resumeUploadError}
                  </Typography>
                )}
              </Box>

              <Stack direction="row" spacing={0.8} alignItems="center" justifyContent="center" sx={{ mt: 2, color: '#71717A' }}>
                <LockOutlinedIcon sx={{ fontSize: 14 }} />
                <Typography sx={{ fontSize: '0.68rem' }}>Frontend preview only. Your file never leaves this page.</Typography>
              </Stack>
            </GlassPanel>

            {selectedResume && (
              <GlassPanel
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  animation: `${fadeUp} 460ms ease both`,
                  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                }}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography sx={{ color: '#A78BFA', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Analysis preview</Typography>
                    <Typography component="h3" sx={{ mt: 0.6, fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.03em' }}>Candidate profile</Typography>
                  </Box>
                  <Chip label={resumeAnalysis ? 'Resume insights' : 'Awaiting analysis'} size="small" sx={{ height: 26, color: '#22D3EE', bgcolor: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.18)', fontSize: '0.65rem', fontWeight: 700 }} />
                </Stack>

                <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                  {[
                    ['Candidate', resumeAnalysis?.fullName || '—'],
                    ['Experience', yearsLabel],
                  ].map(([label, value]) => (
                    <Box key={label} sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.028)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <Typography sx={{ color: '#71717A', fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</Typography>
                      <Typography sx={{ mt: 0.7, fontFamily: 'Manrope, sans-serif', fontSize: '0.94rem', fontWeight: 700 }}>{value}</Typography>
                    </Box>
                  ))}
                </Box>

                <Box sx={{ mt: 3 }}>
                  <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Detected Skills</Typography>
                  <Stack direction="row" spacing={0.8} useFlexGap flexWrap="wrap" sx={{ mt: 1.25 }}>
                    {(resumeAnalysis?.skills?.length ? resumeAnalysis.skills : []).map((skill) => (
                      <Chip key={skill} label={skill} size="small" sx={{ color: '#D4D4D8', bgcolor: 'rgba(124,58,237,0.1)', border: '1px solid rgba(167,139,250,0.16)', fontSize: '0.68rem' }} />
                    ))}
                    {(!resumeAnalysis || !resumeAnalysis.skills?.length) && (
                      <Typography sx={{ color: '#71717A', fontSize: '0.72rem' }}>Skills will appear here after analysis.</Typography>
                    )}
                  </Stack>
                </Box>

                <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '0.9fr 1.1fr' }, gap: 1.5 }}>
                  <Box sx={{ p: 2.25, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.028)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Box role="img" aria-label={`Resume score: ${resumeScore} out of 100`} sx={{ width: 82, height: 82, flex: '0 0 auto', p: '7px', borderRadius: '50%', background: `conic-gradient(#7C3AED 0deg ${resumeScoreDeg}deg, rgba(255,255,255,0.07) ${resumeScoreDeg}deg 360deg)` }}>
                      <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#111114' }}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.15rem', fontWeight: 800, lineHeight: 1 }}>{resumeScore || '—'}</Typography>
                          <Typography sx={{ mt: 0.3, color: '#71717A', fontSize: '0.52rem' }}>/ 100</Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Box>
                      <Typography sx={{ color: '#71717A', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Resume Score</Typography>
                      <Typography sx={{ mt: 0.65, fontFamily: 'Manrope, sans-serif', fontSize: '0.98rem', fontWeight: 700 }}>{resumeScore ? `${resumeScore} / 100` : '— / 100'}</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(34,211,238,0.045)', border: '1px solid rgba(34,211,238,0.12)' }}>
                    <Typography sx={{ color: '#71717A', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase' }}>ATS Compatibility</Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.4 }}>
                      <CheckCircleOutlineIcon sx={{ color: '#22D3EE', fontSize: 22 }} />
                      <Typography sx={{ color: atsColor, fontFamily: 'Manrope, sans-serif', fontSize: '1rem', fontWeight: 700 }}>{atsLabel}</Typography>
                    </Stack>
                  </Box>
                </Box>

                <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Strengths</Typography>
                    <Stack spacing={1.1} sx={{ mt: 1.6 }}>
                      {(resumeAnalysis?.strengths?.length ? resumeAnalysis.strengths : ['Strengths will appear here after analysis.']).map((strength) => (
                        <Stack direction="row" spacing={1} alignItems="flex-start" key={strength}>
                          <CheckCircleOutlineIcon sx={{ mt: '1px', color: '#22D3EE', fontSize: 15 }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{strength}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Suggestions</Typography>
                    <Stack spacing={1.1} sx={{ mt: 1.6 }}>
                      {(resumeAnalysis?.suggestions?.length ? resumeAnalysis.suggestions : ['Suggestions will appear here after analysis.']).map((suggestion) => (
                        <Stack direction="row" spacing={1} alignItems="flex-start" key={suggestion}>
                          <Box sx={{ width: 5, height: 5, mt: '6px', flex: '0 0 auto', borderRadius: '50%', bgcolor: '#A78BFA' }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{suggestion}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                </Box>

                {resumeAnalysisError && (
                  <Typography role="alert" sx={{ mt: 3, color: '#FCA5A5', fontSize: '0.75rem', lineHeight: 1.5 }}>
                    {resumeAnalysisError}
                  </Typography>
                )}

                {resumeAnalysis && (
                  <Box sx={{ mt: 3, display: 'grid', gap: 3 }}>
                    <Box>
                      <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Contact &amp; Links</Typography>
                      <Box sx={{ mt: 1.25, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                        {[
                          ['Email', resumeAnalysis.email || 'Not found'],
                          ['Phone', resumeAnalysis.phone || 'Not found'],
                          ['LinkedIn', resumeAnalysis.linkedin ? resumeAnalysis.linkedin.replace(/^https?:\/\//, '') : 'Not found'],
                          ['GitHub', resumeAnalysis.github ? resumeAnalysis.github.replace(/^https?:\/\//, '') : 'Not found'],
                          ['Portfolio', resumeAnalysis.portfolio ? resumeAnalysis.portfolio.replace(/^https?:\/\//, '') : 'Not found'],
                        ].map(([label, value]) => (
                          <Stack key={label} direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ px: 1.5, py: 1.2, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.025)' }}>
                            <Typography sx={{ color: '#71717A', fontSize: '0.69rem', fontWeight: 600, flex: '0 0 auto' }}>{label}</Typography>
                            <Typography sx={{ color: '#D4D4D8', fontSize: '0.72rem', fontWeight: 600, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</Typography>
                          </Stack>
                        ))}
                      </Box>
                    </Box>

                    {[
                      ['Programming Languages', resumeAnalysis.programmingLanguages],
                      ['Frameworks', resumeAnalysis.frameworks],
                      ['Databases', resumeAnalysis.databases],
                      ['Cloud', resumeAnalysis.cloud],
                      ['DevOps', resumeAnalysis.devops],
                      ['AI / ML', resumeAnalysis.aiml],
                    ].filter(([, items]) => items && items.length).map(([label, items]) => (
                      <Box key={label}>
                        <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>{label}</Typography>
                        <Stack direction="row" spacing={0.8} useFlexGap flexWrap="wrap" sx={{ mt: 1.25 }}>
                          {items.map((item) => (
                            <Chip key={item} label={item} size="small" sx={{ color: '#D4D4D8', bgcolor: 'rgba(124,58,237,0.1)', border: '1px solid rgba(167,139,250,0.16)', fontSize: '0.68rem' }} />
                          ))}
                        </Stack>
                      </Box>
                    ))}

                    {resumeAnalysis.workExperience?.length > 0 && (
                      <Box>
                        <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Work Experience</Typography>
                        <Stack spacing={1.25} sx={{ mt: 1.6 }}>
                          {resumeAnalysis.workExperience.map((entry, idx) => (
                            <Box key={idx} sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                              <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.86rem', fontWeight: 700 }}>{entry.role}{entry.company ? ` · ${entry.company}` : ''}</Typography>
                              {entry.duration && <Typography sx={{ mt: 0.25, color: '#71717A', fontSize: '0.68rem' }}>{entry.duration}</Typography>}
                              {entry.bullets?.length > 0 && (
                                <Stack spacing={0.5} sx={{ mt: 1 }}>
                                  {entry.bullets.map((b, i) => (
                                    <Stack direction="row" spacing={1} alignItems="flex-start" key={i}>
                                      <Box sx={{ width: 4, height: 4, mt: '6px', flex: '0 0 auto', borderRadius: '50%', bgcolor: '#A78BFA' }} />
                                      <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{b}</Typography>
                                    </Stack>
                                  ))}
                                </Stack>
                              )}
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {resumeAnalysis.projects?.length > 0 && (
                      <Box>
                        <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Projects</Typography>
                        <Stack spacing={1.25} sx={{ mt: 1.6 }}>
                          {resumeAnalysis.projects.map((project, idx) => (
                            <Box key={idx} sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                              <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.86rem', fontWeight: 700 }}>{project.name}</Typography>
                              {project.description && <Typography sx={{ mt: 0.4, color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{project.description}</Typography>}
                              {project.technologies?.length > 0 && (
                                <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                                  {project.technologies.map((t) => (
                                    <Chip key={t} label={t} size="small" sx={{ height: 22, color: '#D4D4D8', bgcolor: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.16)', fontSize: '0.62rem' }} />
                                  ))}
                                </Stack>
                              )}
                              {project.link && <Typography component="a" href={project.link} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-block', mt: 0.8, color: '#22D3EE', fontSize: '0.68rem', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{project.link.replace(/^https?:\/\//, '')}</Typography>}
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {resumeAnalysis.education?.length > 0 && (
                      <Box>
                        <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Education</Typography>
                        <Stack spacing={1} sx={{ mt: 1.6 }}>
                          {resumeAnalysis.education.map((edu, idx) => (
                            <Box key={idx} sx={{ p: 1.75, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                              <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', fontWeight: 700 }}>{edu.degree}{edu.year ? ` · ${edu.year}` : ''}</Typography>
                              <Typography sx={{ mt: 0.3, color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{edu.detail}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {resumeAnalysis.certifications?.length > 0 && (
                      <Box>
                        <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', fontWeight: 700 }}>Certifications</Typography>
                        <Stack spacing={0.6} sx={{ mt: 1.6 }}>
                          {resumeAnalysis.certifications.map((cert, idx) => (
                            <Stack direction="row" spacing={1} alignItems="flex-start" key={idx}>
                              <CheckCircleOutlineIcon sx={{ mt: '1px', color: '#22D3EE', fontSize: 15 }} />
                              <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{cert}</Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(124,58,237,0.06)', border: '1px solid rgba(167,139,250,0.16)' }}>
                      <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>ATS Breakdown</Typography>
                      <Box sx={{ mt: 1.6, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                        {[
                          ['ATS Compatibility', `${resumeAnalysis.atsScore}/100`],
                          ['Keyword Coverage', `${resumeAnalysis.keywordCoverage}/100`],
                          ['Action Verb Quality', `${resumeAnalysis.actionVerbQuality}/100`],
                          ['Formatting', `${resumeAnalysis.formattingCompleteness}/100`],
                          ['Project Strength', `${resumeAnalysis.projectStrength}/100`],
                          ['Experience Strength', `${resumeAnalysis.experienceStrength}/100`],
                        ].map(([label, value]) => (
                          <Stack key={label} direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ px: 1.5, py: 1.1, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.03)' }}>
                            <Typography sx={{ color: '#71717A', fontSize: '0.68rem', fontWeight: 600 }}>{label}</Typography>
                            <Typography sx={{ color: '#D4D4D8', fontSize: '0.72rem', fontWeight: 700 }}>{value}</Typography>
                          </Stack>
                        ))}
                      </Box>
                      {resumeAnalysis.missingSections?.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography sx={{ color: '#71717A', fontSize: '0.68rem', fontWeight: 700 }}>Missing Sections</Typography>
                          <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                            {resumeAnalysis.missingSections.map((section) => (
                              <Chip key={section} label={section} size="small" sx={{ height: 24, color: '#FCA5A5', bgcolor: 'rgba(252,165,165,0.08)', border: '1px solid rgba(252,165,165,0.18)', fontSize: '0.62rem' }} />
                            ))}
                          </Stack>
                        </Box>
                      )}
                    </Box>
                  </Box>
                )}

                <Button
                  type="button"
                  fullWidth
                  variant="contained"
                  startIcon={resumeAnalysisState === 'loading' ? <CircularProgress size={17} color="inherit" /> : <AutoAwesomeIcon />}
                  onClick={handleResumeAnalysis}
                  disabled={resumeAnalysisState === 'loading'}
                  sx={{ mt: 3, py: 1.35, borderRadius: 3, color: '#FFFFFF', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', fontWeight: 700, '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-1px)' } }}
                >
                  {resumeAnalysisState === 'loading'
                    ? 'Analyzing...'
                    : resumeAnalysisState === 'success'
                      ? 'Continue to Interview Generator'
                      : 'Analyze Resume'}
                </Button>
              </GlassPanel>
            )}
          </Box>
        </Container>
      </Section>

      <Section
        id="job-description-match"
        sx={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.012), rgba(124,58,237,0.035), rgba(255,255,255,0.008))',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 720, mx: 'auto', mb: { xs: 5, md: 7 } }}>
            <SectionEyebrow><TrendingUpIcon sx={{ fontSize: 15 }} /> Role intelligence</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Job Description Match
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Upload a Job Description to see how well your resume matches the role.
            </Typography>
          </Box>

          <Box
            sx={{
              width: '100%',
              maxWidth: selectedJobDescription ? 'none' : 760,
              mx: 'auto',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: selectedJobDescription ? '0.82fr 1.18fr' : '1fr' },
              gap: 2.5,
              alignItems: 'start',
              transition: 'max-width 260ms ease',
            }}
          >
            <GlassPanel
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                animation: `${uploadGlow} 5.8s 280ms ease-in-out infinite`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <Box
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsJobDescriptionDragging(true);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsJobDescriptionDragging(true);
                }}
                onDragLeave={() => setIsJobDescriptionDragging(false)}
                onDrop={handleJobDescriptionDrop}
                sx={{
                  minHeight: selectedJobDescription ? 270 : { xs: 330, sm: 380 },
                  p: { xs: 3, sm: 4 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderRadius: 4,
                  border: `1px dashed ${isJobDescriptionDragging ? 'rgba(34,211,238,0.72)' : selectedJobDescription ? 'rgba(167,139,250,0.46)' : 'rgba(255,255,255,0.16)'}`,
                  background: isJobDescriptionDragging
                    ? 'linear-gradient(145deg, rgba(34,211,238,0.1), rgba(124,58,237,0.11))'
                    : selectedJobDescription
                      ? 'linear-gradient(145deg, rgba(124,58,237,0.1), rgba(255,255,255,0.025))'
                      : 'rgba(255,255,255,0.022)',
                  transition: 'min-height 220ms ease, border-color 200ms ease, background 200ms ease, transform 200ms ease',
                  transform: isJobDescriptionDragging ? 'scale(1.01)' : 'scale(1)',
                }}
              >
                <input
                  ref={jobDescriptionInputRef}
                  type="file"
                  aria-label="Choose a PDF, DOCX, or TXT job description"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  hidden
                  onChange={(event) => {
                    selectJobDescription(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />

                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 4,
                    color: isJobDescriptionDragging ? '#22D3EE' : '#A78BFA',
                    background: isJobDescriptionDragging ? 'rgba(34,211,238,0.11)' : 'rgba(124,58,237,0.13)',
                    border: `1px solid ${isJobDescriptionDragging ? 'rgba(34,211,238,0.3)' : 'rgba(167,139,250,0.24)'}`,
                    transition: 'color 200ms ease, background 200ms ease, transform 200ms ease',
                    transform: isJobDescriptionDragging ? 'translateY(-5px)' : 'translateY(0)',
                  }}
                >
                  <DescriptionOutlinedIcon sx={{ fontSize: 34 }} />
                </Box>

                {selectedJobDescription ? (
                  <>
                    <Typography sx={{ mt: 2.5, fontFamily: 'Manrope, sans-serif', fontSize: '1.02rem', fontWeight: 700, letterSpacing: '-0.02em', wordBreak: 'break-word' }}>
                      {selectedJobDescription.name}
                    </Typography>
                    <Typography sx={{ mt: 0.7, color: '#A1A1AA', fontSize: '0.74rem' }}>
                      {(selectedJobDescription.size / 1024 / 1024).toFixed(2)} MB · Ready to match
                    </Typography>
                  </>
                ) : (
                  <>
                    <Typography sx={{ mt: 2.75, fontFamily: 'Manrope, sans-serif', fontSize: { xs: '1.15rem', sm: '1.3rem' }, fontWeight: 700, letterSpacing: '-0.025em' }}>
                      Drag &amp; drop a job description
                    </Typography>
                    <Typography sx={{ mt: 1, maxWidth: 390, color: '#A1A1AA', fontSize: '0.84rem', lineHeight: 1.65 }}>
                      Add the role description to preview your resume alignment and preparation priorities.
                    </Typography>
                  </>
                )}

                <Button
                  type="button"
                  variant="contained"
                  startIcon={<CloudUploadOutlinedIcon />}
                  onClick={openJobDescriptionPicker}
                  sx={{
                    mt: 3,
                    px: 3,
                    py: 1.2,
                    borderRadius: 3,
                    color: '#FFFFFF',
                    background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                    fontWeight: 700,
                    '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-1px)' },
                  }}
                >
                  Upload Job Description
                </Button>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2.5 }}>
                  <Typography sx={{ color: '#71717A', fontSize: '0.68rem', fontWeight: 600 }}>SUPPORTED</Typography>
                  {['PDF', 'DOCX', 'TXT'].map((format) => (
                    <Chip key={format} label={format} size="small" sx={{ height: 23, color: '#A1A1AA', bgcolor: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.62rem', fontWeight: 700 }} />
                  ))}
                </Stack>

                {jobDescriptionUploadError && (
                  <Typography role="alert" sx={{ mt: 2, color: '#FCA5A5', fontSize: '0.75rem' }}>
                    {jobDescriptionUploadError}
                  </Typography>
                )}
              </Box>

              {selectedJobDescription && (
                <Box sx={{ mt: 2, display: 'grid', gap: 1 }}>
                  {[
                    ['Company Name', 'Google'],
                    ['Role', 'Software Engineer'],
                    ['Experience Required', '2+ Years'],
                  ].map(([label, value]) => (
                    <Stack key={label} direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ px: 1.5, py: 1.2, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.025)' }}>
                      <Typography sx={{ color: '#71717A', fontSize: '0.69rem', fontWeight: 600 }}>{label}</Typography>
                      <Typography sx={{ color: '#D4D4D8', fontSize: '0.75rem', fontWeight: 700, textAlign: 'right' }}>{value}</Typography>
                    </Stack>
                  ))}
                </Box>
              )}

              <Stack direction="row" spacing={0.8} alignItems="center" justifyContent="center" sx={{ mt: 2, color: '#71717A' }}>
                <LockOutlinedIcon sx={{ fontSize: 14 }} />
                <Typography sx={{ fontSize: '0.68rem' }}>Frontend preview only. No document is uploaded.</Typography>
              </Stack>
            </GlassPanel>

            {selectedJobDescription && (
              <GlassPanel
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  animation: `${fadeUp} 480ms ease both`,
                  transition: 'transform 220ms ease, border-color 220ms ease',
                  '&:hover': { transform: 'translateY(-3px)', borderColor: 'rgba(167,139,250,0.24)' },
                  '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' },
                }}
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography sx={{ color: '#A78BFA', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Match analysis</Typography>
                    <Typography component="h3" sx={{ mt: 0.6, fontFamily: 'Manrope, sans-serif', fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.03em' }}>Resume-to-role alignment</Typography>
                  </Box>
                  <Chip label="Demo analysis" size="small" sx={{ height: 26, color: '#22D3EE', bgcolor: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.18)', fontSize: '0.65rem', fontWeight: 700 }} />
                </Stack>

                <Box sx={{ mt: 3, p: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: 3, borderRadius: 4, background: 'linear-gradient(130deg, rgba(124,58,237,0.12), rgba(34,211,238,0.045))', border: '1px solid rgba(167,139,250,0.14)' }}>
                  <Box role="img" aria-label="Overall resume match score: 87 percent" sx={{ width: 124, height: 124, flex: '0 0 auto', p: '9px', borderRadius: '50%', background: 'conic-gradient(#7C3AED 0deg 313deg, rgba(255,255,255,0.07) 313deg 360deg)', boxShadow: '0 0 38px rgba(124,58,237,0.18)' }}>
                    <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#111114' }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.65rem', fontWeight: 800, lineHeight: 1 }}>87%</Typography>
                        <Typography sx={{ mt: 0.45, color: '#71717A', fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.08em' }}>MATCH</Typography>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                    <Typography sx={{ color: '#71717A', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Overall Match Score</Typography>
                    <Typography sx={{ mt: 0.8, fontFamily: 'Manrope, sans-serif', fontSize: '1.3rem', fontWeight: 700 }}>Strong match for this role</Typography>
                    <Typography sx={{ mt: 0.8, maxWidth: 390, color: '#A1A1AA', fontSize: '0.78rem', lineHeight: 1.65 }}>Your full-stack background aligns well. Cloud infrastructure keywords are the clearest opportunity to improve.</Typography>
                  </Box>
                </Box>

                <Box sx={{ mt: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(34,211,238,0.035)', border: '1px solid rgba(34,211,238,0.1)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Skills Matched</Typography>
                    <Stack spacing={1} sx={{ mt: 1.6 }}>
                      {['React', 'Node.js', 'JavaScript', 'MongoDB', 'REST APIs'].map((skill) => (
                        <Stack direction="row" spacing={1} alignItems="center" key={skill}>
                          <CheckCircleOutlineIcon sx={{ color: '#22D3EE', fontSize: 15 }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem' }}>{skill}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Missing Skills</Typography>
                    <Stack spacing={1} sx={{ mt: 1.6 }}>
                      {['Docker', 'Kubernetes', 'AWS', 'CI/CD'].map((skill) => (
                        <Stack direction="row" spacing={1} alignItems="center" key={skill}>
                          <Box sx={{ width: 5, height: 5, flex: '0 0 auto', borderRadius: '50%', bgcolor: '#A78BFA' }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem' }}>{skill}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                </Box>

                <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Strengths</Typography>
                    <Stack spacing={1.1} sx={{ mt: 1.6 }}>
                      {['Strong Full Stack Experience', 'Good Project Portfolio', 'MERN Stack Alignment'].map((strength) => (
                        <Stack direction="row" spacing={1} alignItems="flex-start" key={strength}>
                          <CheckCircleOutlineIcon sx={{ mt: '1px', color: '#22D3EE', fontSize: 15 }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{strength}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box sx={{ p: 2.25, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.82rem', fontWeight: 700 }}>Recommendations</Typography>
                    <Stack spacing={1.1} sx={{ mt: 1.6 }}>
                      {['Add cloud deployment experience', 'Mention Docker projects', 'Improve system design keywords'].map((recommendation) => (
                        <Stack direction="row" spacing={1} alignItems="flex-start" key={recommendation}>
                          <Box sx={{ width: 5, height: 5, mt: '6px', flex: '0 0 auto', borderRadius: '50%', bgcolor: '#A78BFA' }} />
                          <Typography sx={{ color: '#A1A1AA', fontSize: '0.72rem', lineHeight: 1.5 }}>{recommendation}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mt: 3 }}>
                  <Button
                    type="button"
                    variant="contained"
                    size="large"
                    startIcon={<AutoAwesomeIcon />}
                    onClick={() => scrollToSection('mock-interview-generator')}
                    sx={{ flex: 1.25, py: 1.35, borderRadius: 3, color: '#FFFFFF', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', fontWeight: 700, '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-1px)', boxShadow: '0 16px 36px rgba(124,58,237,0.22)' } }}
                  >
                    Generate Company-Specific Interview
                  </Button>
                  <Button
                    component={Link}
                    href="/report"
                    variant="outlined"
                    size="large"
                    sx={{ flex: 0.75, py: 1.3, borderRadius: 3, color: '#E4E4E7', borderColor: 'rgba(255,255,255,0.14)', bgcolor: 'rgba(255,255,255,0.025)', fontWeight: 700, '&:hover': { borderColor: 'rgba(167,139,250,0.4)', bgcolor: 'rgba(124,58,237,0.07)', transform: 'translateY(-1px)' } }}
                  >
                    View Detailed Report
                  </Button>
                </Stack>
              </GlassPanel>
            )}
          </Box>
        </Container>
      </Section>

      <Section
        id="mock-interview-generator"
        sx={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'radial-gradient(circle at 72% 35%, rgba(124,58,237,0.12), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.012), rgba(255,255,255,0.004))',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 740, mx: 'auto', mb: { xs: 5, md: 7 } }}>
            <FlowBreadcrumbs
              items={[{ label: 'Home', href: '/landing' }, { label: 'Interview Generator' }]}
              sx={{ justifyContent: 'center', mb: 2 }}
            />
            <SectionEyebrow><AutoAwesomeIcon sx={{ fontSize: 15 }} /> AI interview builder</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Generate Mock Interview
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Create realistic interview sessions tailored to your resume and target company.
            </Typography>
            <Button
              component="a"
              href="#resume-analysis"
              startIcon={<ArrowBackIcon />}
              sx={{ mt: 1.5, color: '#71717A', fontSize: '0.72rem', '&:hover': { color: '#D4D4D8', bgcolor: 'rgba(255,255,255,0.04)' } }}
            >
              Back to Resume Analysis
            </Button>
          </Box>

          <Grid container spacing={2.5} alignItems="flex-start">
            <Grid item xs={12} lg={7}>
              <GlassPanel elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 3.5 }}>
                  <Box>
                    <Typography sx={{ color: '#A78BFA', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Session setup</Typography>
                    <Typography sx={{ mt: 0.6, fontFamily: 'Manrope, sans-serif', fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Shape your interview</Typography>
                  </Box>
                  <Chip label="4 steps" size="small" sx={{ height: 26, color: '#A1A1AA', bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.65rem', fontWeight: 700 }} />
                </Stack>

                <Grid container spacing={2}>
                  {[
                    { step: 'Step 1', label: 'Target Company', value: targetCompany, options: companyOptions, onChange: setTargetCompany },
                    { step: 'Step 2', label: 'Role', value: targetRole, options: roleOptions, onChange: setTargetRole },
                    { step: 'Step 3', label: 'Experience', value: targetExperience, options: experienceOptions, onChange: setTargetExperience },
                  ].map((field) => (
                    <Grid item xs={12} md={field.label === 'Experience' ? 4 : 6} key={field.label}>
                      <Box sx={{ p: 2, height: '100%', borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        <Typography sx={{ color: '#71717A', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.11em', textTransform: 'uppercase' }}>{field.step}</Typography>
                        <Typography sx={{ mt: 0.7, mb: 1.4, fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', fontWeight: 700 }}>{field.label}</Typography>
                        <FormControl fullWidth size="small">
                          <Select
                            value={field.value}
                            onChange={(event) => {
                              field.onChange(event.target.value);
                              resetInterviewGeneration();
                            }}
                            inputProps={{ 'aria-label': field.label }}
                            MenuProps={{
                              PaperProps: {
                                sx: {
                                  mt: 0.75,
                                  color: '#E4E4E7',
                                  bgcolor: '#18181B',
                                  border: '1px solid rgba(255,255,255,0.1)',
                                  boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
                                  '& .MuiMenuItem-root': { fontSize: '0.8rem' },
                                  '& .MuiMenuItem-root.Mui-selected': { bgcolor: 'rgba(124,58,237,0.18)' },
                                  '& .MuiMenuItem-root.Mui-selected:hover': { bgcolor: 'rgba(124,58,237,0.24)' },
                                },
                              },
                            }}
                            sx={{
                              height: 46,
                              color: '#E4E4E7',
                              bgcolor: 'rgba(9,9,11,0.52)',
                              borderRadius: 2.5,
                              fontSize: '0.8rem',
                              '& .MuiSelect-icon': { color: '#71717A' },
                              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(167,139,250,0.34)' },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#7C3AED' },
                            }}
                          >
                            {field.options.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                          </Select>
                        </FormControl>
                      </Box>
                    </Grid>
                  ))}

                  <Grid item xs={12} md={8}>
                    <Box sx={{ p: 2, height: '100%', borderRadius: 3, bgcolor: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <Typography sx={{ color: '#71717A', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.11em', textTransform: 'uppercase' }}>Step 4</Typography>
                      <Typography sx={{ mt: 0.7, fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', fontWeight: 700 }}>Interview Type</Typography>
                      <Typography sx={{ mt: 0.5, color: '#71717A', fontSize: '0.68rem' }}>Choose one or more focus areas.</Typography>

                      <Box sx={{ mt: 1.75, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 1 }}>
                        {interviewTypeOptions.map((type) => {
                          const isSelected = selectedInterviewTypes.includes(type);
                          return (
                            <Box
                              component="label"
                              key={type}
                              sx={{
                                minHeight: 48,
                                px: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: 2.25,
                                color: isSelected ? '#FFFFFF' : '#A1A1AA',
                                bgcolor: isSelected ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${isSelected ? 'rgba(167,139,250,0.34)' : 'rgba(255,255,255,0.07)'}`,
                                transition: 'transform 180ms ease, border-color 180ms ease, background 180ms ease',
                                '&:hover': { transform: 'translateY(-2px)', borderColor: 'rgba(167,139,250,0.38)' },
                              }}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={() => toggleInterviewType(type)}
                                size="small"
                                sx={{ p: 0.5, mr: 0.5, color: '#52525B', '&.Mui-checked': { color: '#A78BFA' } }}
                              />
                              <Typography sx={{ fontSize: '0.7rem', fontWeight: isSelected ? 700 : 500 }}>{type}</Typography>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mt: 2.5, color: '#71717A' }}>
                  <LockOutlinedIcon sx={{ fontSize: 14 }} />
                  <Typography sx={{ fontSize: '0.68rem' }}>Demo configuration only. No AI request is made.</Typography>
                </Stack>
              </GlassPanel>
            </Grid>

            <Grid item xs={12} lg={5}>
              <GlassPanel
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  minHeight: { xs: 0, lg: 590 },
                  position: { lg: 'sticky' },
                  top: { lg: 96 },
                  overflow: 'hidden',
                }}
              >
                {interviewGenerationState === 'idle' && (
                  <Box sx={{ animation: `${fadeUp} 420ms ease both`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                      <Box>
                        <Typography sx={{ color: '#A78BFA', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>AI Preview</Typography>
                        <Typography sx={{ mt: 0.65, fontFamily: 'Manrope, sans-serif', fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.035em' }}>{targetCompany}</Typography>
                        <Typography sx={{ mt: 0.35, color: '#A1A1AA', fontSize: '0.82rem' }}>{targetRole}</Typography>
                        {parsedResume && (
                          <Typography sx={{ mt: 0.35, color: '#A78BFA', fontSize: '0.7rem', fontWeight: 600 }}>
                            Using {parsedResume.fullName}&apos;s resume · {parsedResume.skills.length} skills detected
                          </Typography>
                        )}
                      </Box>
                      <Chip label="Round 2" size="small" sx={{ height: 28, color: '#22D3EE', bgcolor: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.18)', fontSize: '0.67rem', fontWeight: 700 }} />
                    </Stack>

                    <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.08)' }} />

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                      {[
                        ['Estimated Duration', '45 Minutes'],
                        ['Questions', '18'],
                        ['Difficulty', 'Medium'],
                        ['Resume Match', '87%'],
                      ].map(([label, value], index) => (
                        <Box key={label} sx={{ p: 2, minHeight: 98, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: 3, bgcolor: index === 3 ? 'rgba(124,58,237,0.09)' : 'rgba(255,255,255,0.025)', border: `1px solid ${index === 3 ? 'rgba(167,139,250,0.18)' : 'rgba(255,255,255,0.07)'}` }}>
                          <Typography sx={{ color: '#71717A', fontSize: '0.61rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</Typography>
                          <Typography sx={{ mt: 1, color: index === 3 ? '#A78BFA' : '#F4F4F5', fontFamily: 'Manrope, sans-serif', fontSize: '0.98rem', fontWeight: 700 }}>{value}</Typography>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ mt: 2.5 }}>
                      <Typography sx={{ color: '#71717A', fontSize: '0.63rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Selected focus</Typography>
                      <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1.15 }}>
                        {selectedInterviewTypes.length > 0 ? selectedInterviewTypes.map((type) => (
                          <Chip key={type} label={type} size="small" sx={{ height: 25, color: '#D4D4D8', bgcolor: 'rgba(124,58,237,0.09)', border: '1px solid rgba(167,139,250,0.14)', fontSize: '0.63rem' }} />
                        )) : (
                          <Typography sx={{ color: '#71717A', fontSize: '0.72rem' }}>No focus areas selected</Typography>
                        )}
                      </Stack>
                    </Box>

                    <Stack spacing={1.25} sx={{ mt: 3.5 }}>
                      <Button
                        type="button"
                        fullWidth
                        variant="contained"
                        size="large"
                        startIcon={<AutoAwesomeIcon />}
                        onClick={handleGenerateInterview}
                        sx={{ py: 1.4, borderRadius: 3, color: '#FFFFFF', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', fontWeight: 700, '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-2px)', boxShadow: '0 18px 42px rgba(124,58,237,0.26)' } }}
                      >
                        Generate Interview
                      </Button>
                      <Button
                        type="button"
                        fullWidth
                        variant="outlined"
                        size="large"
                        onClick={handleGenerateInterview}
                        sx={{ py: 1.3, borderRadius: 3, color: '#E4E4E7', borderColor: 'rgba(255,255,255,0.14)', bgcolor: 'rgba(255,255,255,0.025)', fontWeight: 700, '&:hover': { borderColor: 'rgba(167,139,250,0.4)', bgcolor: 'rgba(124,58,237,0.07)', transform: 'translateY(-1px)' } }}
                      >
                        Preview Questions
                      </Button>
                    </Stack>
                  </Box>
                )}

                {interviewGenerationState === 'loading' && (
                  <Box sx={{ minHeight: { xs: 430, lg: 520 }, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', animation: `${fadeUp} 280ms ease both` }}>
                    <Box sx={{ position: 'relative', width: 96, height: 96 }}>
                      <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(167,139,250,0.12)', borderTopColor: '#7C3AED', borderRightColor: '#22D3EE', animation: `${spin} 1.1s linear infinite` }} />
                      <Box sx={{ position: 'absolute', inset: 17, display: 'grid', placeItems: 'center', borderRadius: '50%', color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.12)', border: '1px solid rgba(167,139,250,0.2)', animation: `${loadingBreathe} 1.6s ease-in-out infinite` }}>
                        <AutoAwesomeIcon sx={{ fontSize: 27 }} />
                      </Box>
                    </Box>
                    <Typography sx={{ mt: 3.5, fontFamily: 'Manrope, sans-serif', fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Generating...</Typography>
                    <Typography sx={{ mt: 1, maxWidth: 310, color: '#A1A1AA', fontSize: '0.8rem', lineHeight: 1.65 }}>Tailoring questions to your profile, role, company, and selected focus areas.</Typography>
                    <Stack direction="row" spacing={0.7} sx={{ mt: 2.5 }}>
                      {[0, 1, 2].map((dot) => <Box key={dot} sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: dot === 1 ? '#22D3EE' : '#7C3AED', animation: `${pulse} 1.2s ${dot * 180}ms ease-in-out infinite` }} />)}
                    </Stack>
                  </Box>
                )}

                {interviewGenerationState === 'success' && (
                  <Box sx={{ minHeight: { xs: 430, lg: 520 }, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', animation: `${fadeUp} 520ms ease both`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}>
                    <Box sx={{ width: 82, height: 82, display: 'grid', placeItems: 'center', borderRadius: '50%', color: '#22D3EE', background: 'radial-gradient(circle, rgba(34,211,238,0.17), rgba(34,211,238,0.06))', border: '1px solid rgba(34,211,238,0.24)', boxShadow: '0 0 48px rgba(34,211,238,0.14)' }}>
                      <CheckCircleOutlineIcon sx={{ fontSize: 38 }} />
                    </Box>
                    <Typography sx={{ mt: 3, color: '#22D3EE', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.13em', textTransform: 'uppercase' }}>Interview Ready</Typography>
                    <Typography sx={{ mt: 1, maxWidth: 360, fontFamily: 'Manrope, sans-serif', fontSize: { xs: '1.45rem', sm: '1.7rem' }, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.04em' }}>18 Personalized Questions Generated</Typography>
                    <Typography sx={{ mt: 2.5, color: '#71717A', fontSize: '0.67rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Based on</Typography>
                    <Stack direction="row" spacing={0.8} useFlexGap flexWrap="wrap" justifyContent="center" sx={{ mt: 1.4, maxWidth: 380 }}>
                      {['Resume', 'Job Description', 'Company', 'Role', 'Experience'].map((source) => (
                        <Chip key={source} icon={<CheckCircleOutlineIcon sx={{ color: '#22D3EE !important', fontSize: '14px !important' }} />} label={source} size="small" sx={{ height: 28, color: '#D4D4D8', bgcolor: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.65rem' }} />
                      ))}
                    </Stack>
                    <Typography sx={{ mt: 3, color: '#71717A', fontSize: '0.72rem' }}>{targetCompany} · {targetRole} · {targetExperience} experience</Typography>
                    <Button
                      component={Link}
                      href="/interview?generated=1"
                      variant="contained"
                      size="large"
                      endIcon={<ArrowForwardIcon />}
                      sx={{ mt: 3, minWidth: 220, py: 1.35, borderRadius: 3, color: '#FFFFFF', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', fontWeight: 700, '&:hover': { background: 'linear-gradient(135deg, #A78BFA, #7C3AED)', transform: 'translateY(-2px)' } }}
                    >
                      Start Interview
                    </Button>
                  </Box>
                )}
              </GlassPanel>
            </Grid>
          </Grid>
        </Container>
      </Section>

      <Section id="how-it-works" sx={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(180deg, rgba(255,255,255,0.018), rgba(255,255,255,0.005))' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 690, mx: 'auto', mb: { xs: 6, md: 8 } }}>
            <SectionEyebrow><BoltIcon sx={{ fontSize: 15 }} /> How it works</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              From audio to insight in three simple steps.
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Setup takes minutes. Once the conversation starts, the experience stays out of your way.
            </Typography>
          </Box>

          <Box sx={{ position: 'relative' }}>
            <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 33, left: '16.5%', right: '16.5%', height: 1, background: 'linear-gradient(90deg, transparent, rgba(167,139,250,0.45), rgba(34,211,238,0.34), transparent)' }} />
            <Grid container spacing={{ xs: 5, md: 4 }}>
              {steps.map((step, index) => (
                <Grid item xs={12} md={4} key={step.number}>
                  <Box sx={{ position: 'relative', textAlign: { xs: 'left', md: 'center' } }}>
                    <Box sx={{ position: 'relative', zIndex: 1, width: 66, height: 66, mx: { xs: 0, md: 'auto' }, display: 'grid', placeItems: 'center', borderRadius: '50%', color: index === 2 ? '#22D3EE' : '#A78BFA', bgcolor: '#09090B', border: `1px solid ${index === 2 ? 'rgba(34,211,238,0.3)' : 'rgba(167,139,250,0.3)'}`, boxShadow: '0 0 0 8px #09090B' }}>
                      <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em' }}>{step.number}</Typography>
                    </Box>
                    <Typography component="h3" sx={{ mt: 3, fontFamily: 'Manrope, sans-serif', fontSize: '1.12rem', fontWeight: 700, letterSpacing: '-0.02em' }}>{step.title}</Typography>
                    <Typography sx={{ mt: 1.25, color: '#85858f', fontSize: '0.86rem', lineHeight: 1.75, maxWidth: 330, mx: { xs: 0, md: 'auto' } }}>{step.description}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Container>
      </Section>

      <Section id="testimonials">
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 680, mx: 'auto', mb: { xs: 5, md: 7 } }}>
            <SectionEyebrow><StarRoundedIcon sx={{ fontSize: 16 }} /> Loved by focused teams</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Built to feel invisible when the moment matters.
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Placeholder stories from people who value thoughtful tools and calmer technical conversations.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            {testimonials.map((testimonial) => (
              <Grid item xs={12} md={4} key={testimonial.name}>
                <FeaturePaper elevation={0} sx={{ minHeight: 280 }}>
                  <Stack direction="row" spacing={0.2} sx={{ color: '#A78BFA', mb: 3 }}>
                    {[0, 1, 2, 3, 4].map((star) => <StarRoundedIcon key={star} sx={{ fontSize: 17 }} />)}
                  </Stack>
                  <Typography sx={{ color: '#dedee3', fontSize: '0.98rem', lineHeight: 1.75, letterSpacing: '-0.01em' }}>
                    “{testimonial.quote}”
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 'auto', pt: 4 }}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(124,58,237,0.13)', color: '#A78BFA', border: '1px solid rgba(167,139,250,0.2)', fontSize: '0.76rem', fontWeight: 700 }}>
                      {testimonial.initials}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontSize: '0.82rem', fontWeight: 700 }}>{testimonial.name}</Typography>
                      <Typography sx={{ mt: 0.2, color: '#767680', fontSize: '0.7rem' }}>{testimonial.role}</Typography>
                    </Box>
                  </Stack>
                </FeaturePaper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Section>

      <Section id="pricing" sx={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'radial-gradient(circle at 50% 30%, rgba(124,58,237,0.09), transparent 36%)' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 680, mx: 'auto', mb: { xs: 5, md: 7 } }}>
            <SectionEyebrow><AutoAwesomeIcon sx={{ fontSize: 15 }} /> Preview pricing</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              Start focused. Scale when you’re ready.
            </Typography>
            <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.98rem', sm: '1.08rem' }, lineHeight: 1.7 }}>
              Simple illustrative plans with no hidden complexity. Pricing shown here is placeholder content.
            </Typography>
          </Box>

          <Grid container spacing={2.5} alignItems="stretch">
            {pricingPlans.map((plan) => (
              <Grid item xs={12} md={4} key={plan.name}>
                <FeaturePaper
                  elevation={0}
                  sx={{
                    position: 'relative',
                    minHeight: 470,
                    p: { xs: 3, sm: 4 },
                    borderColor: plan.featured ? 'rgba(167,139,250,0.5)' : 'rgba(255,255,255,0.09)',
                    background: plan.featured
                      ? 'linear-gradient(155deg, rgba(124,58,237,0.17), rgba(16,16,22,0.92) 52%)'
                      : 'linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
                    transform: { md: plan.featured ? 'translateY(-10px)' : 'none' },
                    '&:hover': { transform: { md: plan.featured ? 'translateY(-14px)' : 'translateY(-6px)' } },
                  }}
                >
                  {plan.featured && (
                    <Chip label="Most popular" size="small" sx={{ position: 'absolute', top: 18, right: 18, height: 25, color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.17)', border: '1px solid rgba(167,139,250,0.3)', fontSize: '0.68rem', fontWeight: 700 }} />
                  )}
                  <Typography sx={{ color: plan.featured ? '#A78BFA' : '#c9c9cf', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{plan.name}</Typography>
                  <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ mt: 2 }}>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: plan.price === 'Custom' ? '2.4rem' : '3.2rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.055em' }}>{plan.price}</Typography>
                    {plan.period && <Typography sx={{ color: '#71717a', fontSize: '0.82rem' }}>{plan.period}</Typography>}
                  </Stack>
                  <Typography sx={{ mt: 2, minHeight: 48, color: '#8d8d97', fontSize: '0.86rem', lineHeight: 1.65 }}>{plan.description}</Typography>
                  <Divider sx={{ width: '100%', my: 3, borderColor: 'rgba(255,255,255,0.08)' }} />
                  <Stack spacing={1.5} sx={{ width: '100%' }}>
                    {plan.features.map((feature) => (
                      <Stack direction="row" spacing={1.1} alignItems="center" key={feature}>
                        <CheckCircleOutlineIcon sx={{ color: plan.featured ? '#A78BFA' : '#22D3EE', fontSize: 17 }} />
                        <Typography sx={{ color: '#b3b3bb', fontSize: '0.8rem' }}>{feature}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <Button
                    component={plan.name === 'Teams' ? 'a' : Link}
                    href={plan.name === 'Teams' ? '#faq' : '/landing#resume-analysis'}
                    fullWidth
                    variant={plan.featured ? 'contained' : 'outlined'}
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      mt: 'auto',
                      pt: 1.25,
                      pb: 1.25,
                      borderRadius: 3,
                      color: plan.featured ? '#fff' : '#e6e6ea',
                      borderColor: 'rgba(255,255,255,0.14)',
                      background: plan.featured ? 'linear-gradient(135deg, #7C3AED, #A78BFA)' : 'rgba(255,255,255,0.025)',
                      fontWeight: 700,
                      '&:hover': { borderColor: 'rgba(255,255,255,0.28)', background: plan.featured ? 'linear-gradient(135deg, #A78BFA, #7C3AED)' : 'rgba(255,255,255,0.06)' },
                    }}
                  >
                    {plan.cta}
                  </Button>
                </FeaturePaper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Section>

      <Section id="faq">
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', maxWidth: 650, mx: 'auto', mb: { xs: 5, md: 6 } }}>
            <SectionEyebrow><QuestionAnswerIcon sx={{ fontSize: 15 }} /> Frequently asked</SectionEyebrow>
            <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.1rem', sm: '3.1rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.045em' }}>
              A few things you may be wondering.
            </Typography>
          </Box>

          <Stack spacing={1.5}>
            {faqs.map((faq) => (
              <Accordion
                key={faq.question}
                disableGutters
                elevation={0}
                sx={{
                  color: '#ededf0',
                  bgcolor: 'rgba(255,255,255,0.035)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '14px !important',
                  overflow: 'hidden',
                  transition: 'border-color 180ms ease, background 180ms ease',
                  '&:before': { display: 'none' },
                  '&.Mui-expanded': { borderColor: 'rgba(167,139,250,0.28)', bgcolor: 'rgba(124,58,237,0.055)' },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#85858f' }} />} sx={{ px: { xs: 2, sm: 2.5 }, minHeight: 64, '& .MuiAccordionSummary-content': { my: 1.5 } }}>
                  <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '0.9rem', sm: '0.98rem' }, fontWeight: 700, letterSpacing: '-0.015em' }}>{faq.question}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: { xs: 2, sm: 2.5 }, pb: 2.5, pt: 0 }}>
                  <Typography sx={{ color: '#94949e', fontSize: '0.86rem', lineHeight: 1.75 }}>{faq.answer}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Container>
      </Section>

      <Box component="section" sx={{ pb: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <GlassPanel elevation={0} sx={{ position: 'relative', overflow: 'hidden', px: { xs: 3, sm: 6, md: 10 }, py: { xs: 6, md: 8 }, textAlign: 'center', background: 'linear-gradient(125deg, rgba(124,58,237,0.2), rgba(16,16,22,0.92) 48%, rgba(34,211,238,0.12))' }}>
            <Box sx={{ position: 'absolute', width: 300, height: 300, top: -180, right: -80, borderRadius: '50%', bgcolor: 'rgba(34,211,238,0.15)', filter: 'blur(70px)' }} />
            <Box sx={{ position: 'relative', maxWidth: 720, mx: 'auto' }}>
              <SectionEyebrow><AutoAwesomeIcon sx={{ fontSize: 15 }} /> Ready when you are</SectionEyebrow>
              <Typography component="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontSize: { xs: '2.15rem', sm: '3.35rem' }, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.05em' }}>
                Bring your best thinking to the conversation.
              </Typography>
              <Typography sx={{ mt: 2.25, color: '#A1A1AA', fontSize: { xs: '0.96rem', sm: '1.05rem' }, lineHeight: 1.7 }}>
                Practice realistic software engineering interviews with AI-powered feedback.
              </Typography>
              <Button
                component={Link}
                href="/landing#resume-analysis"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ mt: 4, px: 3.5, py: 1.45, borderRadius: 3, color: '#09090B', bgcolor: '#FFFFFF', fontWeight: 800, '&:hover': { bgcolor: '#FFFFFF', transform: 'translateY(-2px)', boxShadow: '0 18px 44px rgba(255,255,255,0.12)' } }}
              >
                Start with Resume Analysis
              </Button>
            </Box>
          </GlassPanel>
        </Container>
      </Box>
      </Box>

      <Footer>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 4 }}>
            <Grid item xs={12} md={5}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <BrandMark><AutoAwesomeIcon sx={{ fontSize: 19 }} /></BrandMark>
                <Typography sx={{ color: '#FFFFFF', fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.035em', fontSize: '1.08rem' }}>InterviewIQ AI</Typography>
              </Stack>
              <Typography sx={{ mt: 2, maxWidth: 340, color: '#777781', fontSize: '0.82rem', lineHeight: 1.7 }}>
                AI Interview Preparation That Feels Real.
              </Typography>
            </Grid>
            {[
              { title: 'Product', links: [['Features', '#features'], ['How it works', '#how-it-works'], ['Pricing', '#pricing']] },
              { title: 'Resources', links: [['FAQ', '#faq'], ['Open app', '#resume-analysis'], ['About', '#features']] },
              { title: 'Company', links: [['Privacy', null], ['Terms', null], ['Contact', '#faq']] },
            ].map((column) => (
              <Grid item xs={6} sm={4} md={2.33} key={column.title}>
                <Typography sx={{ color: '#d1d1d6', fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{column.title}</Typography>
                <Stack spacing={1.4} sx={{ mt: 2 }}>
                  {column.links.map(([label, href]) => (
                    <Box
                      component={href ? 'a' : 'span'}
                      href={href || undefined}
                      key={label}
                      sx={{
                        width: 'fit-content',
                        color: '#777781',
                        fontSize: '0.78rem',
                        textDecoration: 'none',
                        transition: href ? 'color 180ms ease' : 'none',
                        cursor: href ? 'pointer' : 'default',
                        '&:hover': href ? { color: '#ffffff' } : undefined,
                      }}
                    >
                      {label}
                    </Box>
                  ))}
                </Stack>
              </Grid>
            ))}
          </Grid>

          <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.07)' }} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}>
            <Typography sx={{ color: '#5f5f68', fontSize: '0.7rem' }}>&copy; {new Date().getFullYear()} InterviewIQ AI. All rights reserved.</Typography>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#22D3EE' }} />
              <Typography sx={{ color: '#686871', fontSize: '0.7rem' }}>All systems ready</Typography>
            </Stack>
          </Stack>
        </Container>
      </Footer>

      <Snackbar
        key={flowNotice}
        open={Boolean(flowNotice)}
        autoHideDuration={3200}
        onClose={() => setFlowNotice('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setFlowNotice('')}
          sx={{ color: '#ECFDF5', bgcolor: 'rgba(6,95,70,0.96)', border: '1px solid rgba(52,211,153,0.28)', boxShadow: '0 18px 60px rgba(0,0,0,0.36)' }}
        >
          {flowNotice}
        </Alert>
      </Snackbar>
    </PageShell>
  );
}
