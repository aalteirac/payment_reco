import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CloseIcon from '@mui/icons-material/Close';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';

const severityConfig = {
  critical: { icon: <ErrorIcon fontSize="small" />, color: 'error' },
  warning: { icon: <WarningIcon fontSize="small" />, color: 'warning' },
  info: { icon: <InfoIcon fontSize="small" />, color: 'info' }
};

export default function AlertPanel({ open, onClose, alerts }) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 420, p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Alerts</Typography>
          <IconButton onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {alerts.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
            No alerts yet. Alerts appear when reconciliation issues are detected.
          </Typography>
        ) : (
          <List dense>
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity] || severityConfig.info;
              return (
                <ListItem key={alert.id} sx={{
                  mb: 1, borderRadius: 2, bgcolor: 'background.default',
                  border: 1, borderColor: 'divider',
                  opacity: alert.acknowledged ? 0.5 : 1
                }}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        {config.icon}
                        <Typography variant="subtitle2">{alert.title}</Typography>
                        <Chip label={alert.severity} size="small" color={config.color} sx={{ ml: 'auto' }} />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {alert.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(alert.timestamp).toLocaleString()}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>
    </Drawer>
  );
}
