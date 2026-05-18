const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/transactions/bank?${qs}`);
  },
  getPayments: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/transactions/payments?${qs}`);
  },
  getTransactionStats: () => request('/transactions/stats'),
  runReconciliation: (batchSize = 50) => request('/reconciliation/run', {
    method: 'POST',
    body: JSON.stringify({ batchSize })
  }),
  getReconciliationStatus: () => request('/reconciliation/status'),
  getReconciliationHistory: (limit = 20) => request(`/reconciliation/history?limit=${limit}`),
  getAlerts: (limit = 50, severity = null) => {
    const params = new URLSearchParams({ limit });
    if (severity) params.set('severity', severity);
    return request(`/alerts?${params}`);
  },
  acknowledgeAlert: (id) => request(`/alerts/${id}/acknowledge`, { method: 'PATCH' }),
  injectConflicts: (count = 20) => request('/data/inject-conflict', {
    method: 'POST',
    body: JSON.stringify({ count })
  }),
  resetData: () => request('/data/reset', { method: 'POST' })
};
