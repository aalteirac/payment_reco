const alerts = [];
const subscribers = new Set();

export function createAlert(severity, title, message, metadata = {}) {
  const alert = {
    id: `ALT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    severity,
    title,
    message,
    metadata,
    timestamp: new Date().toISOString(),
    acknowledged: false
  };

  alerts.unshift(alert);
  if (alerts.length > 500) alerts.pop();

  notifySubscribers(alert);
  return alert;
}

export function getAlerts(limit = 50, severity = null) {
  let filtered = alerts;
  if (severity) {
    filtered = alerts.filter(a => a.severity === severity);
  }
  return filtered.slice(0, limit);
}

export function acknowledgeAlert(alertId) {
  const alert = alerts.find(a => a.id === alertId);
  if (alert) {
    alert.acknowledged = true;
    return alert;
  }
  return null;
}

export function subscribe(ws) {
  subscribers.add(ws);
}

export function unsubscribe(ws) {
  subscribers.delete(ws);
}

function notifySubscribers(alert) {
  const message = JSON.stringify({ type: 'alert', data: alert });
  subscribers.forEach(ws => {
    if (ws.readyState === 1) {
      ws.send(message);
    } else {
      subscribers.delete(ws);
    }
  });
}

export function checkReconciliationResult(result) {
  if (result.status === 'failed') {
    createAlert('critical', 'Reconciliation Failed', 
      `Reconciliation run ${result.id} failed with ${result.duplicateMatches} duplicate matches. Discrepancy: $${result.discrepancy}`,
      { runId: result.id, discrepancy: result.discrepancy, duplicates: result.duplicateMatches }
    );
  } else if (parseFloat(result.discrepancy) > 50) {
    createAlert('warning', 'High Discrepancy Detected',
      `Reconciliation run ${result.id} completed but discrepancy of $${result.discrepancy} exceeds threshold`,
      { runId: result.id, discrepancy: result.discrepancy }
    );
  } else if (parseFloat(result.matchRate) < 85) {
    createAlert('warning', 'Low Match Rate',
      `Match rate dropped to ${result.matchRate}% in run ${result.id}`,
      { runId: result.id, matchRate: result.matchRate }
    );
  }
}
