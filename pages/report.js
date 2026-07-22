import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { keyframes, styled } from '@mui/material/styles';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import PsychologyRoundedIcon from '@mui/icons-material/PsychologyRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import FlowBreadcrumbs from '../components/FlowBreadcrumbs';
import { PremiumGlassCard as GlassCard, PremiumSectionLabel as SectionLabel } from '../components/PremiumSurface';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const glow = keyframes`
  0%, 100% { opacity: 0.45; transform: scale(0.92); }
  50% { opacity: 0.9; transform: scale(1.08); }
`;

const PageShell = styled(Box)({
  minHeight: '100vh',
  position: 'relative',
  overflow: 'hidden',
  color: '#FFFFFF',
  backgroundColor: '#09090B',
  backgroundImage:
    'radial-gradient(circle at 14% 2%, rgba(124,58,237,0.2), transparent 27%), radial-gradient(circle at 92% 20%, rgba(34,211,238,0.1), transparent 23%), radial-gradient(circle at 50% 100%, rgba(124,58,237,0.075), transparent 28%)',
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  '& ::selection': {
    color: '#FFFFFF',
    backgroundColor: 'rgba(167,139,250,0.45)',
  },
});

const categoryScores = [
  { label: 'Coding', score: 92, color: '#A78BFA' },
  { label: 'Problem Solving', score: 90, color: '#22D3EE' },
  { label: 'Communication', score: 86, color: '#C4B5FD' },
  { label: 'Confidence', score: 88, color: '#34D399' },
  { label: 'System Design', score: 79, color: '#FBBF24' },
  { label: 'Behavioral', score: 91, color: '#F472B6' },
];

const strengths = [
  'Clear communication',
  'Good React knowledge',
  'Correct API design',
  'Strong debugging',
];

const improvements = [
  'Dynamic Programming',
  'Caching strategies',
  'Distributed systems',
  'Latency optimization',
];

const questionReviews = [
  {
    question: 'How would you design a scalable autocomplete service?',
    category: 'System Design',
    score: 82,
    answer:
      'Proposed a trie-backed suggestion service with Redis caching, prefix indexing, and a ranking layer based on search frequency.',
    feedback:
      'The component breakdown was clear and the caching choice was practical. The response would be stronger with explicit capacity estimates, cache invalidation rules, and multi-region failure handling.',
    ideal:
      'Start with traffic and latency targets, define the read-heavy API, compare trie and precomputed-prefix storage, then cover ranking, sharding, caching, freshness, observability, and graceful degradation.',
  },
  {
    question: 'Implement an LRU cache with constant-time operations.',
    category: 'Coding',
    score: 94,
    answer:
      'Combined a hash map with a doubly linked list, moving accessed nodes to the head and evicting from the tail at capacity.',
    feedback:
      'Excellent data-structure choice and explanation of O(1) get and put operations. Edge cases for zero capacity and updating an existing key were handled correctly.',
    ideal:
      'Use a hash map for direct node access and a doubly linked list for recency order. Isolate remove and insert helpers, update existing keys in place, and evict the least-recent tail node when full.',
  },
  {
    question: 'Tell me about a difficult production issue you resolved.',
    category: 'Behavioral',
    score: 91,
    answer:
      'Used a structured example involving a React rendering regression, profiling, cross-team coordination, a targeted fix, and measurable performance recovery.',
    feedback:
      'Strong ownership and a clear STAR structure. The impact was credible and quantified; add one sentence about the monitoring put in place to prevent recurrence.',
    ideal:
      'Use the STAR framework, make personal ownership explicit, explain the diagnostic process and trade-offs, quantify the outcome, and close with the lasting process or monitoring improvement.',
  },
  {
    question: 'How does React reconciliation minimize DOM work?',
    category: 'Frontend',
    score: 93,
    answer:
      'Explained virtual tree comparison, element type checks, keyed list matching, batched rendering, and committing only necessary host updates.',
    feedback:
      'Accurate and concise. The answer showed strong practical understanding; mentioning render and commit phases separately would make the mental model even more precise.',
    ideal:
      'Describe reconciliation as React comparing element trees using type and key heuristics, building work during the render phase, and applying the minimal required host mutations during the commit phase.',
  },
];

