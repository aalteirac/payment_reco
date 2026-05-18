import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

const colorMap = {
  primary: { bg: 'rgba(99, 102, 241, 0.1)', text: '#6366f1' },
  success: { bg: 'rgba(34, 197, 94, 0.1)', text: '#22c55e' },
  warning: { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b' },
  error: { bg: 'rgba(239, 68, 68, 0.1)', text: '#ef4444' }
};

export default function StatusCard({ title, value, subtitle, color = 'primary' }) {
  const colors = colorMap[color] || colorMap.primary;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography variant="h4" sx={{ color: colors.text, fontWeight: 700 }}>
            {value}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
        <Box sx={{
          mt: 1.5, height: 4, borderRadius: 2, bgcolor: colors.bg,
          '&::after': {
            content: '""', display: 'block', height: '100%', borderRadius: 2,
            bgcolor: colors.text, width: '70%'
          }
        }} />
      </CardContent>
    </Card>
  );
}
