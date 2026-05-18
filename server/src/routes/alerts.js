import { Router } from 'express';
import { getAlerts, acknowledgeAlert } from '../services/alertService.js';

const router = Router();

router.get('/', (req, res) => {
  const { limit = 50, severity } = req.query;
  res.json(getAlerts(parseInt(limit), severity || null));
});

router.patch('/:id/acknowledge', (req, res) => {
  const alert = acknowledgeAlert(req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  res.json(alert);
});

export default router;