const studyPlan = [
  { day: 'Day 1', topic: 'Arrays', detail: 'Two pointers, sliding windows, intervals' },
  { day: 'Day 2', topic: 'Trees', detail: 'Traversal, recursion, binary search trees' },
  { day: 'Day 3', topic: 'Graphs', detail: 'BFS, DFS, topological sorting' },
  { day: 'Day 4', topic: 'System Design', detail: 'Caching, scaling, distributed systems' },
  { day: 'Day 5', topic: 'Behavioral', detail: 'STAR stories and concise delivery' },
];

const resources = [
  { name: 'NeetCode', type: 'Coding patterns', accent: '#A78BFA' },
  { name: 'System Design Primer', type: 'Architecture fundamentals', accent: '#22D3EE' },
  { name: 'LeetCode', type: 'Targeted problem practice', accent: '#FBBF24' },
  { name: 'Interview Cake', type: 'Interview strategy', accent: '#34D399' },
];

function useAnimatedValue(target, duration = 1000, delay = 120) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let animationFrame;
    let timer;

    timer = window.setTimeout(() => {
      const startedAt = performance.now();
      const update = (time) => {
        const progress = Math.min((time - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));

        if (progress < 1) animationFrame = requestAnimationFrame(update);
      };

      animationFrame = requestAnimationFrame(update);
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [delay, duration, target]);

  return value;
}

