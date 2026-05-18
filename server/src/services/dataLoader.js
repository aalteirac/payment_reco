import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
const { parse } = Papa;
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');

let bankTransactionsCache = null;
let paymentsCache = null;
let settlementsCache = null;
let lastLoadTime = null;

function shouldReload() {
  if (!lastLoadTime) return true;
  return (Date.now() - lastLoadTime) > 30000;
}

export function loadBankTransactions() {
  if (bankTransactionsCache && !shouldReload()) return bankTransactionsCache;
  const csv = fs.readFileSync(path.join(DATA_DIR, 'bank_transactions.csv'), 'utf-8');
  const result = parse(csv, { header: true, dynamicTyping: true });
  bankTransactionsCache = result.data.filter(r => r.id);
  lastLoadTime = Date.now();
  return bankTransactionsCache;
}

export function loadPayments() {
  if (paymentsCache && !shouldReload()) return paymentsCache;
  const csv = fs.readFileSync(path.join(DATA_DIR, 'payments.csv'), 'utf-8');
  const result = parse(csv, { header: true, dynamicTyping: true });
  paymentsCache = result.data.filter(r => r.id);
  lastLoadTime = Date.now();
  return paymentsCache;
}

export function loadSettlements() {
  if (settlementsCache && !shouldReload()) return settlementsCache;
  const raw = fs.readFileSync(path.join(DATA_DIR, 'settlements.json'), 'utf-8');
  settlementsCache = JSON.parse(raw);
  lastLoadTime = Date.now();
  return settlementsCache;
}

export function invalidateCache() {
  bankTransactionsCache = null;
  paymentsCache = null;
  settlementsCache = null;
  lastLoadTime = null;
}
