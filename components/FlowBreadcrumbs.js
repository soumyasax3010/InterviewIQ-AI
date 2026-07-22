import Link from 'next/link';
import { Box, Stack, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

export default function FlowBreadcrumbs({ items, sx = {} }) {
  return (
    <Box component="nav" aria-label="Breadcrumb" sx={{ display: 'flex', ...sx }}>
      <Stack
        component="ol"
        direction="row"
        alignItems="center"
        spacing={0.65}
        sx={{ m: 0, p: 0, color: '#71717A', listStyle: 'none' }}
      >
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <Box component="li" key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.65 }}>
              {index > 0 && <ChevronRightRoundedIcon aria-hidden="true" sx={{ color: '#71717A', fontSize: 14 }} />}
              {isCurrent || !item.href ? (
                <Typography
                  component="span"
                  aria-current={isCurrent ? 'page' : undefined}
                  sx={{ color: isCurrent ? '#A78BFA' : '#A1A1AA', fontSize: '0.68rem', fontWeight: isCurrent ? 700 : 500 }}
                >
                  {item.label}
                </Typography>
              ) : (
                <Typography
                  component={Link}
                  href={item.href}
                  sx={{ color: '#A1A1AA', fontSize: '0.68rem', fontWeight: 500, textDecoration: 'none', '&:hover': { color: '#FFFFFF' } }}
                >
                  {item.label}
                </Typography>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
