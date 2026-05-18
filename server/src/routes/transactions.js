import { Router } from 'express';
import { loadBankTransactions, loadPayments } from '../services/dataLoader.js';

const router = Router();

router.get('/bank', (req, res) => {
  const transactions = loadBankTransactions();
  const { page = 1, limit = 50, status, search } = req.query;

  let filtered = transactions;
  if (status) filtered = filtered.filter(t => t.status === status);
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(t =>
      t.reference?.toLowerCase().includes(s) ||
      t.counterparty?.toLowerCase().includes(s) ||
      t.description?.toLowerCase().includes(s)
    );
  }

  filtered = [...filtered].reverse();

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + parseInt(limit));

  res.json({
    data: paginated,
    total: filtered.length,
    page: parseInt(page),
    pages: Math.ceil(filtered.length / limit)
  });
});

router.get('/payments', (req, res) => {
  const payments = loadPayments();
  const { page = 1, limit = 50, status, search } = req.query;

  let filtered = payments;
  if (status) filtered = filtered.filter(p => p.status === status);
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(p =>
      p.reference?.toLowerCase().includes(s) ||
      p.merchant?.toLowerCase().includes(s) ||
      p.bankReference?.toLowerCase().includes(s)
    );
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + parseInt(limit));

  res.json({
    data: paginated,
    total: filtered.length,
    page: parseInt(page),
    pages: Math.ceil(filtered.length / limit)
  });
});

router.get('/stats', (req, res) => {
  const bank = loadBankTransactions();
  const payments = loadPayments();

  const totalBankVolume = bank.reduce((s, t) => s + (t.amount || 0), 0);
  const totalPaymentVolume = payments.reduce((s, p) => s + (p.amount || 0), 0);

  res.json({
    bankTransactions: bank.length,
    payments: payments.length,
    totalBankVolume: totalBankVolume.toFixed(2),
    totalPaymentVolume: totalPaymentVolume.toFixed(2),
    pendingBank: bank.filter(t => t.status === 'pending').length,
    settledBank: bank.filter(t => t.status === 'settled').length
  });
});

export default router;
