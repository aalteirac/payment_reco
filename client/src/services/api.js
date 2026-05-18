const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function buildQS(params) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
  return new URLSearchParams(clean).toString();
}

export const api = {
  getTransactions: (params = {}) => request(`/transactions/bank?${buildQS(params)}`),
  getPayments: (params = {}) => request(`/transactions/payments?${buildQS(params)}`),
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
  acknowledgeAlert: (id) => request(`/alerts/${id}/acknowledge`, { method: 'PATCH' })
};
