import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#F900FF',
      light: '#FF66FF',
      dark: '#A400F9',
    },
    secondary: {
      main: '#1A092A',
      light: '#2A1A3A',
      dark: '#0F031A',
    },
    background: {
      default: '#0F031A',
      paper: '#1A092A',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#b3b3b3',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 'bold',
    },
    h6: {
      fontWeight: 'bold',
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1A092A',
          border: '1px solid #301934',
          borderRadius: '12px',
        },
      },
    },
  },
});

export default theme;