function ScoreRing() {
  const score = useAnimatedValue(89, 1100, 180);

  return (
    <Box sx={{ position: 'relative', width: 170, height: 170, flex: '0 0 auto' }}>
      <CircularProgress
        aria-hidden="true"
        variant="determinate"
        value={100}
        size={170}
        thickness={3.2}
        sx={{ position: 'absolute', inset: 0, color: 'rgba(255,255,255,0.075)' }}
      />
      <CircularProgress
        aria-label="Overall interview score"
        aria-valuenow={score}
        variant="determinate"
        value={score}
        size={170}
        thickness={3.2}
        sx={{
          position: 'absolute',
          inset: 0,
          color: '#A78BFA',
          filter: 'drop-shadow(0 0 10px rgba(167,139,250,0.5))',
          '& .MuiCircularProgress-circle': { strokeLinecap: 'round' },
        }}
      />
      <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <Box>
          <Typography sx={{ fontSize: '2.65rem', lineHeight: 1, fontWeight: 820, letterSpacing: '-0.06em' }}>
            {score}
            <Box component="span" sx={{ color: '#A78BFA', fontSize: '0.48em', ml: 0.25 }}>%</Box>
          </Typography>
          <Typography sx={{ mt: 0.7, color: '#71717A', fontSize: '0.62rem', fontWeight: 750, letterSpacing: '0.11em', textTransform: 'uppercase' }}>
            Excellent
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function CategoryScore({ item, index }) {
  const score = useAnimatedValue(item.score, 900, 250 + index * 80);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Typography sx={{ color: '#D4D4D8', fontSize: '0.78rem', fontWeight: 650 }}>{item.label}</Typography>
        <Typography sx={{ color: item.color, fontSize: '0.76rem', fontWeight: 800 }}>{score}%</Typography>
      </Stack>
      <Box
        role="progressbar"
        aria-label={`${item.label} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={item.score}
        sx={{ mt: 1, height: 7, overflow: 'hidden', borderRadius: 999, bgcolor: 'rgba(255,255,255,0.065)' }}
      >
        <Box
          sx={{
            width: `${score}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${item.color}B8, ${item.color})`,
            boxShadow: `0 0 15px ${item.color}50`,
          }}
        />
      </Box>
    </Box>
  );
}

function MetaItem({ icon: Icon, label, value, accent = '#A78BFA' }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Avatar
        variant="rounded"
        sx={{
          width: 37,
          height: 37,
          color: accent,
          bgcolor: `${accent}14`,
          border: `1px solid ${accent}24`,
          borderRadius: 2.5,
        }}
      >
        <Icon sx={{ fontSize: 18 }} />
      </Avatar>
      <Box>
        <Typography sx={{ color: '#71717A', fontSize: '0.62rem', lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </Typography>
        <Typography sx={{ mt: 0.4, fontSize: '0.78rem', lineHeight: 1.2, fontWeight: 700 }}>{value}</Typography>
      </Box>
    </Stack>
  );
}

function Report() {
  const router = useRouter();
  const dashboardTimerRef = useRef(null);
  const [isPreparingDashboard, setIsPreparingDashboard] = useState(false);
  const [reportNotice, setReportNotice] = useState('');
  const [reportNoticeSeverity, setReportNoticeSeverity] = useState('success');

  useEffect(() => {
    if (router.isReady && router.query.ready === '1') {
      setReportNoticeSeverity('success');
      setReportNotice('Report ready.');
    }
  }, [router.isReady, router.query.ready]);

  useEffect(() => () => {
    if (dashboardTimerRef.current) window.clearTimeout(dashboardTimerRef.current);
  }, []);

  const handleOpenDashboard = () => {
    if (isPreparingDashboard) return;
    setIsPreparingDashboard(true);
    dashboardTimerRef.current = window.setTimeout(() => router.push('/dashboard?updated=1'), 700);
  };

  const handleDownloadReport = () => window.print();

  const handleShareReport = async () => {
    const shareData = {
      title: 'InterviewIQ AI Interview Report',
      text: 'Google Software Engineer Mock Interview — Overall Score: 89%',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setReportNoticeSeverity('success');
        setReportNotice('Report shared successfully.');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        setReportNoticeSeverity('success');
        setReportNotice('Report link copied.');
      } else {
        setReportNoticeSeverity('error');
        setReportNotice('Sharing is not available in this browser.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        setReportNoticeSeverity('error');
        setReportNotice('Unable to share this report.');
      }
    }
  };

  return (
    <>
      <Head>
        <title>Interview Report | InterviewIQ AI</title>
        <meta
          name="description"
          content="Review your InterviewIQ AI mock interview scores, personalized feedback, question analysis, and recommended study plan."
        />
      </Head>

      <PageShell>
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 150,
            left: '5%',
            width: 9,
            height: 9,
            borderRadius: '50%',
            bgcolor: '#A78BFA',
            boxShadow: '0 0 34px rgba(167,139,250,0.8)',
            animation: `${glow} 3.2s ease-in-out infinite`,
          }}
        />

        <Box
          component="nav"
          aria-label="Report navigation"
          sx={{
            position: 'relative',
            zIndex: 2,
            borderBottom: '1px solid rgba(255,255,255,0.065)',
            bgcolor: 'rgba(9,9,11,0.58)',
            backdropFilter: 'blur(18px)',
          }}
        >
          <Container maxWidth="lg">
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 70 }}>
              <Stack component={Link} href="/landing" direction="row" alignItems="center" spacing={1.2} sx={{ color: 'inherit', textDecoration: 'none' }}>
                <Avatar
                  variant="rounded"
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2.5,
                    background: 'linear-gradient(135deg, #7C3AED, #A78BFA 60%, #22D3EE)',
                    boxShadow: '0 8px 28px rgba(124,58,237,0.35)',
                  }}
                >
                  <PsychologyRoundedIcon sx={{ fontSize: 22 }} />
                </Avatar>
                <Box>
                  <Typography sx={{ fontSize: '0.98rem', lineHeight: 1.1, fontWeight: 780, letterSpacing: '-0.025em' }}>
                    InterviewIQ AI
                  </Typography>
                  <Typography sx={{ mt: 0.25, color: '#71717A', fontSize: '0.58rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Candidate Report
                  </Typography>
                </Box>
              </Stack>

              <Button
                component={Link}
                href="/interview"
                startIcon={<ArrowBackRoundedIcon />}
                sx={{ color: '#A1A1AA', fontSize: '0.75rem', '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.05)' } }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Back to Interview</Box>
                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Interview</Box>
              </Button>
            </Stack>
          </Container>
        </Box>

        <Container component="main" maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pt: { xs: 5, md: 7 }, pb: { xs: 8, md: 12 } }}>
          <FlowBreadcrumbs
            items={[{ label: 'Home', href: '/landing' }, { label: 'Report' }]}
            sx={{ mb: 2.5 }}
          />
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            spacing={3}
            sx={{ animation: `${fadeUp} 560ms ease both` }}
          >
            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 26, height: 1, bgcolor: '#A78BFA' }} />
                <SectionLabel>Session Complete</SectionLabel>
              </Stack>
              <Typography
                component="h1"
                sx={{
                  mt: 1.4,
                  fontSize: { xs: '2.3rem', sm: '3.1rem', md: '3.75rem' },
                  lineHeight: 1.04,
                  fontWeight: 820,
                  letterSpacing: '-0.055em',
                  background: 'linear-gradient(105deg, #FFFFFF 15%, #E9D5FF 62%, #A5F3FC)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Interview Report
              </Typography>
              <Typography sx={{ mt: 1.35, color: '#D4D4D8', fontSize: { xs: '1rem', md: '1.12rem' }, fontWeight: 650 }}>
                Google Software Engineer Mock Interview
              </Typography>
            </Box>

            <Chip
              icon={<AutoAwesomeRoundedIcon />}
              label="AI analysis complete"
              sx={{
                color: '#C4B5FD',
                bgcolor: 'rgba(124,58,237,0.1)',
                border: '1px solid rgba(167,139,250,0.18)',
                '& .MuiChip-icon': { color: '#A78BFA' },
              }}
            />
          </Stack>

          <GlassCard sx={{ mt: { xs: 4, md: 5 }, p: { xs: 2.25, sm: 2.75 }, animation: `${fadeUp} 620ms 80ms ease both` }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                gap: { xs: 2.25, sm: 1 },
                '& > *:not(:last-child)': {
                  borderRight: { sm: '1px solid rgba(255,255,255,0.07)' },
                },
              }}
            >
              <Box sx={{ px: { sm: 2 } }}>
                <MetaItem icon={CalendarMonthRoundedIcon} label="Date" value="June 12, 2026" />
              </Box>
              <Box sx={{ px: { sm: 2 } }}>
                <MetaItem icon={AccessTimeRoundedIcon} label="Duration" value="41 minutes" accent="#22D3EE" />
              </Box>
              <Box sx={{ px: { sm: 2 } }}>
                <MetaItem icon={QueryStatsRoundedIcon} label="Overall Score" value="89% · Excellent" accent="#34D399" />
              </Box>
            </Box>
          </GlassCard>

          <Box
            sx={{
              mt: 2,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 0.84fr) minmax(0, 1.16fr)' },
              gap: 2,
            }}
          >
            <GlassCard sx={{ p: { xs: 2.5, sm: 3.25 }, animation: `${fadeUp} 650ms 150ms ease both` }}>
              <SectionLabel>Performance</SectionLabel>
              <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.22rem', fontWeight: 760, letterSpacing: '-0.025em' }}>
                Overall Score
              </Typography>
              <Stack alignItems="center" spacing={2.5} sx={{ mt: 3.2 }}>
                <ScoreRing />
                <Box sx={{ maxWidth: 370, textAlign: 'center' }}>
                  <Stack direction="row" justifyContent="center" alignItems="center" spacing={0.8}>
                    <AutoAwesomeRoundedIcon sx={{ color: '#A78BFA', fontSize: 17 }} />
                    <Typography sx={{ fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                      AI Summary
                    </Typography>
                  </Stack>
                  <Typography sx={{ mt: 1.2, color: '#A1A1AA', fontSize: '0.83rem', lineHeight: 1.7 }}>
                    “Strong technical fundamentals with excellent communication. Improve system design depth and dynamic programming.”
                  </Typography>
                </Box>
              </Stack>
            </GlassCard>

            <GlassCard sx={{ p: { xs: 2.5, sm: 3.25 }, animation: `${fadeUp} 650ms 220ms ease both` }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                <Box>
                  <SectionLabel>Competency Breakdown</SectionLabel>
                  <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.22rem', fontWeight: 760, letterSpacing: '-0.025em' }}>
                    Category Scores
                  </Typography>
                </Box>
                <Avatar
                  sx={{ width: 42, height: 42, color: '#C4B5FD', bgcolor: 'rgba(124,58,237,0.12)', border: '1px solid rgba(167,139,250,0.18)' }}
                >
                  <InsightsRoundedIcon sx={{ fontSize: 21 }} />
                </Avatar>
              </Stack>
              <Stack spacing={2.25} sx={{ mt: 3 }}>
                {categoryScores.map((item, index) => (
                  <CategoryScore key={item.label} item={item} index={index} />
                ))}
              </Stack>
            </GlassCard>
          </Box>

          <Box sx={{ mt: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <GlassCard sx={{ p: { xs: 2.5, sm: 3 }, animation: `${fadeUp} 650ms 280ms ease both` }}>
              <Stack direction="row" alignItems="center" spacing={1.1}>
                <CheckCircleRoundedIcon sx={{ color: '#34D399', fontSize: 21 }} />
                <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 760 }}>Strengths</Typography>
              </Stack>
              <Stack spacing={1.25} sx={{ mt: 2.25 }}>
                {strengths.map((item) => (
                  <Stack key={item} direction="row" alignItems="center" spacing={1.15} sx={{ p: 1.35, borderRadius: 2.5, bgcolor: 'rgba(52,211,153,0.045)', border: '1px solid rgba(52,211,153,0.09)' }}>
                    <CheckCircleRoundedIcon sx={{ color: '#34D399', fontSize: 16 }} />
                    <Typography sx={{ color: '#D4D4D8', fontSize: '0.78rem', fontWeight: 600 }}>{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </GlassCard>

            <GlassCard sx={{ p: { xs: 2.5, sm: 3 }, animation: `${fadeUp} 650ms 340ms ease both` }}>
              <Stack direction="row" alignItems="center" spacing={1.1}>
                <LightbulbRoundedIcon sx={{ color: '#FBBF24', fontSize: 22 }} />
                <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 760 }}>Areas for Improvement</Typography>
              </Stack>
              <Box sx={{ mt: 2.25, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.25 }}>
                {improvements.map((item, index) => (
                  <Box key={item} sx={{ p: 1.55, borderRadius: 2.5, bgcolor: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.1)' }}>
                    <Typography sx={{ color: '#FBBF24', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.1em' }}>0{index + 1}</Typography>
                    <Typography sx={{ mt: 0.65, color: '#D4D4D8', fontSize: '0.78rem', fontWeight: 650 }}>{item}</Typography>
                  </Box>
                ))}
              </Box>
            </GlassCard>
          </Box>

          <Box sx={{ mt: { xs: 5, md: 6 }, animation: `${fadeUp} 650ms 390ms ease both` }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-end' }} spacing={1.5} sx={{ mb: 2 }}>
              <Box>
                <SectionLabel>Detailed Evaluation</SectionLabel>
                <Typography component="h2" sx={{ mt: 0.7, fontSize: { xs: '1.45rem', sm: '1.7rem' }, fontWeight: 780, letterSpacing: '-0.035em' }}>
                  Question Review
                </Typography>
              </Box>
              <Chip label={`${questionReviews.length} questions reviewed`} size="small" sx={{ color: '#A1A1AA', bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }} />
            </Stack>

            {questionReviews.length > 0 ? (
              <Stack spacing={1.25}>
                {questionReviews.map((item, index) => (
                <Accordion
                  key={item.question}
                  defaultExpanded={index === 0}
                  disableGutters
                  sx={{
                    color: '#FFFFFF',
                    bgcolor: 'rgba(255,255,255,0.04)',
                    backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.045), rgba(255,255,255,0.016))',
                    border: '1px solid rgba(255,255,255,0.085)',
                    borderRadius: '16px !important',
                    boxShadow: '0 18px 54px rgba(0,0,0,0.18)',
                    overflow: 'hidden',
                    backdropFilter: 'blur(18px)',
                    '&::before': { display: 'none' },
                    '&.Mui-expanded': { borderColor: 'rgba(167,139,250,0.25)' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreRoundedIcon sx={{ color: '#A1A1AA' }} />}
                    sx={{
                      px: { xs: 2, sm: 2.5 },
                      py: 0.5,
                      '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 1.5, minWidth: 0 },
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        flex: '0 0 auto',
                        display: 'grid',
                        placeItems: 'center',
                        color: '#C4B5FD',
                        bgcolor: 'rgba(124,58,237,0.11)',
                        border: '1px solid rgba(167,139,250,0.17)',
                        borderRadius: 2.4,
                        fontSize: '0.68rem',
                        fontWeight: 800,
                      }}
                    >
                      Q{index + 1}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: { xs: '0.78rem', sm: '0.86rem' }, fontWeight: 700, lineHeight: 1.4 }}>
                        {item.question}
                      </Typography>
                      <Typography sx={{ mt: 0.35, color: '#71717A', fontSize: '0.66rem' }}>{item.category}</Typography>
                    </Box>
                    <Chip
                      label={`${item.score}%`}
                      size="small"
                      sx={{
                        mr: { xs: 0, sm: 1 },
                        color: item.score >= 90 ? '#6EE7B7' : '#C4B5FD',
                        bgcolor: item.score >= 90 ? 'rgba(52,211,153,0.08)' : 'rgba(124,58,237,0.1)',
                        border: `1px solid ${item.score >= 90 ? 'rgba(52,211,153,0.15)' : 'rgba(167,139,250,0.16)'}`,
                        fontSize: '0.68rem',
                        fontWeight: 800,
                      }}
                    />
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: { xs: 2, sm: 2.5 }, pb: 2.5, pt: 0.5 }}>
                    <Divider sx={{ mb: 2.25, borderColor: 'rgba(255,255,255,0.065)' }} />
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5 }}>
                      {[
                        ['Candidate Answer Summary', item.answer, '#A78BFA'],
                        ['AI Feedback', item.feedback, '#22D3EE'],
                        ['Ideal Answer', item.ideal, '#34D399'],
                      ].map(([label, content, accent]) => (
                        <Box key={label} sx={{ p: 1.75, borderRadius: 3, bgcolor: `${accent}0B`, border: `1px solid ${accent}18` }}>
                          <Typography sx={{ color: accent, fontSize: '0.63rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                            {label}
                          </Typography>
                          <Typography sx={{ mt: 1, color: '#A1A1AA', fontSize: '0.73rem', lineHeight: 1.65 }}>{content}</Typography>
                        </Box>
                      ))}
                    </Box>
                    <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.8} sx={{ mt: 1.75 }}>
                      <Typography sx={{ color: '#71717A', fontSize: '0.68rem' }}>Score</Typography>
                      <Typography sx={{ color: '#FFFFFF', fontSize: '0.78rem', fontWeight: 800 }}>{item.score} / 100</Typography>
                    </Stack>
                  </AccordionDetails>
                </Accordion>
                ))}
              </Stack>
            ) : (
              <GlassCard sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
                <Avatar sx={{ mx: 'auto', width: 58, height: 58, color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.11)', border: '1px solid rgba(167,139,250,0.2)' }}>
                  <InsightsRoundedIcon />
                </Avatar>
                <Typography sx={{ mt: 2, fontSize: '1rem', fontWeight: 750 }}>No report yet</Typography>
                <Typography sx={{ mt: 0.8, color: '#71717A', fontSize: '0.76rem' }}>Complete an interview to generate personalized feedback.</Typography>
                <Button component={Link} href="/interview" variant="outlined" sx={{ mt: 2.5, borderRadius: 3 }}>
                  Open Interview Workspace
                </Button>
              </GlassCard>
            )}
          </Box>

          <Box sx={{ mt: { xs: 5, md: 6 }, display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.15fr) minmax(0, 0.85fr)' }, gap: 2 }}>
            <GlassCard sx={{ p: { xs: 2.5, sm: 3 }, animation: `${fadeUp} 650ms 470ms ease both` }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                <Box>
                  <SectionLabel>Next Steps</SectionLabel>
                  <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.22rem', fontWeight: 760, letterSpacing: '-0.025em' }}>
                    Recommended Study Plan
                  </Typography>
                </Box>
                <Avatar sx={{ width: 42, height: 42, color: '#C4B5FD', bgcolor: 'rgba(124,58,237,0.11)', border: '1px solid rgba(167,139,250,0.17)' }}>
                  <TrendingUpRoundedIcon sx={{ fontSize: 21 }} />
                </Avatar>
              </Stack>
              <Stack spacing={0} sx={{ mt: 2.5 }}>
                {studyPlan.map((item, index) => (
                  <Stack key={item.day} direction="row" spacing={1.75} sx={{ position: 'relative', pb: index === studyPlan.length - 1 ? 0 : 2.2 }}>
                    <Box sx={{ position: 'relative', flex: '0 0 auto' }}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          display: 'grid',
                          placeItems: 'center',
                          color: index === studyPlan.length - 1 ? '#09090B' : '#C4B5FD',
                          bgcolor: index === studyPlan.length - 1 ? '#A78BFA' : 'rgba(124,58,237,0.1)',
                          border: '1px solid rgba(167,139,250,0.22)',
                          borderRadius: '50%',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                        }}
                      >
                        {index + 1}
                      </Box>
                      {index < studyPlan.length - 1 && (
                        <Box sx={{ position: 'absolute', top: 34, bottom: -18, left: '50%', width: 1, bgcolor: 'rgba(167,139,250,0.17)' }} />
                      )}
                    </Box>
                    <Box sx={{ pt: 0.15 }}>
                      <Typography sx={{ color: '#A78BFA', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase' }}>{item.day}</Typography>
                      <Typography sx={{ mt: 0.35, fontSize: '0.82rem', fontWeight: 730 }}>{item.topic}</Typography>
                      <Typography sx={{ mt: 0.25, color: '#71717A', fontSize: '0.69rem', lineHeight: 1.45 }}>{item.detail}</Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </GlassCard>

            <GlassCard sx={{ p: { xs: 2.5, sm: 3 }, animation: `${fadeUp} 650ms 530ms ease both` }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                <Box>
                  <SectionLabel>Curated for You</SectionLabel>
                  <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.22rem', fontWeight: 760, letterSpacing: '-0.025em' }}>
                    Recommended Resources
                  </Typography>
                </Box>
                <MenuBookRoundedIcon sx={{ color: '#22D3EE', fontSize: 23 }} />
              </Stack>
              <Stack spacing={1.25} sx={{ mt: 2.5 }}>
                {resources.map((resource) => (
                  <Stack
                    key={resource.name}
                    direction="row"
                    alignItems="center"
                    spacing={1.4}
                    sx={{
                      p: 1.5,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.025)',
                      border: '1px solid rgba(255,255,255,0.065)',
                    }}
                  >
                    <Avatar variant="rounded" sx={{ width: 37, height: 37, color: resource.accent, bgcolor: `${resource.accent}12`, borderRadius: 2.5 }}>
                      <MenuBookRoundedIcon sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.79rem', fontWeight: 700 }}>{resource.name}</Typography>
                      <Typography sx={{ mt: 0.25, color: '#71717A', fontSize: '0.65rem' }}>{resource.type}</Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </GlassCard>
          </Box>

          <GlassCard sx={{ mt: 2, p: { xs: 2.5, sm: 3 }, animation: `${fadeUp} 650ms 590ms ease both` }}>
            <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={2.5}>
              <Stack direction="row" alignItems="center" spacing={1.4}>
                <Avatar sx={{ width: 44, height: 44, color: '#E9D5FF', background: 'linear-gradient(135deg, rgba(124,58,237,0.34), rgba(34,211,238,0.16))', border: '1px solid rgba(167,139,250,0.2)' }}>
                  <EmojiEventsRoundedIcon sx={{ fontSize: 22 }} />
                </Avatar>
                <Box>
                  <Typography sx={{ fontSize: '0.92rem', fontWeight: 750 }}>Ready for your next challenge?</Typography>
                  <Typography sx={{ mt: 0.3, color: '#71717A', fontSize: '0.69rem' }}>Save your report or continue building interview momentum.</Typography>
                </Box>
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.1} useFlexGap flexWrap="wrap" justifyContent={{ sm: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadRoundedIcon />}
                  onClick={handleDownloadReport}
                  sx={{ minHeight: 46, color: '#E4E4E7', borderColor: 'rgba(255,255,255,0.14)', borderRadius: 3, '&:hover': { borderColor: 'rgba(167,139,250,0.5)', bgcolor: 'rgba(124,58,237,0.06)' } }}
                >
                  Download PDF
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ShareRoundedIcon />}
                  onClick={handleShareReport}
                  sx={{ minHeight: 46, color: '#E4E4E7', borderColor: 'rgba(255,255,255,0.14)', borderRadius: 3, '&:hover': { borderColor: 'rgba(34,211,238,0.45)', bgcolor: 'rgba(34,211,238,0.05)' } }}
                >
                  Share Report
                </Button>
                <Button
                  variant="contained"
                  startIcon={isPreparingDashboard ? <CircularProgress size={15} color="inherit" /> : <DashboardRoundedIcon />}
                  onClick={handleOpenDashboard}
                  disabled={isPreparingDashboard}
                  sx={{
                    minHeight: 46,
                    px: 2.2,
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #7C3AED, #6D28D9)',
                    boxShadow: '0 14px 36px rgba(124,58,237,0.25)',
                    '&:hover': { background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', transform: 'translateY(-2px)' },
                  }}
                >
                  {isPreparingDashboard ? 'Preparing Dashboard...' : 'View Dashboard'}
                </Button>
                <Button
                  component={Link}
                  href="/landing#mock-interview-generator"
                  variant="outlined"
                  endIcon={<EventAvailableRoundedIcon />}
                  sx={{
                    minHeight: 46,
                    px: 2.3,
                    borderRadius: 3,
                    color: '#E4E4E7',
                    borderColor: 'rgba(255,255,255,0.14)',
                    '&:hover': { borderColor: 'rgba(167,139,250,0.5)', bgcolor: 'rgba(124,58,237,0.06)', transform: 'translateY(-2px)' },
                  }}
                >
                  Schedule Another Interview
                </Button>
              </Stack>
            </Stack>
          </GlassCard>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mt: 5.5, pt: 3, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <Typography sx={{ color: '#52525B', fontSize: '0.68rem' }}>
              InterviewIQ AI · AI Interview Preparation That Feels Real.
            </Typography>
            <Typography sx={{ color: '#52525B', fontSize: '0.68rem' }}>
              Report ID: IQ-GSE-120626
            </Typography>
          </Stack>
        </Container>

        <Snackbar
          open={Boolean(reportNotice)}
          autoHideDuration={3200}
          onClose={() => setReportNotice('')}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={reportNoticeSeverity}
            variant="filled"
            onClose={() => setReportNotice('')}
            sx={{ boxShadow: '0 18px 60px rgba(0,0,0,0.36)' }}
          >
            {reportNotice}
          </Alert>
        </Snackbar>
      </PageShell>
    </>
  );
}

export default Report;
