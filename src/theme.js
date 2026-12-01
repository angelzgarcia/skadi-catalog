import { createTheme, alpha } from '@mui/material/styles'

const ink = '#0a0a0a'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: ink, contrastText: '#fff' },
    secondary: { main: '#6b7280' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: ink, secondary: '#6b6b6b' },
    divider: '#ececec',
    success: { main: '#25D366', contrastText: '#fff' },
    grey: { 50: '#fafafa', 100: '#f4f4f5', 200: '#ececec' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.02 },
    h2: { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08 },
    h3: { fontWeight: 700, letterSpacing: '-0.025em' },
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontWeight: 700, letterSpacing: '-0.01em' },
    subtitle2: { fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: '0.14em' },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth' },
        body: { WebkitFontSmoothing: 'antialiased', overflowX: 'hidden' },
        '::selection': { background: ink, color: '#fff' },
        img: { display: 'block', maxWidth: '100%' },
        a: { color: 'inherit', textDecoration: 'none' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 20, minHeight: 44 },
        sizeLarge: { minHeight: 54, fontSize: '1rem', paddingInline: 28 },
        outlined: { borderColor: '#dcdcdc', '&:hover': { borderColor: ink, background: 'transparent' } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { '&:hover': { background: alpha(ink, 0.05) } } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 8, fontWeight: 600 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minWidth: 0, paddingInline: 4, marginRight: 28 } } },
    MuiTooltip: { styleOverrides: { tooltip: { background: ink, fontWeight: 600 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, '& fieldset': { borderColor: '#e2e2e2' } },
      },
    },
  },
})

export default theme
