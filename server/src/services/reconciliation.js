import { loadBankTransactions, loadPayments } from './dataLoader.js';

const settlementCache = {};
const reconciliationHistory = [];
const resolvedDuplicates = new Set();
let isProcessing = false;

const paymentUsageTracker = {};

async function findMatchingPayment(transaction) {
  const payments = loadPayments();
  await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 10));

  const candidates = payments.filter(p =>
    p.bankReference === transaction.reference &&
    p.amount === transaction.amount &&
    p.currency === transaction.currency
  );

  if (candidates.length === 0) return null;

  if (candidates.length > 1) {
    await new Promise(resolve => setTimeout(resolve, Math.random() * 150 + 30));
  }

  const selected = candidates[Math.floor(Math.random() * candidates.length)];

  paymentUsageTracker[selected.id] = (paymentUsageTracker[selected.id] || 0) + 1;

  return selected;
}

async function processTransactionBatch(transactions) {
  const results = await Promise.all(
    transactions.map(async (txn) => {
      const cached = settlementCache[txn.reference];
      if (cached && cached.status === 'matched') {
        return { transaction: txn, payment: cached.payment, status: 'cached' };
      }

      const match = await findMatchingPayment(txn);

      if (match) {
        settlementCache[txn.reference] = {
          status: 'matched',
          payment: match,
          matchedAt: new Date().toISOString()
        };
        return { transaction: txn, payment: match, status: 'matched' };
      }

      return { transaction: txn, payment: null, status: 'unmatched' };
    })
  );

  return results;
}

export async function runReconciliation(batchSize = 50) {
  if (isProcessing) {
    return { error: 'Reconciliation already in progress' };
  }

  isProcessing = true;
  const startTime = Date.now();

  try {
    const transactions = loadBankTransactions();
    const batches = [];

    for (let i = 0; i < transactions.length; i += batchSize) {
      batches.push(transactions.slice(i, i + batchSize));
    }

    const allResults = [];
    const batchPromises = batches.map(batch => processTransactionBatch(batch));
    const batchResults = await Promise.all(batchPromises);

    batchResults.forEach(results => allResults.push(...results));

    const matched = allResults.filter(r => r.status === 'matched' || r.status === 'cached');
    const unmatched = allResults.filter(r => r.status === 'unmatched');

    const matchedPaymentIds = new Set();
    const duplicateMatches = [];
    const paymentToTransaction = {};

    matched.forEach(result => {
      if (result.payment) {
        if (resolvedDuplicates.has(result.transaction.reference)) return;

        if (matchedPaymentIds.has(result.payment.id)) {
          duplicateMatches.push(result);
        } else {
          matchedPaymentIds.add(result.payment.id);
        }
        if (paymentToTransaction[result.payment.id]) {
          if (paymentToTransaction[result.payment.id] !== result.transaction.reference) {
            duplicateMatches.push(result);
          }
        } else {
          paymentToTransaction[result.payment.id] = result.transaction.reference;
        }
      }
    });

    duplicateMatches.forEach(d => {
      if (d.transaction?.reference) resolvedDuplicates.add(d.transaction.reference);
    });

    const overusedPayments = Object.entries(paymentUsageTracker)
      .filter(([id, count]) => count > 1 && !resolvedDuplicates.has(id));
    if (overusedPayments.length > 0) {
      overusedPayments.forEach(([id, count]) => {
        duplicateMatches.push({
          payment: { id },
          status: 'race_conflict',
          usageCount: count
        });
        resolvedDuplicates.add(id);
      });
    }

    const totalBankAmount = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const matchedAmount = matched.reduce((sum, r) => sum + (r.transaction.amount || 0), 0);
    const discrepancy = Math.abs(totalBankAmount - matchedAmount);

    const run = {
      id: `REC-${Date.now()}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
      totalTransactions: transactions.length,
      matched: matched.length,
      unmatched: unmatched.length,
      duplicateMatches: duplicateMatches.length,
      matchRate: ((matched.length / transactions.length) * 100).toFixed(2),
      totalBankAmount: totalBankAmount.toFixed(2),
      matchedAmount: matchedAmount.toFixed(2),
      discrepancy: discrepancy.toFixed(2),
      status: duplicateMatches.length > 0 || discrepancy > 100 ? 'failed' : 'success',
      errors: duplicateMatches.length > 0
        ? [`${duplicateMatches.length} duplicate payment matches detected - possible race condition in batch processing`]
        : []
    };

    reconciliationHistory.unshift(run);
    if (reconciliationHistory.length > 100) reconciliationHistory.pop();

    return run;
  } finally {
    isProcessing = false;
  }
}

export function getReconciliationHistory() {
  return reconciliationHistory;
}

export function getReconciliationStatus() {
  const latest = reconciliationHistory[0];
  if (!latest) return { status: 'never_run', history: [] };

  return {
    status: latest.status,
    lastRun: latest,
    history: reconciliationHistory.slice(0, 20),
    cacheSize: Object.keys(settlementCache).length
  };
}

export function clearSettlementCache() {
  Object.keys(settlementCache).forEach(key => delete settlementCache[key]);
  Object.keys(paymentUsageTracker).forEach(key => delete paymentUsageTracker[key]);
}
