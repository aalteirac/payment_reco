import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import cron from 'node-cron';
import { createServer } from 'http';
import transactionRoutes from './routes/transactions.js';
import reconciliationRoutes from './routes/reconciliation.js';
import alertRoutes from './routes/alerts.js';
import injectionRoutes from './routes/injection.js';
import { errorHandler } from './middleware/errorHandler.js';
import { subscribe, unsubscribe, checkReconciliationResult } from './services/alertService.js';
import { runReconciliation, clearSettlementCache } from './services/reconciliation.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use(cors());
app.use(express.json());

app.use('/api/transactions', transactionRoutes);
app.use('/api/reconciliation', reconciliationRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/data', injectionRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.use(errorHandler);

wss.on('connection', (ws) => {
  console.log('[WS] Client connected');
  subscribe(ws);

  ws.on('close', () => {
    console.log('[WS] Client disconnected');
    unsubscribe(ws);
  });

  ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected to PayRec server' }));
});

cron.schedule('*/2 * * * *', async () => {
  console.log('[CRON] Running scheduled reconciliation...');
  clearSettlementCache();
  const result = await runReconciliation(50);
  if (!result.error) {
    checkReconciliationResult(result);
    console.log(`[CRON] Reconciliation complete: ${result.status} (match rate: ${result.matchRate}%)`);
  }
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`[PayRec] Server running on port ${PORT}`);
  console.log(`[PayRec] WebSocket available at ws://localhost:${PORT}/ws`);
});
