import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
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
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import PsychologyRoundedIcon from '@mui/icons-material/PsychologyRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import RecordVoiceOverRoundedIcon from '@mui/icons-material/RecordVoiceOverRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import FlowBreadcrumbs from '../components/FlowBreadcrumbs';
import { PremiumGlassCard as GlassCard, PremiumSectionLabel as SectionLabel } from '../components/PremiumSurface';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.55; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.08); }
`;

const PageShell = styled(Box)({
  minHeight: '100vh',
  position: 'relative',
  overflow: 'hidden',
  color: '#FFFFFF',
  backgroundColor: '#09090B',
  backgroundImage:
    'radial-gradient(circle at 12% 0%, rgba(124, 58, 237, 0.2), transparent 27%), radial-gradient(circle at 92% 24%, rgba(34, 211, 238, 0.1), transparent 24%), radial-gradient(circle at 54% 100%, rgba(124, 58, 237, 0.08), transparent 28%)',
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  '& ::selection': {
    color: '#FFFFFF',
    backgroundColor: 'rgba(167, 139, 250, 0.45)',
  },
});

const kpis = [
  {
    label: 'Overall Score',
    value: 89,
    suffix: '%',
    note: 'Top 10% this month',
    icon: QueryStatsRoundedIcon,
    accent: '#A78BFA',
  },
  {
    label: 'Technical',
    value: 92,
    suffix: '%',
    note: '+6% from last session',
    icon: CodeRoundedIcon,
    accent: '#22D3EE',
  },
  {
    label: 'Communication',
    value: 84,
    suffix: '%',
    note: 'Clear and structured',
    icon: RecordVoiceOverRoundedIcon,
    accent: '#C4B5FD',
  },
  {
    label: 'Confidence',
    value: 87,
    suffix: '%',
    note: 'Strong upward trend',
    icon: TrendingUpRoundedIcon,
    accent: '#34D399',
  },
  {
    label: 'Time Taken',
    value: 41,
    suffix: ' min',
    note: '4 min under target',
    icon: SpeedRoundedIcon,
    accent: '#FBBF24',
  },
];

const radarData = [
  { skill: 'Technical', score: 92 },
  { skill: 'Problem Solving', score: 88 },
  { skill: 'Communication', score: 84 },
  { skill: 'System Design', score: 78 },
  { skill: 'Confidence', score: 87 },
  { skill: 'Coding', score: 94 },
];

const scoreData = [
  { interview: '#1', score: 72 },
  { interview: '#2', score: 78 },
  { interview: '#3', score: 81 },
  { interview: '#4', score: 85 },
  { interview: '#5', score: 89 },
];

const distributionData = [
  { name: 'DSA', value: 35, color: '#7C3AED' },
  { name: 'Behavioral', value: 20, color: '#22D3EE' },
  { name: 'System Design', value: 20, color: '#A78BFA' },
  { name: 'OS', value: 15, color: '#34D399' },
  { name: 'DBMS', value: 10, color: '#FBBF24' },
];

const timelineData = [
  { label: 'Interview #1', score: 72, detail: 'Core JavaScript', date: 'May 08' },
  { label: 'Interview #2', score: 78, detail: 'React & Frontend', date: 'May 15' },
  { label: 'Interview #3', score: 81, detail: 'Data Structures', date: 'May 24' },
  { label: 'Interview #4', score: 85, detail: 'System Design', date: 'Jun 02' },
  { label: 'Interview #5', score: 89, detail: 'Full Mock Loop', date: 'Jun 12' },
];

const achievements = [
  {
    title: 'Top 10%',
    description: 'You scored higher than 90% of candidates this month.',
    icon: WorkspacePremiumRoundedIcon,
    color: '#A78BFA',
  },
  {
    title: 'Fast Thinker',
    description: 'Your average response time is 18% faster than the benchmark.',
    icon: BoltRoundedIcon,
    color: '#22D3EE',
  },
  {
    title: 'Consistent Learner',
    description: 'Your score improved across five consecutive interviews.',
    icon: TrendingUpRoundedIcon,
    color: '#34D399',
  },
];

function useAnimatedCounter(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let animationFrame;
    const startedAt = performance.now();

    const update = (time) => {
      const progress = Math.min((time - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(update);
      }
    };

    animationFrame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrame);
  }, [duration, target]);

  return value;
}

function KpiCard({ item, index }) {
  const animatedValue = useAnimatedCounter(item.value, 850 + index * 110);
  const Icon = item.icon;

  return (
    <GlassCard
      sx={{
        p: { xs: 2.25, sm: 2.5 },
        animation: `${fadeUp} 620ms ease both`,
        animationDelay: `${index * 70}ms`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: 90,
          height: 90,
          borderRadius: '50%',
          top: -44,
          right: -24,
          background: `radial-gradient(circle, ${item.accent}2E 0%, transparent 68%)`,
        }}
      />
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
        <Typography sx={{ color: '#A1A1AA', fontSize: '0.82rem', fontWeight: 650 }}>
          {item.label}
        </Typography>
        <Avatar
          variant="rounded"
          sx={{
            width: 34,
            height: 34,
            color: item.accent,
            bgcolor: `${item.accent}18`,
            border: `1px solid ${item.accent}2E`,
            borderRadius: 2.5,
          }}
        >
          <Icon sx={{ fontSize: 18 }} />
        </Avatar>
      </Stack>
      <Typography
        component="p"
        sx={{ mt: 2.1, fontSize: { xs: '2rem', md: '2.2rem' }, lineHeight: 1, fontWeight: 780, letterSpacing: '-0.04em' }}
      >
        {animatedValue}
        <Box component="span" sx={{ color: item.accent, fontSize: '0.48em', ml: item.suffix.startsWith(' ') ? 0 : 0.25 }}>
          {item.suffix}
        </Box>
      </Typography>
      <Stack direction="row" alignItems="center" spacing={0.65} sx={{ mt: 1.5 }}>
        <TrendingUpRoundedIcon sx={{ color: '#34D399', fontSize: 15 }} />
        <Typography sx={{ color: '#71717A', fontSize: '0.7rem', lineHeight: 1.35 }}>{item.note}</Typography>
      </Stack>
    </GlassCard>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <Box
      sx={{
        px: 1.6,
        py: 1.15,
        bgcolor: 'rgba(9,9,11,0.94)',
        border: '1px solid rgba(167,139,250,0.28)',
        borderRadius: 2.5,
        boxShadow: '0 16px 48px rgba(0,0,0,0.35)',
      }}
    >
      <Typography sx={{ color: '#D4D4D8', fontSize: '0.72rem', fontWeight: 700 }}>
        {label || payload[0].name}
      </Typography>
      <Typography sx={{ mt: 0.25, color: '#A78BFA', fontSize: '0.82rem', fontWeight: 800 }}>
        {payload[0].value}%
      </Typography>
    </Box>
  );
}

function ChartHeading({ eyebrow, title, caption }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1}>
      <Box>
        <SectionLabel>{eyebrow}</SectionLabel>
        <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.12rem', fontWeight: 750, letterSpacing: '-0.02em' }}>
          {title}
        </Typography>
      </Box>
      {caption && (
        <Chip
          label={caption}
          size="small"
          sx={{
            color: '#C4B5FD',
            bgcolor: 'rgba(124,58,237,0.1)',
            border: '1px solid rgba(167,139,250,0.16)',
            fontSize: '0.68rem',
          }}
        />
      )}
    </Stack>
  );
}

function Dashboard() {
  const router = useRouter();
  const interviewNavigationTimerRef = useRef(null);
  const [isStartingInterview, setIsStartingInterview] = useState(false);
  const [dashboardNoticeOpen, setDashboardNoticeOpen] = useState(false);

  useEffect(() => {
    if (router.isReady && router.query.updated === '1') setDashboardNoticeOpen(true);
  }, [router.isReady, router.query.updated]);

  useEffect(() => () => {
    if (interviewNavigationTimerRef.current) window.clearTimeout(interviewNavigationTimerRef.current);
  }, []);

  const handleStartAnotherInterview = () => {
    if (isStartingInterview) return;
    setIsStartingInterview(true);
    interviewNavigationTimerRef.current = window.setTimeout(() => router.push('/landing#mock-interview-generator'), 600);
  };

  return (
    <>
      <Head>
        <title>Interview Analytics | InterviewIQ AI</title>
        <meta
          name="description"
          content="Track technical interview performance, skill growth, and personalized AI insights with InterviewIQ AI."
        />
      </Head>

      <PageShell>
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 122,
            left: '7%',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: '#A78BFA',
            boxShadow: '0 0 32px rgba(167,139,250,0.8)',
            animation: `${pulse} 3s ease-in-out infinite`,
          }}
        />

        <Box
          component="nav"
          aria-label="Dashboard navigation"
          sx={{
            position: 'relative',
            zIndex: 2,
            borderBottom: '1px solid rgba(255,255,255,0.065)',
            bgcolor: 'rgba(9,9,11,0.58)',
            backdropFilter: 'blur(18px)',
          }}
        >
          <Container maxWidth="xl">
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 70 }}>
              <Stack component={Link} href="/landing" direction="row" alignItems="center" spacing={1.25} sx={{ color: 'inherit', textDecoration: 'none' }}>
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
                    Performance Lab
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" alignItems="center" spacing={1}>
                <Button
                  component={Link}
                  href="/report"
                  startIcon={<ArrowBackRoundedIcon />}
                  sx={{ color: '#A1A1AA', fontSize: '0.74rem', '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.05)' } }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Back to Report</Box>
                  <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Report</Box>
                </Button>
                <Chip
                  icon={<AutoAwesomeRoundedIcon />}
                  label="AI Insights Active"
                  size="small"
                  sx={{
                    display: { xs: 'none', md: 'inline-flex' },
                    color: '#C4B5FD',
                    bgcolor: 'rgba(124,58,237,0.1)',
                    border: '1px solid rgba(167,139,250,0.18)',
                    '& .MuiChip-icon': { color: '#A78BFA', fontSize: 16 },
                  }}
                />
              </Stack>
            </Stack>
          </Container>
        </Box>

        <Container component="main" maxWidth="xl" sx={{ position: 'relative', zIndex: 1, pt: { xs: 5, md: 7 }, pb: { xs: 8, md: 12 } }}>
          <FlowBreadcrumbs
            items={[{ label: 'Home', href: '/landing' }, { label: 'Dashboard' }]}
            sx={{ mb: 2.5 }}
          />
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            spacing={3.5}
            sx={{ animation: `${fadeUp} 560ms ease both` }}
          >
            <Box sx={{ maxWidth: 720 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 26, height: 1, bgcolor: '#A78BFA' }} />
                <SectionLabel>Performance Overview</SectionLabel>
              </Stack>
              <Typography
                component="h1"
                sx={{
                  mt: 1.5,
                  fontSize: { xs: '2.25rem', sm: '3rem', md: '3.7rem' },
                  lineHeight: 1.04,
                  fontWeight: 800,
                  letterSpacing: '-0.055em',
                  background: 'linear-gradient(105deg, #FFFFFF 15%, #E9D5FF 58%, #A5F3FC)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Interview Analytics
              </Typography>
              <Typography sx={{ mt: 1.6, color: '#A1A1AA', fontSize: { xs: '0.98rem', md: '1.08rem' }, lineHeight: 1.7 }}>
                Track your interview performance with AI-powered insights.
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ width: { xs: '100%', md: 'auto' } }}>
              <Button
                component={Link}
                href="/report"
                variant="outlined"
                startIcon={<DownloadRoundedIcon />}
                sx={{
                  minHeight: 48,
                  color: '#E4E4E7',
                  borderColor: 'rgba(255,255,255,0.14)',
                  borderRadius: 3,
                  px: 2.25,
                  '&:hover': { borderColor: 'rgba(167,139,250,0.55)', bgcolor: 'rgba(124,58,237,0.06)' },
                }}
              >
                Download Report
              </Button>
              <Button
                variant="contained"
                startIcon={isStartingInterview ? <CircularProgress size={15} color="inherit" /> : <EventAvailableRoundedIcon />}
                onClick={handleStartAnotherInterview}
                disabled={isStartingInterview}
                sx={{
                  minHeight: 48,
                  px: 2.35,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #7C3AED, #6D28D9)',
                  boxShadow: '0 14px 36px rgba(124,58,237,0.26)',
                  '&:hover': { background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', transform: 'translateY(-2px)' },
                }}
              >
                {isStartingInterview ? 'Starting...' : 'Start Another Interview'}
              </Button>
            </Stack>
          </Stack>

          <Box
            sx={{
              mt: { xs: 4.5, md: 6 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(5, minmax(0, 1fr))' },
              gap: 2,
            }}
          >
            {kpis.map((item, index) => (
              <KpiCard key={item.label} item={item} index={index} />
            ))}
          </Box>

          <Box
            sx={{
              mt: 2,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.08fr) minmax(0, 0.92fr)' },
              gap: 2,
            }}
          >
            <GlassCard sx={{ p: { xs: 2.25, sm: 3 }, minHeight: 430, animation: `${fadeUp} 650ms 220ms ease both` }}>
              <ChartHeading eyebrow="Skills Profile" title="Performance Radar" caption="Current session" />
              <Box role="img" aria-label="Radar chart of technical, problem solving, communication, system design, confidence, and coding scores" sx={{ width: '100%', height: { xs: 315, sm: 340 }, mt: 1.5 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="72%">
                    <defs>
                      <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.72} />
                        <stop offset="100%" stopColor="#22D3EE" stopOpacity={0.24} />
                      </linearGradient>
                    </defs>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#A1A1AA', fontSize: 11, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#A78BFA"
                      strokeWidth={2.5}
                      fill="url(#radarFill)"
                      fillOpacity={0.7}
                      dot={{ r: 3.5, fill: '#E9D5FF', stroke: '#7C3AED', strokeWidth: 2 }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>

            <GlassCard sx={{ p: { xs: 2.25, sm: 3 }, minHeight: 430, animation: `${fadeUp} 650ms 290ms ease both` }}>
              <ChartHeading eyebrow="Growth" title="Interview Scores" caption="Last 5 Interviews" />
              <Stack direction="row" alignItems="flex-end" spacing={1} sx={{ mt: 2.5 }}>
                <Typography sx={{ fontSize: '2rem', lineHeight: 1, fontWeight: 800, letterSpacing: '-0.04em' }}>+17</Typography>
                <Typography sx={{ color: '#34D399', fontSize: '0.74rem', fontWeight: 700, pb: 0.25 }}>points gained</Typography>
              </Stack>
              <Box role="img" aria-label="Bar chart showing scores from the last five interviews" sx={{ width: '100%', height: { xs: 260, sm: 278 }, mt: 1.5 }}>
                {scoreData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreData} margin={{ top: 12, right: 2, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#A78BFA" />
                          <stop offset="100%" stopColor="#6D28D9" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.07)" strokeDasharray="4 5" />
                      <XAxis dataKey="interview" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 11 }} dy={8} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 10 }} />
                      <Tooltip cursor={{ fill: 'rgba(167,139,250,0.05)' }} content={<ChartTooltip />} />
                      <Bar dataKey="score" name="Interview score" fill="url(#barFill)" radius={[8, 8, 3, 3]} maxBarSize={46} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Stack alignItems="center" justifyContent="center" sx={{ height: '100%', textAlign: 'center' }}>
                    <Avatar sx={{ width: 54, height: 54, color: '#A78BFA', bgcolor: 'rgba(124,58,237,0.11)', border: '1px solid rgba(167,139,250,0.18)' }}>
                      <QueryStatsRoundedIcon />
                    </Avatar>
                    <Typography sx={{ mt: 1.6, fontSize: '0.9rem', fontWeight: 750 }}>No interviews completed</Typography>
                    <Typography sx={{ mt: 0.7, color: '#71717A', fontSize: '0.7rem' }}>Complete your first mock interview to unlock analytics.</Typography>
                  </Stack>
                )}
              </Box>
            </GlassCard>
          </Box>

          <Box
            sx={{
              mt: 2,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 0.92fr) minmax(0, 1.08fr)' },
              gap: 2,
            }}
          >
            <GlassCard sx={{ p: { xs: 2.25, sm: 3 }, minHeight: 410, animation: `${fadeUp} 650ms 340ms ease both` }}>
              <ChartHeading eyebrow="Coverage" title="Question Distribution" caption="All questions" />
              <Box role="img" aria-label="Pie chart showing the distribution of DSA, behavioral, system design, operating systems, and database questions" sx={{ position: 'relative', width: '100%', height: { xs: 310, sm: 325 }, mt: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="45%"
                      innerRadius={63}
                      outerRadius={96}
                      paddingAngle={4}
                      cornerRadius={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => <span style={{ color: '#A1A1AA', fontSize: 11 }}>{value}</span>}
                      wrapperStyle={{ paddingTop: 10 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <Box
                  sx={{
                    pointerEvents: 'none',
                    position: 'absolute',
                    top: '45%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                  }}
                >
                  <Typography sx={{ fontSize: '1.55rem', lineHeight: 1, fontWeight: 800 }}>100%</Typography>
                  <Typography sx={{ mt: 0.5, color: '#71717A', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Coverage
                  </Typography>
                </Box>
              </Box>
            </GlassCard>

            <GlassCard sx={{ p: { xs: 2.25, sm: 3 }, animation: `${fadeUp} 650ms 410ms ease both` }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                <Box>
                  <SectionLabel>Personalized Insights</SectionLabel>
                  <Typography component="h2" sx={{ mt: 0.7, fontSize: '1.3rem', fontWeight: 760, letterSpacing: '-0.025em' }}>
                    AI Summary
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    width: 42,
                    height: 42,
                    color: '#E9D5FF',
                    background: 'linear-gradient(135deg, rgba(124,58,237,0.38), rgba(34,211,238,0.18))',
                    border: '1px solid rgba(167,139,250,0.24)',
                  }}
                >
                  <AutoAwesomeRoundedIcon sx={{ fontSize: 21 }} />
                </Avatar>
              </Stack>

              <Typography sx={{ mt: 2, color: '#A1A1AA', fontSize: '0.86rem', lineHeight: 1.7 }}>
                Your latest session shows excellent technical depth and steady progress. Focused practice in two areas can move you into the 90+ performance band.
              </Typography>
              <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.07)' }} />

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                <Box sx={{ p: 2, borderRadius: 3.5, bgcolor: 'rgba(52,211,153,0.055)', border: '1px solid rgba(52,211,153,0.12)' }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CheckCircleRoundedIcon sx={{ color: '#34D399', fontSize: 18 }} />
                    <Typography sx={{ fontSize: '0.82rem', fontWeight: 750 }}>Strengths</Typography>
                  </Stack>
                  <Stack spacing={1.25} sx={{ mt: 1.7 }}>
                    {['Excellent communication', 'Strong React knowledge', 'Good debugging'].map((item) => (
                      <Stack key={item} direction="row" alignItems="flex-start" spacing={1}>
                        <Box sx={{ mt: 0.65, width: 4, height: 4, flex: '0 0 auto', borderRadius: '50%', bgcolor: '#34D399' }} />
                        <Typography sx={{ color: '#D4D4D8', fontSize: '0.76rem', lineHeight: 1.45 }}>{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                <Box sx={{ p: 2, borderRadius: 3.5, bgcolor: 'rgba(167,139,250,0.055)', border: '1px solid rgba(167,139,250,0.13)' }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <LightbulbRoundedIcon sx={{ color: '#A78BFA', fontSize: 19 }} />
                    <Typography sx={{ fontSize: '0.82rem', fontWeight: 750 }}>Recommendations</Typography>
                  </Stack>
                  <Stack spacing={1.25} sx={{ mt: 1.7 }}>
                    {['Practice Dynamic Programming', 'Improve System Design', 'Reduce filler words'].map((item) => (
                      <Stack key={item} direction="row" alignItems="flex-start" spacing={1}>
                        <Box sx={{ mt: 0.65, width: 4, height: 4, flex: '0 0 auto', borderRadius: '50%', bgcolor: '#A78BFA' }} />
                        <Typography sx={{ color: '#D4D4D8', fontSize: '0.76rem', lineHeight: 1.45 }}>{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              </Box>
            </GlassCard>
          </Box>

          <GlassCard sx={{ mt: 2, p: { xs: 2.25, sm: 3 }, animation: `${fadeUp} 650ms 460ms ease both` }}>
            <ChartHeading eyebrow="Momentum" title="Progress Timeline" caption="Five-session streak" />
            <Box
              sx={{
                position: 'relative',
                mt: 3.5,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(5, minmax(0, 1fr))' },
                gap: { xs: 1.25, md: 2 },
                '&::before': {
                  content: '""',
                  display: { xs: 'none', md: 'block' },
                  position: 'absolute',
                  top: 18,
                  left: '9%',
                  right: '9%',
                  height: 1,
                  background: 'linear-gradient(90deg, rgba(124,58,237,0.25), #7C3AED, #22D3EE)',
                },
              }}
            >
              {timelineData.map((item, index) => (
                <Box
                  key={item.label}
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    p: { xs: 1.5, md: 0 },
                    display: { xs: 'flex', md: 'block' },
                    alignItems: 'center',
                    gap: 1.5,
                    borderRadius: 3,
                    bgcolor: { xs: 'rgba(255,255,255,0.025)', md: 'transparent' },
                    border: { xs: '1px solid rgba(255,255,255,0.06)', md: 'none' },
                  }}
                >
                  <Box
                    sx={{
                      mx: { md: 'auto' },
                      width: 37,
                      height: 37,
                      flex: '0 0 auto',
                      display: 'grid',
                      placeItems: 'center',
                      color: index === timelineData.length - 1 ? '#09090B' : '#C4B5FD',
                      bgcolor: index === timelineData.length - 1 ? '#A78BFA' : '#18181B',
                      border: '1px solid rgba(167,139,250,0.42)',
                      borderRadius: '50%',
                      boxShadow: index === timelineData.length - 1 ? '0 0 28px rgba(167,139,250,0.38)' : 'none',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {item.score}
                  </Box>
                  <Box sx={{ mt: { md: 1.5 }, textAlign: { md: 'center' }, minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.76rem', fontWeight: 750 }}>{item.label}</Typography>
                    <Typography sx={{ mt: 0.35, color: '#71717A', fontSize: '0.67rem' }}>{item.detail}</Typography>
                    <Typography sx={{ mt: 0.2, color: '#52525B', fontSize: '0.6rem' }}>{item.date}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </GlassCard>

          <Box sx={{ mt: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1.1} sx={{ mb: 2 }}>
              <EmojiEventsRoundedIcon sx={{ color: '#A78BFA', fontSize: 20 }} />
              <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 750 }}>Achievements</Typography>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                return (
                  <GlassCard
                    key={achievement.title}
                    sx={{
                      p: 2.5,
                      animation: `${fadeUp} 650ms ${520 + index * 70}ms ease both`,
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.75}>
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 46,
                          height: 46,
                          color: achievement.color,
                          bgcolor: `${achievement.color}14`,
                          border: `1px solid ${achievement.color}25`,
                          borderRadius: 3,
                        }}
                      >
                        <Icon sx={{ fontSize: 23 }} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.9rem', fontWeight: 760 }}>{achievement.title}</Typography>
                        <Typography sx={{ mt: 0.45, color: '#71717A', fontSize: '0.7rem', lineHeight: 1.45 }}>
                          {achievement.description}
                        </Typography>
                      </Box>
                    </Stack>
                  </GlassCard>
                );
              })}
            </Box>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5} sx={{ mt: 6, pt: 3, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <Typography sx={{ color: '#52525B', fontSize: '0.68rem' }}>
              InterviewIQ AI · AI Interview Preparation That Feels Real.
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.7}>
              <TimelineRoundedIcon sx={{ color: '#71717A', fontSize: 15 }} />
              <Typography sx={{ color: '#71717A', fontSize: '0.68rem' }}>Insights updated after your latest session</Typography>
            </Stack>
          </Stack>
        </Container>

        <Snackbar
          open={dashboardNoticeOpen}
          autoHideDuration={3200}
          onClose={() => setDashboardNoticeOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity="success"
            variant="filled"
            onClose={() => setDashboardNoticeOpen(false)}
            sx={{ color: '#ECFDF5', bgcolor: 'rgba(6,95,70,0.96)', border: '1px solid rgba(52,211,153,0.28)', boxShadow: '0 18px 60px rgba(0,0,0,0.36)' }}
          >
            Dashboard updated.
          </Alert>
        </Snackbar>
      </PageShell>
    </>
  );
}

export default Dashboard;
