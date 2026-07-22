import { Paper, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PremiumGlassCard = styled(Paper)(({ theme }) => ({
  position: 'relative',
  height: '100%',
  overflow: 'hidden',
  color: '#FFFFFF',
  background: 'linear-gradient(145deg, rgba(255,255,255,0.072), rgba(255,255,255,0.025))',
  border: '1px solid rgba(255,255,255,0.09)',
  borderRadius: 22,
  boxShadow: '0 24px 80px rgba(0,0,0,0.22)',
  backdropFilter: 'blur(20px)',
  transition: 'transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease',
  '&:hover': {
    transform: 'translateY(-3px)',
    borderColor: 'rgba(167,139,250,0.3)',
    boxShadow: '0 28px 90px rgba(0,0,0,0.3), 0 0 36px rgba(124,58,237,0.08)',
  },
  [theme.breakpoints.down('sm')]: {
    borderRadius: 18,
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
}));

export const PremiumSectionLabel = styled(Typography)({
  color: '#A78BFA',
  fontSize: '0.7rem',
  fontWeight: 800,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
});
