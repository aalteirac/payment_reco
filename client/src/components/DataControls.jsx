import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Slider from '@mui/material/Slider';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Collapse from '@mui/material/Collapse';
import CircularProgress from '@mui/material/CircularProgress';
import BugReportIcon from '@mui/icons-material/BugReport';
import RestoreIcon from '@mui/icons-material/Restore';
import ScienceIcon from '@mui/icons-material/Science';
import { api } from '../services/api';

export default function DataControls({ onDataChanged }) {
  const [count, setCount] = useState(20);
  const [injecting, setInjecting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [result, setResult] = useState(null);

  const handleInject = async () => {
    setInjecting(true);
    setResult(null);
    try {
      const res = await api.injectConflicts(count);
      setResult({ severity: 'warning', message: res.message });
      onDataChanged?.();
    } catch (err) {
      setResult({ severity: 'error', message: `Injection failed: ${err.message}` });
    } finally {
      setInjecting(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setResult(null);
    try {
      const res = await api.resetData();
      setResult({ severity: 'success', message: res.message });
      onDataChanged?.();
    } catch (err) {
      setResult({ severity: 'error', message: `Reset failed: ${err.message}` });
    } finally {
      setResetting(false);
    }
  };

  return (
    <Card sx={{ border: '1px solid rgba(236, 72, 153, 0.3)' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <ScienceIcon sx={{ color: 'secondary.main' }} />
          <Typography variant="h6">Data Simulation</Typography>
          <Chip label="Lab" size="small" color="secondary" variant="outlined" />
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Inject conflicting transactions to stress-test the reconciliation engine.
          Each injection adds transactions with multiple matching payment candidates.
        </Typography>

        <Box sx={{ px: 1, mb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Conflict count: {count} transactions ({count * 3} duplicate payments)
          </Typography>
          <Slider
            value={count}
            onChange={(e, v) => setCount(v)}
            min={5}
            max={100}
            step={5}
            marks={[
              { value: 5, label: '5' },
              { value: 50, label: '50' },
              { value: 100, label: '100' }
            ]}
            color="secondary"
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            color="secondary"
            startIcon={injecting ? <CircularProgress size={16} color="inherit" /> : <BugReportIcon />}
            onClick={handleInject}
            disabled={injecting || resetting}
            sx={{ textTransform: 'none', fontWeight: 600, flex: 1 }}
          >
            {injecting ? 'Injecting...' : 'Inject Conflicts'}
          </Button>
          <Button
            variant="outlined"
            startIcon={resetting ? <CircularProgress size={16} /> : <RestoreIcon />}
            onClick={handleReset}
            disabled={injecting || resetting}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {resetting ? 'Resetting...' : 'Reset Data'}
          </Button>
        </Box>

        <Collapse in={!!result} sx={{ mt: 2 }}>
          {result && <Alert severity={result.severity}>{result.message}</Alert>}
        </Collapse>
      </CardContent>
    </Card>
  );
}
