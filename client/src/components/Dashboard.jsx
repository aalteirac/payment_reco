import { useState, useEffect, useCallback } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StatusCard from './StatusCard';
import ReconciliationChart from './ReconciliationChart';
import TrendChart from './TrendChart';
import TransactionTable from './TransactionTable';
import DataControls from './DataControls';
import { api } from '../services/api';

export default function Dashboard({ wsAlerts }) {
  const [stats, setStats] = useState(null);
  const [recStatus, setRecStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [s, r, h] = await Promise.all([
        api.getTransactionStats(),
        api.getReconciliationStatus(),
        api.getReconciliationHistory()
      ]);
      setStats(s);
      setRecStatus(r);
      setHistory(h);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRunReconciliation = async () => {
    setLoading(true);
    try {
      const result = await api.runReconciliation(50);
      setRunResult(result);
      await fetchData();
    } catch (err) {
      console.error('Reconciliation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const lastRun = recStatus?.lastRun;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box />
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
          onClick={handleRunReconciliation}
          disabled={loading}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {loading ? 'Processing...' : 'Run Reconciliation'}
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard
            title="Match Rate"
            value={lastRun ? `${lastRun.matchRate}%` : '--'}
            subtitle="Last reconciliation"
            color={lastRun && parseFloat(lastRun.matchRate) > 95 ? 'success' : 'warning'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard
            title="Total Transactions"
            value={stats?.bankTransactions || '--'}
            subtitle="Bank records"
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard
            title="Discrepancy"
            value={lastRun ? `$${lastRun.discrepancy}` : '--'}
            subtitle="Amount mismatch"
            color={lastRun && parseFloat(lastRun.discrepancy) > 100 ? 'error' : 'success'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard
            title="Alerts"
            value={wsAlerts.filter(a => !a.acknowledged).length}
            subtitle="Unacknowledged"
            color={wsAlerts.filter(a => !a.acknowledged).length > 0 ? 'error' : 'success'}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={7}>
          <ReconciliationChart history={history} />
        </Grid>
        <Grid item xs={12} md={5}>
          <TrendChart history={history} />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <TransactionTable />
        </Grid>
        <Grid item xs={12} md={4}>
          <DataControls onDataChanged={fetchData} />
        </Grid>
      </Grid>
    </Box>
  );
}
