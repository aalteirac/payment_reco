import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
const { parse } = Papa;
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
const TTL_MS = 1000;

const cache = {
  bank: { data: null, loadedAt: 0 },
  payments: { data: null, loadedAt: 0 },
  settlements: { data: null, loadedAt: 0 }
};

function isFresh(entry) {
  return entry.data !== null && (Date.now() - entry.loadedAt) < TTL_MS;
}

export function loadBankTransactions() {
  if (isFresh(cache.bank)) return cache.bank.data;
  const csv = fs.readFileSync(path.join(DATA_DIR, 'bank_transactions.csv'), 'utf-8');
  const result = parse(csv, { header: true, dynamicTyping: true });
  cache.bank.data = result.data.filter(r => r.id);
  cache.bank.loadedAt = Date.now();
  return cache.bank.data;
}

export function loadPayments() {
  if (isFresh(cache.payments)) return cache.payments.data;
  const csv = fs.readFileSync(path.join(DATA_DIR, 'payments.csv'), 'utf-8');
  const result = parse(csv, { header: true, dynamicTyping: true });
  cache.payments.data = result.data.filter(r => r.id);
  cache.payments.loadedAt = Date.now();
  return cache.payments.data;
}

export function loadSettlements() {
  if (isFresh(cache.settlements)) return cache.settlements.data;
  const raw = fs.readFileSync(path.join(DATA_DIR, 'settlements.json'), 'utf-8');
  cache.settlements.data = JSON.parse(raw);
  cache.settlements.loadedAt = Date.now();
  return cache.settlements.data;
}

export function invalidateCache() {
  cache.bank = { data: null, loadedAt: 0 };
  cache.payments = { data: null, loadedAt: 0 };
  cache.settlements = { data: null, loadedAt: 0 };
}
