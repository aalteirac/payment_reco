import { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import Dashboard from './components/Dashboard';
import AlertPanel from './components/AlertPanel';
import { useWebSocket } from './hooks/useWebSocket';

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [alertDrawerOpen, setAlertDrawerOpen] = useState(false);
  const { messages: wsAlerts, connected } = useWebSocket();

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#6366f1' },
      secondary: { main: '#ec4899' },
      background: darkMode
        ? { default: '#0f172a', paper: '#1e293b' }
        : { default: '#f8fafc', paper: '#ffffff' }
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700 },
      h6: { fontWeight: 600 }
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: darkMode ? '1px solid rgba(99, 102, 241, 0.1)' : '1px solid rgba(0,0,0,0.08)'
          }
        }
      }
    }
  });

  const unacknowledgedAlerts = wsAlerts.filter(a => !a.acknowledged).length;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar position="static" elevation={0} sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
          <Toolbar>
            <AccountBalanceIcon sx={{ mr: 1.5, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ flexGrow: 1, color: 'text.primary' }}>
              PayRec
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{
                width: 8, height: 8, borderRadius: '50%',
                bgcolor: connected ? '#22c55e' : '#ef4444',
                boxShadow: connected ? '0 0 8px #22c55e' : '0 0 8px #ef4444'
              }} />
              <Typography variant="caption" color="text.secondary" sx={{ mr: 2 }}>
                {connected ? 'Live' : 'Disconnected'}
              </Typography>
              <IconButton onClick={() => setAlertDrawerOpen(true)}>
                <Badge badgeContent={unacknowledgedAlerts} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
              <IconButton onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ flex: 1, p: 3 }}>
          <Dashboard wsAlerts={wsAlerts} />
        </Box>

        <AlertPanel
          open={alertDrawerOpen}
          onClose={() => setAlertDrawerOpen(false)}
          alerts={wsAlerts}
        />
      </Box>
    </ThemeProvider>
  );
}

export default App;
