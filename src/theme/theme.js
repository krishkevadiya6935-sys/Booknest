import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#1F3A5F' },
    secondary: { main: '#E8830C' },
    background: { default: '#F4F6F9' },
  },
  typography: { fontFamily: 'Roboto, Arial, sans-serif' },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
    MuiCard: { styleOverrides: { root: { boxShadow: '0 2px 8px rgba(0,0,0,0.08)' } } },
  },
});

export default theme;
