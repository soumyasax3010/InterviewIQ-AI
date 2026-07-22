import { Provider } from 'react-redux';
import "@/styles/globals.css";
import store from '../store';
import { Box } from '@mui/material';
import { keyframes, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../theme';
import { useRouter } from 'next/router';

const routeFade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export default function App({ Component, pageProps }) {
  const router = useRouter();

  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          key={router.pathname}
          sx={{
            flex: 1,
            minHeight: 0,
            animation: `${routeFade} 220ms ease-out both`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          <Component {...pageProps} />
        </Box>
      </ThemeProvider>
    </Provider>
  );
}
