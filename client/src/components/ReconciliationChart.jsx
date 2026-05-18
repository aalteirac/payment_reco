import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ReconciliationChart({ history }) {
  const data = [...history].reverse().map((run, idx) => {
    const total = run.totalTransactions || 1;
    return {
      name: `Run ${idx + 1}`,
      matched: parseFloat(((run.matched / total) * 100).toFixed(2)),
      unmatched: parseFloat(((run.unmatched / total) * 100).toFixed(2)),
      duplicates: parseFloat(((run.duplicateMatches / total) * 100).toFixed(2)),
      timestamp: new Date(run.timestamp).toLocaleTimeString()
    };
  });

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Reconciliation Results
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Matched vs unmatched transactions per run (%)
        </Typography>
        {data.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 8, textAlign: 'center' }}>
            No reconciliation data yet. Run a reconciliation to see results.
          </Typography>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="timestamp" tick={{ fontSize: 11 }} />
              <YAxis
                yAxisId="left"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#6366f1' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 5]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#ef4444' }}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(v) => `${v}%`}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="matched" fill="#6366f1" radius={[4, 4, 0, 0]} name="Matched %" />
              <Bar yAxisId="right" dataKey="unmatched" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Unmatched %" />
              <Bar yAxisId="right" dataKey="duplicates" fill="#ef4444" radius={[4, 4, 0, 0]} name="Duplicates %" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
