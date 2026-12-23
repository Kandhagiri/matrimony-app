import { createTheme } from '@mui/material/styles';

export const NAVY_TEAL = {
  canvas: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF1F7',
  sidebar: '#13293D',
  sidebarHover: 'rgba(255, 255, 255, 0.09)',
  sidebarActive: 'rgba(13, 148, 136, 0.28)',
  sidebarText: '#F1F5F9',
  sidebarMuted: '#B6C6D6',
  sidebarBorder: 'rgba(255, 255, 255, 0.12)',
  primary: '#1E40AF',
  primaryHover: '#1E3A8A',
  primarySoft: '#EAF0FC',
  accent: '#0D9488',
  accentHover: '#0F766E',
  accentSoft: '#E8F6F5',
  accentBorder: '#99DCD6',
  ink: '#0F172A',
  muted: '#475569',
  border: '#DCE3EC',
  success: '#0F766E',
  successSoft: '#E6F6F4',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  maleBg: '#E6EEFC',
  maleFg: '#1E40AF',
  femaleBg: '#FCE7F3',
  femaleFg: '#9D174D',
  chartLine: '#64748B',
  chartCenter: '#E8F6F5',
  chartChipBg: '#1E40AF',
  chartChipFg: '#FFFFFF',
};

export const FONT_STACK =
  '"Nirmala UI", "Noto Sans Tamil", "Tamil Sangam MN", "Segoe UI", system-ui, sans-serif';

export const appTheme = createTheme({
  typography: {
    fontFamily: FONT_STACK,
    h4: { fontWeight: 700, color: NAVY_TEAL.ink, fontSize: '1.5rem' },
    h5: { fontWeight: 700, color: NAVY_TEAL.ink, fontSize: '1.25rem' },
    h6: { fontWeight: 700, color: NAVY_TEAL.ink, fontSize: '1.05rem' },
    subtitle1: { fontWeight: 600, color: NAVY_TEAL.ink },
    body1: { color: NAVY_TEAL.ink },
    body2: { color: NAVY_TEAL.muted },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 10,
  },
  palette: {
    mode: 'light',
    primary: {
      main: NAVY_TEAL.primary,
      dark: NAVY_TEAL.primaryHover,
      light: NAVY_TEAL.primarySoft,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: NAVY_TEAL.accent,
      dark: NAVY_TEAL.accentHover,
      light: NAVY_TEAL.accentSoft,
      contrastText: '#FFFFFF',
    },
    success: {
      main: NAVY_TEAL.success,
      light: NAVY_TEAL.successSoft,
    },
    warning: {
      main: NAVY_TEAL.warning,
      light: NAVY_TEAL.warningSoft,
    },
    error: {
      main: NAVY_TEAL.danger,
      light: NAVY_TEAL.dangerSoft,
    },
    background: {
      default: NAVY_TEAL.canvas,
      paper: NAVY_TEAL.surface,
    },
    text: {
      primary: NAVY_TEAL.ink,
      secondary: NAVY_TEAL.muted,
    },
    divider: NAVY_TEAL.border,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: NAVY_TEAL.canvas,
          color: NAVY_TEAL.ink,
          fontFamily: FONT_STACK,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${NAVY_TEAL.border}`,
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${NAVY_TEAL.border}`,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          fontFamily: FONT_STACK,
        },
        outlined: {
          borderColor: NAVY_TEAL.border,
          '&:hover': {
            borderColor: NAVY_TEAL.primary,
            backgroundColor: NAVY_TEAL.primarySoft,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: NAVY_TEAL.surface,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: NAVY_TEAL.border,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#94A3B8',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: NAVY_TEAL.primary,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: NAVY_TEAL.surfaceAlt,
          '& .MuiTableCell-head': {
            fontWeight: 700,
            fontSize: '0.78rem',
            color: NAVY_TEAL.muted,
            borderBottom: `1px solid ${NAVY_TEAL.border}`,
            whiteSpace: 'nowrap',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${NAVY_TEAL.border}`,
          fontFamily: FONT_STACK,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: `1px solid ${NAVY_TEAL.border}`,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontFamily: FONT_STACK,
        },
      },
    },
  },
});

export default appTheme;
