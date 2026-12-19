import { createTheme } from '@mui/material/styles';
import { red } from '@mui/material/colors';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7C3AED',
      light: '#A78BFA',
      dark: '#5B21B6',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#22D3EE',
      light: '#67E8F9',
      dark: '#0891B2',
      contrastText: '#09090B',
    },
    error: {
      main: red.A400,
    },
    background: {
      default: '#09090B',
      paper: '#18181B',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#A1A1AA',
    }
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: {
      fontWeight: 700,
      color: '#FFFFFF',
      marginBottom: '0.75em',
    },
    h5: {
      fontWeight: 600,
      color: '#FFFFFF',
      marginBottom: '0.5em',
    },
    h6: {
      fontWeight: 600,
      color: '#A1A1AA',
      marginBottom: '0.5em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: '0.5px',
    },
    body1: {
      lineHeight: 1.6,
    },
    caption: {
      color: '#A1A1AA',
    }
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: '0 12px 36px rgba(0,0,0,0.16)',
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 40,
          padding: '10px 20px',
          borderRadius: 10,
          boxShadow: 'none',
          transition: 'background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, color 180ms ease, transform 180ms ease',
          '&.Mui-focusVisible': {
            outline: '2px solid #A78BFA',
            outlineOffset: 2,
          },
          '&:hover': {
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          }
        },
        containedPrimary: {
          '&:hover': {
            backgroundColor: '#5B21B6',
          }
        },
        containedSecondary: {
          '&:hover': {
            backgroundColor: '#0891B2',
          }
        },
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            '&:hover fieldset': {
              borderColor: '#7C3AED',
            },
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: '#A78BFA',
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'background-color 180ms ease, color 180ms ease, transform 180ms ease',
          '&.Mui-focusVisible': {
            outline: '2px solid #A78BFA',
            outlineOffset: 2,
          },
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.08)'
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        }
      }
    },
    MuiAppBar: {
        styleOverrides: {
            root: {
                boxShadow: '0px 2px 4px -1px rgba(0,0,0,0.06), 0px 4px 5px 0px rgba(0,0,0,0.04), 0px 1px 10px 0px rgba(0,0,0,0.03)',
            }
        }
    },
    MuiList: {
        styleOverrides: {
            root: {
                '& .MuiListItem-root': {
                    borderRadius: 10,
                }
            }
        }
    },
    MuiCard: {
        styleOverrides: {
            root: {
                borderRadius: 12,
            }
        }
    }
  }
});

// Scoped to the landing page and candidate workspace.
export const candidateTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#ffa6c7', light: '#ffc6dc', dark: '#ef89b0', contrastText: '#301422' },
    background: { default: '#140e17', paper: '#19121c' },
    text: { primary: '#fff3ef', secondary: '#d3c1cd' },
    divider: '#503c4e',
    error: { main: '#ffaca6' },
  },
  typography: {
    fontFamily: theme.typography.fontFamily,
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 18 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: '#160f19' },
        notchedOutline: { borderColor: '#86687e' },
      },
    },
  },
});

export const candidateGlass = {
  backgroundColor: '#2b1e2d',
  border: '1px solid #62485e',
  borderTopColor: '#a77794',
  borderRadius: 3,
  boxShadow: 'inset 0 1px 0 rgba(255, 222, 239, .13), 0 17px 42px rgba(6, 3, 9, .31)',
  '@supports (backdrop-filter: blur(12px))': {
    backgroundColor: 'rgba(51, 32, 51, .74)',
    backdropFilter: 'blur(12px)',
  },
};

export default theme;
