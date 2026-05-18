import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { invalidateCache } from '../services/dataLoader.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
const router = Router();

router.post('/inject-conflict', (req, res) => {
  const { count = 20 } = req.body || {};

  const bankPath = path.join(DATA_DIR, 'bank_transactions.csv');
  const payPath = path.join(DATA_DIR, 'payments.csv');

  const bankCsv = fs.readFileSync(bankPath, 'utf-8');
  const payCsv = fs.readFileSync(payPath, 'utf-8');

  const newBankRows = [];
  const newPayRows = [];

  for (let i = 0; i < count; i++) {
    const ref = `TXN-CONFLICT-${String(i).padStart(4, '0')}`;
    const amount = (1000 + Math.random() * 500).toFixed(2);
    const date = new Date().toISOString().replace('Z', '');

    newBankRows.push(
      `${uuidv4()},${ref},${date},${amount},USD,Stripe Inc,ecommerce,"Conflict payment - ecommerce",settled`
    );

    for (let j = 0; j < 3; j++) {
      const payRef = `PAY-CONFLICT-${String(i).padStart(4, '0')}-${j}`;
      const payDate = new Date(Date.now() + Math.random() * 1000).toISOString().replace('Z', '');
      newPayRows.push(
        `${uuidv4()},${payRef},${ref},${payDate},${amount},USD,Stripe Inc,ecommerce,completed`
      );
    }
  }

  fs.writeFileSync(bankPath, bankCsv.trimEnd() + '\n' + newBankRows.join('\n') + '\n');
  fs.writeFileSync(payPath, payCsv.trimEnd() + '\n' + newPayRows.join('\n') + '\n');

  invalidateCache();

  res.json({
    message: `Injected ${count} conflicting transactions with ${count * 3} duplicate payment candidates`,
    bankTransactionsAdded: count,
    paymentsAdded: count * 3,
    note: 'These transactions have multiple payment matches with the same amount, triggering race conditions during batch reconciliation'
  });
});

router.post('/reset', (req, res) => {
  try {
    execSync('node scripts/generateData.js', { cwd: path.join(__dirname, '../../..') });
    invalidateCache();
    res.json({ message: 'Data reset to original state' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
