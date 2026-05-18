import { Router } from 'express';
import { runReconciliation, getReconciliationHistory, getReconciliationStatus, clearSettlementCache } from '../services/reconciliation.js';
import { checkReconciliationResult } from '../services/alertService.js';

const router = Router();

router.post('/run', async (req, res) => {
  try {
    const { batchSize = 50 } = req.body || {};
    clearSettlementCache();
    const result = await runReconciliation(batchSize);

    if (result.error) {
      return res.status(409).json({ error: result.error });
    }

    checkReconciliationResult(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/status', (req, res) => {
  res.json(getReconciliationStatus());
});

router.get('/history', (req, res) => {
  const { limit = 20 } = req.query;
  const history = getReconciliationHistory();
  res.json(history.slice(0, parseInt(limit)));
});

export default router;
